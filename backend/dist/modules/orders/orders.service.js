"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const crypto = require("crypto");
const { prisma } = require("../../config/database");
const { env } = require("../../config/env");
const { getNextSequence } = require("../../common/utils/sequence");
const { toApiOrder } = require("../../common/utils/serializers");
const { assertCouponUsable, calculateDiscount, } = require("../coupons/coupons.service");
const { notifyUser } = require("../notifications/notifications.service");
const { logAudit } = require("../audit-logs/audit-logs.service");
const { sanitizeText } = require("../../common/utils/sanitize");
const { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS, SHIPPING_CARRIER, RETURN_STATUS, COUPON_SCOPE, SHOP_STATUS, } = require("../../common/constants/enums");
const { AppError } = require("../../common/errors/app-error");
const CANCELLED_STATES = new Set([ORDER_STATUS.CANCELLED, ORDER_STATUS.REFUNDED]);
function calculateShippingFee(carrier, subtotal) {
    if (carrier === SHIPPING_CARRIER.EXPRESS)
        return 12;
    return subtotal >= 100 ? 0 : 5;
}
async function generateCode(prefix) {
    const now = new Date();
    const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    const seq = await getNextSequence(`${prefix}_${datePart}`);
    return `${prefix}-${datePart}-${String(seq).padStart(4, "0")}`;
}
async function restoreOrderInventory(tx, products) {
    for (const item of products) {
        const product = await tx.product.findUnique({
            where: { productId: item.productId },
        });
        if (!product)
            continue;
        let updatedVariants = Array.isArray(product.variants) ? [...product.variants] : [];
        if (updatedVariants.length > 0) {
            const idx = updatedVariants.findIndex((v) => (item.sku && v.sku === item.sku) ||
                (v.size === item.size && v.color === (item.color || "Default")));
            if (idx >= 0) {
                updatedVariants[idx] = {
                    ...updatedVariants[idx],
                    stock: updatedVariants[idx].stock + item.quantity,
                };
            }
        }
        await tx.product.update({
            where: { id: product.id },
            data: {
                stock: { increment: item.quantity },
                soldCount: Math.max(0, (product.soldCount || 0) - item.quantity),
                ...(updatedVariants.length > 0 ? { variants: updatedVariants } : {}),
            },
        });
    }
}
async function createOrder(user, payload) {
    if (payload.paymentTransactionId) {
        const duplicate = await prisma.order.findFirst({
            where: { paymentTransactionId: payload.paymentTransactionId },
        });
        if (duplicate) {
            throw new AppError(409, "Order for this payment transaction already exists", "Conflict");
        }
    }
    const mergedItems = [];
    const itemKeyMap = new Map();
    for (const item of payload.products) {
        const key = `${item.productId}:${item.size || "M"}:${item.color || "Default"}`;
        if (itemKeyMap.has(key)) {
            itemKeyMap.get(key).quantity += item.quantity;
        }
        else {
            const entry = {
                productId: item.productId,
                quantity: item.quantity,
                size: item.size || "M",
                color: item.color || "Default",
            };
            itemKeyMap.set(key, entry);
            mergedItems.push(entry);
        }
    }
    const baseOrderCode = await generateCode("FX");
    // Anti-Fraud: Block COD for accounts with >= 3 orders and >= 50% cancellation rate
    if ((payload.paymentMethod || PAYMENT_METHOD.PAYPAL) === PAYMENT_METHOD.COD) {
        const buyer = await prisma.user.findUnique({
            where: { id: user.id },
            select: { totalOrdersCount: true, cancelCount: true },
        });
        if (buyer &&
            buyer.totalOrdersCount >= 3 &&
            buyer.cancelCount / buyer.totalOrdersCount >= 0.5) {
            throw new AppError(403, "COD is temporarily disabled for this account due to high cancellation rate. Please use Bank Transfer (VietQR).", "Forbidden");
        }
    }
    const createdOrders = await prisma.$transaction(async (tx) => {
        const now = new Date();
        const activeFlashSales = await tx.flashSale.findMany({
            where: {
                isActive: true,
                startsAt: { lte: now },
                endsAt: { gte: now },
            },
        });
        // Track FlashSale updates in memory and flush once
        const flashSaleMap = new Map(activeFlashSales.map((fs) => [fs.id, { doc: fs, dirty: false }]));
        const resolvedItems = [];
        for (const item of mergedItems) {
            const product = await tx.product.findFirst({
                where: { productId: item.productId, isActive: true },
            });
            if (!product) {
                throw new AppError(404, `Product #${item.productId} not found`, "Not Found");
            }
            let unitPrice = product.new_price;
            let matchedSku = null;
            let updatedVariants = Array.isArray(product.variants) ? [...product.variants] : [];
            if (updatedVariants.length > 0) {
                const idx = updatedVariants.findIndex((v) => v.size === item.size && v.color === item.color);
                const fallbackIdx = idx >= 0 ? idx : updatedVariants.findIndex((v) => v.size === item.size);
                if (fallbackIdx >= 0) {
                    const variant = updatedVariants[fallbackIdx];
                    if (variant.stock < item.quantity) {
                        throw new AppError(409, `Insufficient stock for "${product.name}" (${variant.color} / ${variant.size}, available: ${variant.stock})`, "Conflict");
                    }
                    updatedVariants[fallbackIdx] = {
                        ...variant,
                        stock: variant.stock - item.quantity,
                    };
                    matchedSku = variant.sku;
                    if (variant.price != null) {
                        unitPrice = variant.price;
                    }
                }
                else if (product.stock < item.quantity) {
                    throw new AppError(409, `Insufficient stock for "${product.name}" (available: ${product.stock})`, "Conflict");
                }
            }
            else if (product.stock < item.quantity) {
                throw new AppError(409, `Insufficient stock for "${product.name}" (available: ${product.stock})`, "Conflict");
            }
            // Auto-apply active Flash Sale price & atomic slot limit check
            for (const entry of flashSaleMap.values()) {
                const fsItems = entry.doc.items;
                const fsIdx = fsItems.findIndex((fi) => fi.productId === product.productId);
                if (fsIdx >= 0) {
                    const fsItem = fsItems[fsIdx];
                    const remaining = fsItem.stockLimit - fsItem.soldCount;
                    if (remaining >= item.quantity && item.quantity <= (fsItem.maxPerUser || 2)) {
                        unitPrice = Math.min(unitPrice, fsItem.salePrice);
                        fsItems[fsIdx] = {
                            ...fsItem,
                            soldCount: fsItem.soldCount + item.quantity,
                        };
                        entry.dirty = true;
                        break;
                    }
                }
            }
            const nextStock = updatedVariants.length > 0
                ? updatedVariants.reduce((sum, v) => sum + v.stock, 0)
                : product.stock - item.quantity;
            await tx.product.update({
                where: { id: product.id },
                data: {
                    stock: nextStock,
                    soldCount: { increment: item.quantity },
                    ...(updatedVariants.length > 0 ? { variants: updatedVariants } : {}),
                },
            });
            resolvedItems.push({
                productId: product.productId,
                productObjectId: product.id,
                shopId: product.shopId || null,
                shopName: product.shopName || "Faxhion Official",
                sku: matchedSku,
                name: product.name,
                image: product.image,
                color: item.color,
                size: item.size,
                quantity: item.quantity,
                price: unitPrice,
            });
        }
        // Flush updated FlashSale soldCounts
        for (const entry of flashSaleMap.values()) {
            if (entry.dirty) {
                await tx.flashSale.update({
                    where: { id: entry.doc.id },
                    data: { items: entry.doc.items },
                });
            }
        }
        // Group items by shopId to split into Sub-Orders (Lazada/Shopee model)
        const shopGroups = new Map();
        for (const item of resolvedItems) {
            const groupKey = item.shopId || "OFFICIAL";
            if (!shopGroups.has(groupKey)) {
                shopGroups.set(groupKey, {
                    shopId: item.shopId,
                    shopName: item.shopName,
                    items: [],
                    subtotal: 0,
                });
            }
            const g = shopGroups.get(groupKey);
            g.items.push(item);
            g.subtotal += item.price * item.quantity;
        }
        const groups = Array.from(shopGroups.values());
        const grandSubtotal = groups.reduce((s, g) => s + g.subtotal, 0);
        const shippingCarrier = payload.shippingCarrier || SHIPPING_CARRIER.STANDARD;
        const isMultiShop = groups.length > 1;
        const parentOrderCode = isMultiShop ? `P-${baseOrderCode}` : null;
        // Validate & increment coupons once across the checkout
        let totalPlatformDiscount = 0;
        let shopScopedCoupon = null;
        let appliedCouponCode = null;
        const baseAppliedCoupons = [];
        let hasFreeshipVoucher = false;
        let freeshipCouponObj = null;
        if (payload.couponCode) {
            const coupon = await tx.coupon.findUnique({ where: { code: payload.couponCode } });
            assertCouponUsable(coupon, grandSubtotal);
            // Anti-Fraud: enforce 1 use per user per coupon
            const alreadyUsed = await tx.couponUsage.findUnique({
                where: { couponId_userId: { couponId: coupon.id, userId: user.id } },
            });
            if (alreadyUsed) {
                throw new AppError(409, `You have already used promo code "${coupon.code}"`, "Conflict");
            }
            if (coupon.usageLimit != null) {
                const incremented = await tx.coupon.updateMany({
                    where: { id: coupon.id, isActive: true, usedCount: { lt: coupon.usageLimit } },
                    data: { usedCount: { increment: 1 } },
                });
                if (incremented.count === 0) {
                    throw new AppError(400, "This promo code has reached its usage limit", "Bad Request");
                }
            }
            else {
                await tx.coupon.update({
                    where: { id: coupon.id },
                    data: { usedCount: { increment: 1 } },
                });
            }
            await tx.couponUsage.create({
                data: { couponId: coupon.id, couponCode: coupon.code, userId: user.id },
            });
            if (coupon.scope === COUPON_SCOPE.FREESHIP) {
                hasFreeshipVoucher = true;
                freeshipCouponObj = coupon;
            }
            else if (coupon.scope === COUPON_SCOPE.SHOP && coupon.shopId) {
                shopScopedCoupon = coupon;
            }
            else {
                totalPlatformDiscount = calculateDiscount(coupon, grandSubtotal);
            }
            appliedCouponCode = coupon.code;
            baseAppliedCoupons.push(coupon.code);
        }
        if (payload.freeshipCouponCode && payload.freeshipCouponCode !== payload.couponCode) {
            const fsCoupon = await tx.coupon.findUnique({ where: { code: payload.freeshipCouponCode } });
            if (fsCoupon && fsCoupon.scope === COUPON_SCOPE.FREESHIP) {
                assertCouponUsable(fsCoupon, grandSubtotal);
                await tx.coupon.update({
                    where: { id: fsCoupon.id },
                    data: { usedCount: { increment: 1 } },
                });
                hasFreeshipVoucher = true;
                freeshipCouponObj = fsCoupon;
                baseAppliedCoupons.push(fsCoupon.code);
            }
        }
        const resolvedPaymentMethod = payload.paymentMethod || PAYMENT_METHOD.PAYPAL;
        const resolvedPaymentStatus = payload.paymentStatus ||
            (resolvedPaymentMethod === PAYMENT_METHOD.PAYPAL && payload.paymentTransactionId
                ? PAYMENT_STATUS.PAID
                : PAYMENT_STATUS.UNPAID);
        const results = [];
        for (let idx = 0; idx < groups.length; idx += 1) {
            const group = groups[idx];
            const subOrderCode = isMultiShop ? `${baseOrderCode}-${idx + 1}` : baseOrderCode;
            const shippingFee = calculateShippingFee(shippingCarrier, group.subtotal);
            const shippingDiscount = hasFreeshipVoucher && freeshipCouponObj
                ? Math.min(calculateDiscount(freeshipCouponObj, shippingFee), shippingFee)
                : 0;
            // Distribute platform discount proportionally, or apply shop-scoped discount to matching shop
            let groupDiscount = 0;
            if (totalPlatformDiscount > 0 && grandSubtotal > 0) {
                groupDiscount =
                    Math.round((totalPlatformDiscount * (group.subtotal / grandSubtotal)) * 100) / 100;
            }
            if (shopScopedCoupon && shopScopedCoupon.shopId === group.shopId) {
                groupDiscount += calculateDiscount(shopScopedCoupon, group.subtotal);
            }
            const netShipping = Math.max(0, shippingFee - shippingDiscount);
            const total = Math.max(0, Math.round((group.subtotal + netShipping - groupDiscount) * 100) / 100);
            let commissionRate = 0.1;
            if (group.shopId) {
                const shopDoc = await tx.shop.findUnique({ where: { id: group.shopId } });
                if (shopDoc)
                    commissionRate = shopDoc.commissionRate ?? 0.1;
            }
            const platformFee = Math.round(group.subtotal * commissionRate * 100) / 100;
            const sellerNetAmount = Math.max(0, Math.round((group.subtotal - platformFee) * 100) / 100);
            const created = await tx.order.create({
                data: {
                    orderCode: subOrderCode,
                    parentOrderCode,
                    shopId: group.shopId,
                    shopName: group.shopName,
                    user: {
                        userId: user.id,
                        username: user.username,
                    },
                    products: group.items,
                    subtotal: Math.round(group.subtotal * 100) / 100,
                    shippingFee,
                    shippingDiscount,
                    discountAmount: groupDiscount,
                    couponCode: appliedCouponCode,
                    appliedCoupons: baseAppliedCoupons,
                    platformFee,
                    sellerNetAmount,
                    sellerSettled: false,
                    vatInvoice: payload.vatInvoice || undefined,
                    total,
                    paymentMethod: resolvedPaymentMethod,
                    paymentStatus: resolvedPaymentStatus,
                    paymentTransactionId: payload.paymentTransactionId
                        ? isMultiShop
                            ? `${payload.paymentTransactionId}-${idx + 1}`
                            : payload.paymentTransactionId
                        : undefined,
                    shippingCarrier,
                    statusHistory: [
                        {
                            status: ORDER_STATUS.PENDING,
                            note: `Order placed via ${resolvedPaymentMethod} (${shippingCarrier})${isMultiShop ? ` — Sub-order ${idx + 1}/${groups.length}` : ""}`,
                            at: new Date(),
                        },
                    ],
                    address: payload.address,
                    phoneNumber: payload.phoneNumber,
                    status: ORDER_STATUS.PENDING,
                },
            });
            results.push(created);
        }
        // Remove only purchased cart keys (supports Select-to-Checkout!)
        const currentUser = await tx.user.findUnique({
            where: { id: user.id },
            select: { cartData: true },
        });
        let nextCart = {};
        if (Array.isArray(payload.purchasedCartKeys) &&
            payload.purchasedCartKeys.length > 0 &&
            currentUser?.cartData &&
            typeof currentUser.cartData === "object") {
            const purchasedSet = new Set(payload.purchasedCartKeys);
            for (const [k, v] of Object.entries(currentUser.cartData)) {
                if (!purchasedSet.has(k) && Number(v) > 0) {
                    nextCart[k] = v;
                }
            }
        }
        await tx.user.update({
            where: { id: user.id },
            data: {
                address: payload.address,
                phoneNumber: payload.phoneNumber,
                cartData: nextCart,
                totalOrdersCount: { increment: results.length },
            },
        });
        return results;
    });
    for (const ord of createdOrders) {
        await notifyUser(user.id, {
            title: "Order Placed Successfully",
            message: `Order ${ord.orderCode} (${ord.shopName}, $${ord.total}) has been placed.`,
            type: "ORDER",
            link: `/order_detail/${ord.id}`,
        });
    }
    return {
        order: toApiOrder(createdOrders[0]),
        orders: createdOrders.map(toApiOrder),
    };
}
async function listUserOrders(userId) {
    const orders = await prisma.order.findMany({
        where: { user: { is: { userId } } },
        orderBy: [{ createdAt: "desc" }, { date: "desc" }],
    });
    return orders.map(toApiOrder);
}
async function getUserOrderById(userId, orderId, isAdmin = false) {
    const where = isAdmin
        ? { id: orderId }
        : { id: orderId, user: { is: { userId } } };
    const order = await prisma.order.findFirst({ where });
    if (!order) {
        throw new AppError(404, "Order not found", "Not Found");
    }
    return toApiOrder(order);
}
async function listAllOrders() {
    const orders = await prisma.order.findMany({
        orderBy: [{ createdAt: "desc" }, { date: "desc" }],
    });
    return orders.map(toApiOrder);
}
async function updateOrderStatus(orderId, { status, paymentStatus, trackingCode, note }) {
    const updated = await prisma.$transaction(async (tx) => {
        const existing = await tx.order.findUnique({ where: { id: orderId } });
        if (!existing) {
            throw new AppError(404, "Order not found", "Not Found");
        }
        const wasCancelled = CANCELLED_STATES.has(existing.status);
        const willBeCancelled = CANCELLED_STATES.has(status);
        if (!wasCancelled && willBeCancelled) {
            await restoreOrderInventory(tx, existing.products);
        }
        const nextPaymentStatus = paymentStatus ||
            (status === ORDER_STATUS.REFUNDED
                ? PAYMENT_STATUS.REFUNDED
                : existing.paymentStatus);
        const nextTracking = trackingCode ||
            existing.trackingCode ||
            (status === ORDER_STATUS.SHIPPED
                ? `TRK-${existing.orderCode || orderId.slice(-6).toUpperCase()}`
                : null);
        const history = Array.isArray(existing.statusHistory)
            ? [...existing.statusHistory]
            : [];
        history.push({
            status,
            note: note || `Order status updated to ${status}`,
            at: new Date(),
        });
        let sellerSettled = existing.sellerSettled;
        let escrowReleaseAt = existing.escrowReleaseAt;
        if (status === ORDER_STATUS.COMPLETED &&
            !existing.sellerSettled &&
            existing.shopId &&
            existing.sellerNetAmount > 0) {
            const shop = await tx.shop.findUnique({ where: { id: existing.shopId } });
            const holdDays = shop?.escrowDays ?? 3;
            escrowReleaseAt = new Date(Date.now() + holdDays * 24 * 60 * 60 * 1000);
            // Escrow holding: credit pendingBalance first; BullMQ releases to available balance after holdDays
            await tx.shop.update({
                where: { id: existing.shopId },
                data: {
                    pendingBalance: { increment: existing.sellerNetAmount },
                    totalEarned: { increment: existing.sellerNetAmount },
                },
            });
            sellerSettled = true;
        }
        return tx.order.update({
            where: { id: orderId },
            data: {
                status,
                paymentStatus: nextPaymentStatus,
                trackingCode: nextTracking,
                statusHistory: history,
                sellerSettled,
                escrowReleaseAt,
            },
        });
    });
    await notifyUser(updated.user?.userId, {
        title: `Order ${updated.orderCode || ""} Updated`,
        message: `Your order status is now ${status.toUpperCase()}.`,
        type: "ORDER",
        link: `/order_detail/${updated.id}`,
    });
    return toApiOrder(updated);
}
async function sellerUpdateOrderStatus(sellerUserId, orderId, payload) {
    const shop = await prisma.shop.findUnique({ where: { ownerId: sellerUserId } });
    if (!shop || shop.status !== SHOP_STATUS.ACTIVE) {
        throw new AppError(403, "Active shop required", "Forbidden");
    }
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.shopId !== shop.id) {
        throw new AppError(404, "Order not found in your shop", "Not Found");
    }
    const allowedSellerStatuses = [
        ORDER_STATUS.CONFIRMED,
        ORDER_STATUS.PROCESSING,
        ORDER_STATUS.SHIPPED,
        ORDER_STATUS.DELIVERED,
        ORDER_STATUS.COMPLETED,
    ];
    if (!allowedSellerStatuses.includes(payload.status)) {
        throw new AppError(400, "Sellers cannot set this order status", "Bad Request");
    }
    return updateOrderStatus(orderId, payload);
}
async function cancelMyOrder(userId, orderId, reason) {
    const updated = await prisma.$transaction(async (tx) => {
        const existing = await tx.order.findFirst({
            where: { id: orderId, user: { is: { userId } } },
        });
        if (!existing) {
            throw new AppError(404, "Order not found", "Not Found");
        }
        if (existing.status !== ORDER_STATUS.PENDING) {
            throw new AppError(400, "Only pending orders can be cancelled by customer", "Bad Request");
        }
        await restoreOrderInventory(tx, existing.products);
        const history = Array.isArray(existing.statusHistory)
            ? [...existing.statusHistory]
            : [];
        history.push({
            status: ORDER_STATUS.CANCELLED,
            note: `Cancelled by customer: ${reason}`,
            at: new Date(),
        });
        await tx.user.update({
            where: { id: userId },
            data: { cancelCount: { increment: 1 } },
        });
        return tx.order.update({
            where: { id: existing.id },
            data: {
                status: ORDER_STATUS.CANCELLED,
                cancelReason: sanitizeText(reason),
                statusHistory: history,
            },
        });
    });
    return toApiOrder(updated);
}
async function requestReturn(userId, orderId, { reason, evidenceImages }) {
    const existing = await prisma.order.findFirst({
        where: { id: orderId, user: { is: { userId } } },
    });
    if (!existing) {
        throw new AppError(404, "Order not found", "Not Found");
    }
    if (![ORDER_STATUS.DELIVERED, ORDER_STATUS.COMPLETED].includes(existing.status)) {
        throw new AppError(400, "Return/refund can only be requested for delivered or completed orders", "Bad Request");
    }
    if (existing.returnRequest && existing.returnRequest.status !== RETURN_STATUS.REJECTED) {
        throw new AppError(409, "A return request already exists for this order", "Conflict");
    }
    const history = Array.isArray(existing.statusHistory)
        ? [...existing.statusHistory]
        : [];
    history.push({
        status: "return_requested",
        note: `Customer requested return: ${reason}`,
        at: new Date(),
    });
    const updated = await prisma.order.update({
        where: { id: existing.id },
        data: {
            returnRequest: {
                status: RETURN_STATUS.REQUESTED,
                reason,
                evidenceImages: evidenceImages || [],
                adminNote: "",
                requestedAt: new Date(),
                resolvedAt: null,
            },
            statusHistory: history,
        },
    });
    return toApiOrder(updated);
}
async function resolveReturn(orderId, { status, adminNote }) {
    const updated = await prisma.$transaction(async (tx) => {
        const existing = await tx.order.findUnique({ where: { id: orderId } });
        if (!existing || !existing.returnRequest) {
            throw new AppError(404, "Return request not found", "Not Found");
        }
        const history = Array.isArray(existing.statusHistory)
            ? [...existing.statusHistory]
            : [];
        history.push({
            status: `return_${status.toLowerCase()}`,
            note: adminNote || `Return request marked as ${status}`,
            at: new Date(),
        });
        const data = {
            returnRequest: {
                ...existing.returnRequest,
                status,
                adminNote: adminNote || "",
                resolvedAt: new Date(),
            },
            statusHistory: history,
        };
        if (status === RETURN_STATUS.COMPLETED && !CANCELLED_STATES.has(existing.status)) {
            await restoreOrderInventory(tx, existing.products);
            data.status = ORDER_STATUS.REFUNDED;
            data.paymentStatus = PAYMENT_STATUS.REFUNDED;
        }
        return tx.order.update({
            where: { id: existing.id },
            data,
        });
    });
    return toApiOrder(updated);
}
async function handlePaymentWebhook(payload, signature) {
    const expectedSig = crypto
        .createHmac("sha256", env.paymentWebhookSecret)
        .update(JSON.stringify(payload))
        .digest("hex");
    if (!signature || signature !== expectedSig) {
        throw new AppError(401, "Invalid payment webhook signature", "Unauthorized");
    }
    const order = await prisma.order.findUnique({
        where: { orderCode: payload.orderCode },
    });
    if (!order) {
        throw new AppError(404, "Order not found", "Not Found");
    }
    if (order.paymentStatus === PAYMENT_STATUS.PAID) {
        return toApiOrder(order);
    }
    const history = Array.isArray(order.statusHistory) ? [...order.statusHistory] : [];
    if (payload.status === "PAID") {
        history.push({
            status: ORDER_STATUS.CONFIRMED,
            note: `Payment confirmed via webhook (tx: ${payload.transactionId})`,
            at: new Date(),
        });
        const updated = await prisma.order.update({
            where: { id: order.id },
            data: {
                paymentStatus: PAYMENT_STATUS.PAID,
                paymentTransactionId: payload.transactionId,
                status: order.status === ORDER_STATUS.PENDING
                    ? ORDER_STATUS.CONFIRMED
                    : order.status,
                statusHistory: history,
            },
        });
        return toApiOrder(updated);
    }
    history.push({
        status: "payment_failed",
        note: `Payment failed (tx: ${payload.transactionId})`,
        at: new Date(),
    });
    const updated = await prisma.order.update({
        where: { id: order.id },
        data: { statusHistory: history },
    });
    return toApiOrder(updated);
}
async function openDispute(userId, orderId, reason) {
    const existing = await prisma.order.findFirst({
        where: { id: orderId, user: { is: { userId } } },
    });
    if (!existing)
        throw new AppError(404, "Order not found", "Not Found");
    if (existing.disputeStatus === "OPEN") {
        throw new AppError(409, "A dispute is already open for this order", "Conflict");
    }
    const cleanReason = sanitizeText(reason);
    const history = Array.isArray(existing.statusHistory) ? [...existing.statusHistory] : [];
    history.push({
        status: "dispute_opened",
        note: `Customer escalated dispute to Platform: ${cleanReason}`,
        at: new Date(),
    });
    const updated = await prisma.order.update({
        where: { id: existing.id },
        data: {
            disputeStatus: "OPEN",
            disputeReason: cleanReason,
            statusHistory: history,
        },
    });
    return toApiOrder(updated);
}
async function resolveDispute(orderId, { decision, note }, adminActor) {
    const updated = await prisma.$transaction(async (tx) => {
        const existing = await tx.order.findUnique({ where: { id: orderId } });
        if (!existing || existing.disputeStatus !== "OPEN") {
            throw new AppError(404, "Open dispute not found for this order", "Not Found");
        }
        const cleanNote = sanitizeText(note || "");
        const history = Array.isArray(existing.statusHistory) ? [...existing.statusHistory] : [];
        const data = {
            disputeStatus: decision,
            disputeResolvedNote: cleanNote,
        };
        if (decision === "REFUND_CUSTOMER") {
            if (!CANCELLED_STATES.has(existing.status)) {
                await restoreOrderInventory(tx, existing.products);
            }
            if (existing.sellerSettled && !existing.escrowReleased && existing.shopId) {
                await tx.shop.update({
                    where: { id: existing.shopId },
                    data: {
                        pendingBalance: { decrement: existing.sellerNetAmount },
                        totalEarned: { decrement: existing.sellerNetAmount },
                    },
                });
            }
            data.status = ORDER_STATUS.REFUNDED;
            data.paymentStatus = PAYMENT_STATUS.REFUNDED;
            history.push({
                status: "dispute_refunded",
                note: cleanNote || "Platform arbitrator ruled: Refund Customer",
                at: new Date(),
            });
        }
        else {
            if (existing.sellerSettled && !existing.escrowReleased && existing.shopId) {
                await tx.shop.update({
                    where: { id: existing.shopId },
                    data: {
                        pendingBalance: { decrement: existing.sellerNetAmount },
                        balance: { increment: existing.sellerNetAmount },
                    },
                });
                data.escrowReleased = true;
            }
            history.push({
                status: "dispute_released_seller",
                note: cleanNote || "Platform arbitrator ruled: Release funds to Seller",
                at: new Date(),
            });
        }
        data.statusHistory = history;
        return tx.order.update({ where: { id: existing.id }, data });
    });
    await logAudit({
        actor: adminActor,
        action: `DISPUTE_${decision}`,
        targetType: "Order",
        targetId: orderId,
        metadata: { decision, note },
    });
    await notifyUser(updated.user?.userId, {
        title: `Dispute Resolved (${updated.orderCode || ""})`,
        message: `Platform decision: ${decision.replace("_", " ")}.`,
        type: "ORDER",
        link: `/order_detail/${updated.id}`,
    });
    return toApiOrder(updated);
}
async function deleteOrder(orderId) {
    const deleted = await prisma.order.delete({ where: { id: orderId } });
    return toApiOrder(deleted);
}
module.exports = {
    createOrder,
    listUserOrders,
    getUserOrderById,
    listAllOrders,
    updateOrderStatus,
    sellerUpdateOrderStatus,
    cancelMyOrder,
    requestReturn,
    resolveReturn,
    openDispute,
    resolveDispute,
    handlePaymentWebhook,
    deleteOrder,
};
//# sourceMappingURL=orders.service.js.map