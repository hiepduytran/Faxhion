const multer = require("multer");
const { v2: cloudinary } = require("cloudinary");
const { env } = require("./env");
const { AppError } = require("../common/errors/app-error");

cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret,
  secure: true,
});

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const fileFilter = (_req: any, file: any, cb: any) => {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(
      new AppError(
        400,
        "Only JPEG, PNG, WEBP, and GIF image files are allowed",
        "Bad Request"
      )
    );
  }
  return cb(null, true);
};

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

function ensureCloudinaryConfigured() {
  if (
    !env.cloudinary.cloudName ||
    !env.cloudinary.apiKey ||
    !env.cloudinary.apiSecret
  ) {
    throw new AppError(
      500,
      "Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
      "Configuration Error"
    );
  }
}

function uploadBufferToCloudinary(
  buffer: Buffer,
  folder: string,
  publicId?: string
): Promise<{ secure_url: string; public_id: string }> {
  ensureCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const options: Record<string, any> = {
      folder,
      resource_type: "image",
      transformation: [{ quality: "auto", fetch_format: "auto" }],
    };
    if (publicId) {
      options.public_id = publicId;
      options.overwrite = true;
    }

    const stream = cloudinary.uploader.upload_stream(
      options,
      (error: any, result: any) => {
        if (error || !result) {
          return reject(
            new AppError(
              502,
              error?.message || "Failed to upload image to Cloudinary",
              "Upload Error"
            )
          );
        }
        return resolve({
          secure_url: result.secure_url,
          public_id: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
}

async function uploadFileToCloudinary(
  filePath: string,
  folder: string,
  publicId?: string
): Promise<{ secure_url: string; public_id: string }> {
  ensureCloudinaryConfigured();

  const options: Record<string, any> = {
    folder,
    resource_type: "image",
    overwrite: true,
    transformation: [{ quality: "auto", fetch_format: "auto" }],
  };
  if (publicId) {
    options.public_id = publicId;
  }

  const result = await cloudinary.uploader.upload(filePath, options);
  return {
    secure_url: result.secure_url,
    public_id: result.public_id,
  };
}

module.exports = {
  upload,
  cloudinary,
  uploadBufferToCloudinary,
  uploadFileToCloudinary,
};
