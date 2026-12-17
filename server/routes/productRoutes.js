const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const { uploadProductImages } = require("../middleware/uploadMiddleware");
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const router = express.Router();

router.get("/", getProducts);
router.get("/:id", getProductById);

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  uploadProductImages,
  createProduct
);
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  uploadProductImages,
  updateProduct
);
router.delete("/:id", authMiddleware, adminMiddleware, deleteProduct);

module.exports = router;
