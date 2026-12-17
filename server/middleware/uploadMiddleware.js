const multer = require("multer");
const { AppError } = require("./errorMiddleware");

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file
    files: 5,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new AppError("Only JPEG, PNG, and WebP image files are allowed", 400)
      );
    }
    return cb(null, true);
  },
});

const uploadProductImages = upload.array("images", 5);

module.exports = { uploadProductImages };
