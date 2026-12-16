const { env } = require("../../config/env");
const { AppError } = require("../../common/errors/app-error");

function uploadProductImage(req, res, next) {
  if (!req.file) {
    return next(new AppError(400, "No product image file uploaded", "Bad Request"));
  }
  return res.status(201).json({
    success: true,
    image_url: `${env.appBaseUrl}/images/${req.file.filename}`,
  });
}

function uploadAvatarImage(req, res, next) {
  if (!req.file) {
    return next(new AppError(400, "No avatar image file uploaded", "Bad Request"));
  }
  return res.status(201).json({
    success: true,
    avatar_url: `${env.appBaseUrl}/images/${req.file.filename}`,
  });
}

function uploadReviewImage(req, res, next) {
  if (!req.file) {
    return next(new AppError(400, "No image file uploaded", "Bad Request"));
  }
  return res.status(201).json({
    success: true,
    image_url: `${env.appBaseUrl}/images/${req.file.filename}`,
  });
}

module.exports = {
  uploadProductImage,
  uploadAvatarImage,
  uploadReviewImage,
};
