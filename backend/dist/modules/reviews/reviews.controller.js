"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const reviewsService = require("./reviews.service");
const { asyncHandler } = require("../../common/utils/async-handler");
const createReview = asyncHandler(async (req, res) => {
    const review = await reviewsService.createReview(req.user, req.params.productId, req.body);
    res.status(201).json({
        success: true,
        message: "Review added successfully",
        review,
    });
});
const listProductReviews = asyncHandler(async (req, res) => {
    const reviews = await reviewsService.listProductReviews(req.params.productId);
    res.json({ success: true, reviews });
});
const listAllReviews = asyncHandler(async (_req, res) => {
    const reviews = await reviewsService.listAllReviews();
    res.json({ success: true, reviews });
});
const approveReview = asyncHandler(async (req, res) => {
    const review = await reviewsService.setReviewApproval(req.params.id, req.body.approved);
    res.json({
        success: true,
        message: "Review approval status updated successfully",
        review,
    });
});
const replyReview = asyncHandler(async (req, res) => {
    const review = await reviewsService.replyToReview(req.params.id, req.body.reply);
    res.json({
        success: true,
        message: "Reply saved successfully",
        review,
    });
});
const deleteReview = asyncHandler(async (req, res) => {
    await reviewsService.deleteReview(req.params.id);
    res.json({
        success: true,
        message: "Review deleted successfully",
    });
});
module.exports = {
    createReview,
    listProductReviews,
    listAllReviews,
    approveReview,
    replyReview,
    deleteReview,
};
//# sourceMappingURL=reviews.controller.js.map