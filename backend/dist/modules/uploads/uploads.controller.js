"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { uploadBufferToCloudinary } = require("../../config/upload");
const { AppError } = require("../../common/errors/app-error");
const { asyncHandler } = require("../../common/utils/async-handler");
const uploadProductImage = asyncHandler(async (req, res) => {
    if (!req.file?.buffer) {
        throw new AppError(400, "No product image file uploaded", "Bad Request");
    }
    const uploaded = await uploadBufferToCloudinary(req.file.buffer, "faxhion/products");
    return res.status(201).json({
        success: true,
        image_url: uploaded.secure_url,
        public_id: uploaded.public_id,
    });
});
const uploadAvatarImage = asyncHandler(async (req, res) => {
    if (!req.file?.buffer) {
        throw new AppError(400, "No avatar image file uploaded", "Bad Request");
    }
    const uploaded = await uploadBufferToCloudinary(req.file.buffer, "faxhion/avatars");
    return res.status(201).json({
        success: true,
        avatar_url: uploaded.secure_url,
        public_id: uploaded.public_id,
    });
});
const uploadReviewImage = asyncHandler(async (req, res) => {
    if (!req.file?.buffer) {
        throw new AppError(400, "No image file uploaded", "Bad Request");
    }
    const uploaded = await uploadBufferToCloudinary(req.file.buffer, "faxhion/reviews");
    return res.status(201).json({
        success: true,
        image_url: uploaded.secure_url,
        public_id: uploaded.public_id,
    });
});
module.exports = {
    uploadProductImage,
    uploadAvatarImage,
    uploadReviewImage,
};
//# sourceMappingURL=uploads.controller.js.map