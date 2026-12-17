const { Readable } = require("stream");
const { v2: cloudinary } = require("cloudinary");

let isConfigured = false;

/**
 * Validate and configure Cloudinary SDK v2 credentials lazily.
 */
const ensureCloudinaryConfigured = () => {
  const {
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
  } = process.env;

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    const err = new Error(
      "Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured"
    );
    err.statusCode = 500;
    throw err;
  }

  if (!isConfigured) {
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
      secure: true,
    });
    isConfigured = true;
  }
};

/**
 * Upload an in-memory file buffer to Cloudinary via upload_stream.
 * Compatible with Multer 2.x memoryStorage without third-party storage wrappers.
 */
const uploadBufferToCloudinary = (fileBuffer, folder = "ecommerce/products") => {
  ensureCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    Readable.from(fileBuffer).pipe(uploadStream);
  });
};

/**
 * Extract the Cloudinary public_id from a secure_url for cleanup on delete/update.
 */
const extractPublicIdFromUrl = (imageUrl) => {
  if (typeof imageUrl !== "string" || !imageUrl.includes("res.cloudinary.com")) {
    return null;
  }

  const uploadMarker = "/upload/";
  const markerIndex = imageUrl.indexOf(uploadMarker);
  if (markerIndex === -1) {
    return null;
  }

  let remainder = imageUrl.slice(markerIndex + uploadMarker.length);
  // Strip optional version prefix such as v1700000000/
  remainder = remainder.replace(/^v\d+\//, "");
  // Strip query string and file extension
  remainder = remainder.split("?")[0].replace(/\.[^/.]+$/, "");

  return remainder || null;
};

/**
 * Best-effort cleanup of product images in Cloudinary.
 */
const deleteImagesFromCloudinary = async (imageUrls = []) => {
  if (!Array.isArray(imageUrls) || imageUrls.length === 0) {
    return;
  }

  const {
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
  } = process.env;

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return;
  }

  ensureCloudinaryConfigured();

  const publicIds = imageUrls
    .map(extractPublicIdFromUrl)
    .filter(Boolean);

  if (publicIds.length === 0) {
    return;
  }

  const results = await Promise.allSettled(
    publicIds.map((publicId) => cloudinary.uploader.destroy(publicId))
  );

  results.forEach((res, idx) => {
    if (res.status === "rejected") {
      console.warn(
        `Failed to delete Cloudinary image (${publicIds[idx]}):`,
        res.reason?.message || res.reason
      );
    }
  });
};

module.exports = {
  cloudinary,
  uploadBufferToCloudinary,
  extractPublicIdFromUrl,
  deleteImagesFromCloudinary,
};
