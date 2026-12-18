"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { prisma } = require("../../config/database");
const { toApiReview } = require("../../common/utils/serializers");
const { ORDER_STATUS } = require("../../common/constants/enums");
const { AppError } = require("../../common/errors/app-error");
async function recalculateProductRating(productId) {
    const numericId = Number(productId);
    const stats = await prisma.review.aggregate({
        where: { productId: numericId, approved: true },
        _count: { _all: true },
        _avg: { rating: true },
    });
    await prisma.product.updateMany({
        where: { productId: numericId },
        data: {
            reviewCount: stats._count._all || 0,
            averageRating: Math.round((stats._avg.rating || 0) * 10) / 10,
        },
    });
}
async function createReview(user, productId, { rating, comment, images }) {
    const numericProductId = Number(productId);
    if (Number.isNaN(numericProductId)) {
        throw new AppError(400, "Invalid product ID", "Bad Request");
    }
    // Verify the user actually purchased this product (non-cancelled order)
    const purchasedOrder = await prisma.order.findFirst({
        where: {
            user: { is: { userId: user.id } },
            status: { notIn: [ORDER_STATUS.CANCELLED, ORDER_STATUS.REFUNDED] },
            products: { some: { productId: numericProductId } },
        },
        select: { id: true },
    });
    if (!purchasedOrder) {
        throw new AppError(403, "You can only review products that you have purchased", "Forbidden");
    }
    const existing = await prisma.review.findFirst({
        where: {
            user: { is: { userId: user.id } },
            productId: numericProductId,
        },
        select: { id: true },
    });
    if (existing) {
        throw new AppError(409, "You have already submitted a review for this product", "Conflict");
    }
    const review = await prisma.review.create({
        data: {
            user: {
                userId: user.id,
                username: user.username,
            },
            productId: numericProductId,
            rating,
            comment,
            images: images || [],
            approved: false,
        },
    });
    return toApiReview(review);
}
async function listProductReviews(productId) {
    const numericProductId = Number(productId);
    if (Number.isNaN(numericProductId)) {
        throw new AppError(400, "Invalid product ID", "Bad Request");
    }
    const reviews = await prisma.review.findMany({
        where: { productId: numericProductId },
        orderBy: [{ createdAt: "desc" }, { date: "desc" }],
    });
    return reviews.map(toApiReview);
}
async function listAllReviews() {
    const reviews = await prisma.review.findMany({
        orderBy: [{ createdAt: "desc" }, { date: "desc" }],
    });
    return reviews.map(toApiReview);
}
async function setReviewApproval(reviewId, approved) {
    const review = await prisma.review.update({
        where: { id: reviewId },
        data: { approved },
    });
    await recalculateProductRating(review.productId);
    return toApiReview(review);
}
async function replyToReview(reviewId, reply) {
    const review = await prisma.review.update({
        where: { id: reviewId },
        data: {
            adminReply: reply,
            repliedAt: new Date(),
        },
    });
    return toApiReview(review);
}
async function deleteReview(reviewId) {
    const deleted = await prisma.review.delete({
        where: { id: reviewId },
    });
    await recalculateProductRating(deleted.productId);
    return toApiReview(deleted);
}
module.exports = {
    createReview,
    listProductReviews,
    listAllReviews,
    setReviewApproval,
    replyToReview,
    deleteReview,
    recalculateProductRating,
};
//# sourceMappingURL=reviews.service.js.map