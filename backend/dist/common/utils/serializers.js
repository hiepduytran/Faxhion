"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { ROLES } = require("../constants/enums");
function toSafeUser(user) {
    if (!user)
        return null;
    return {
        _id: user.id,
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role || ROLES.CUSTOMER,
        isActive: user.isActive !== false,
        avatar_url: user.avatar_url,
        phoneNumber: user.phoneNumber ?? "",
        address: user.address ?? "",
        addresses: Array.isArray(user.addresses) ? user.addresses : [],
        wishlist: Array.isArray(user.wishlist) ? user.wishlist : [],
        date: user.date,
        createdAt: user.createdAt,
    };
}
function toApiProduct(product) {
    if (!product)
        return null;
    return {
        _id: product.id,
        id: product.productId,
        slug: product.slug,
        shopId: product.shopId || null,
        shopName: product.shopName || "Faxhion Official",
        name: product.name,
        image: product.image,
        images: product.images,
        category: product.category,
        sizes: product.sizes,
        variants: Array.isArray(product.variants) ? product.variants : [],
        stock: product.stock,
        soldCount: product.soldCount || 0,
        new_price: product.new_price,
        old_price: product.old_price,
        description: product.description,
        averageRating: product.averageRating,
        reviewCount: product.reviewCount,
        isActive: product.isActive,
        deletedAt: product.deletedAt,
        date: product.date,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
    };
}
function toApiOrder(order) {
    if (!order)
        return null;
    return {
        ...order,
        _id: order.id,
    };
}
function toApiReview(review) {
    if (!review)
        return null;
    return {
        ...review,
        _id: review.id,
    };
}
module.exports = {
    toSafeUser,
    toApiProduct,
    toApiOrder,
    toApiReview,
};
//# sourceMappingURL=serializers.js.map