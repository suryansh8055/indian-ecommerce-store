const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const {
  createCodOrder,
  createRazorpayOrder,
  verifyRazorpayPayment,
  getMyOrders,
  getAllOrdersAdmin,
  updateOrderStatus,
} = require("../controllers/orderController");

const router = express.Router();

router.post("/cod", authMiddleware, createCodOrder);
router.post("/razorpay/create", authMiddleware, createRazorpayOrder);
router.post("/razorpay/verify", authMiddleware, verifyRazorpayPayment);
router.get("/my-orders", authMiddleware, getMyOrders);

router.get("/admin", authMiddleware, adminMiddleware, getAllOrdersAdmin);
router.put("/:id/status", authMiddleware, adminMiddleware, updateOrderStatus);

module.exports = router;
