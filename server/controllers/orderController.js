const crypto = require("crypto");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { getRazorpayInstance } = require("../config/razorpay");
const { AppError, asyncHandler } = require("../middleware/errorMiddleware");

const VALID_ORDER_STATUSES = ["PLACED", "SHIPPED", "DELIVERED", "CANCELLED"];
const VALID_PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED"];
const VALID_PAYMENT_METHODS = ["ONLINE", "COD"];

/**
 * Validate and normalize an Indian shipping address payload.
 */
const validateAndNormalizeShippingAddress = (address) => {
  if (!address || typeof address !== "object") {
    throw new AppError("Shipping address is required", 400);
  }

  const name = String(address.name || "").trim();
  const addressLine = String(address.addressLine || "").trim();
  const city = String(address.city || "").trim();
  const state = String(address.state || "").trim();
  const pincode = String(address.pincode || "").trim();

  let phone = String(address.phone || "").replace(/[\s-]/g, "");
  if (phone.startsWith("+91") && phone.length === 13) {
    phone = phone.slice(3);
  }

  if (!name || !addressLine || !city || !state) {
    throw new AppError(
      "Shipping address must include name, phone, addressLine, city, state, and pincode",
      400
    );
  }

  if (!/^[0-9]{10}$/.test(phone)) {
    throw new AppError("Shipping phone must be a valid 10-digit number", 400);
  }

  if (!/^[1-9][0-9]{5}$/.test(pincode)) {
    throw new AppError("Shipping pincode must be a valid 6-digit Indian PIN code", 400);
  }

  return { name, phone, addressLine, city, state, pincode };
};

/**
 * Aggregate duplicate items, verify product availability/stock,
 * and calculate totalAmount strictly on the server from DB prices.
 */
const prepareOrderSummary = async (rawItems) => {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new AppError("Order must contain at least one item", 400);
  }

  const qtyByProductId = new Map();

  for (const item of rawItems) {
    if (!item || !mongoose.isValidObjectId(item.productId)) {
      throw new AppError("Each order item must have a valid productId", 400);
    }

    const qty = Number(item.qty);
    if (!Number.isInteger(qty) || qty < 1) {
      throw new AppError("Each order item must have an integer qty of at least 1", 400);
    }

    const productIdStr = String(item.productId);
    qtyByProductId.set(productIdStr, (qtyByProductId.get(productIdStr) || 0) + qty);
  }

  const productIds = Array.from(qtyByProductId.keys());
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const orderItems = [];
  let totalPaise = 0;

  for (const [productIdStr, qty] of qtyByProductId.entries()) {
    const product = productMap.get(productIdStr);
    if (!product) {
      throw new AppError(`Product not found: ${productIdStr}`, 404);
    }
    if (!product.isActive) {
      throw new AppError(`Product is currently unavailable: ${product.title}`, 400);
    }
    if (product.stock < qty) {
      throw new AppError(
        `Insufficient stock for ${product.title}. Available: ${product.stock}`,
        400
      );
    }

    const unitPaise = Math.round(product.price * 100);
    totalPaise += unitPaise * qty;

    orderItems.push({
      productId: product._id,
      title: product.title,
      qty,
      price: product.price,
    });
  }

  return {
    orderItems,
    totalPaise,
    totalAmount: totalPaise / 100,
  };
};

/**
 * Atomically restore product stock on failed order creation or cancellation.
 */
const releaseStock = async (items = []) => {
  if (!Array.isArray(items) || items.length === 0) {
    return;
  }

  await Promise.allSettled(
    items.map((item) =>
      Product.updateOne({ _id: item.productId }, { $inc: { stock: item.qty } })
    )
  );
};

/**
 * Atomically decrement stock using conditional updates to avoid overselling under concurrency.
 * Rolls back already-decremented items if any item fails.
 */
const reserveStock = async (orderItems) => {
  const reserved = [];

  for (const item of orderItems) {
    const updatedProduct = await Product.findOneAndUpdate(
      {
        _id: item.productId,
        isActive: true,
        stock: { $gte: item.qty },
      },
      { $inc: { stock: -item.qty } },
      { new: true }
    );

    if (!updatedProduct) {
      await releaseStock(reserved);
      throw new AppError(
        `Insufficient stock or unavailable product: ${item.title}`,
        409
      );
    }

    reserved.push(item);
  }

  return reserved;
};

/**
 * @desc    Place a Cash on Delivery (COD) order
 * @route   POST /api/orders/cod
 * @access  Private
 */
const createCodOrder = asyncHandler(async (req, res) => {
  const shippingAddress = validateAndNormalizeShippingAddress(req.body.shippingAddress);
  const { orderItems, totalAmount } = await prepareOrderSummary(req.body.items);

  const reserved = await reserveStock(orderItems);

  try {
    const order = await Order.create({
      userId: req.user._id,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentMethod: "COD",
      paymentStatus: "PENDING",
      orderStatus: "PLACED",
    });

    res.status(201).json({
      success: true,
      order,
    });
  } catch (error) {
    await releaseStock(reserved);
    throw error;
  }
});

/**
 * @desc    Create a Razorpay order with server-calculated INR amount
 * @route   POST /api/orders/razorpay/create
 * @access  Private
 */
const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { totalPaise, totalAmount } = await prepareOrderSummary(req.body.items);

  if (totalPaise < 100) {
    throw new AppError("Minimum order amount for online payment is ₹1", 400);
  }

  const razorpay = getRazorpayInstance();
  const rzpOrder = await razorpay.orders.create({
    amount: totalPaise,
    currency: "INR",
    receipt: `rcpt_${req.user._id.toString().slice(-6)}_${Date.now()}`,
    notes: {
      userId: req.user._id.toString(),
    },
  });

  res.status(201).json({
    success: true,
    razorpayOrderId: rzpOrder.id,
    amount: rzpOrder.amount,
    totalAmount,
    currency: rzpOrder.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
});

/**
 * @desc    Verify Razorpay HMAC-SHA256 signature, confirm order amount, save paid order, and decrement stock
 * @route   POST /api/orders/razorpay/verify
 * @access  Private
 */
const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    items,
    shippingAddress: rawAddress,
  } = req.body;

  if (
    typeof razorpay_order_id !== "string" ||
    !razorpay_order_id.trim() ||
    typeof razorpay_payment_id !== "string" ||
    !razorpay_payment_id.trim() ||
    typeof razorpay_signature !== "string" ||
    !razorpay_signature.trim()
  ) {
    throw new AppError(
      "razorpay_order_id, razorpay_payment_id, and razorpay_signature are required",
      400
    );
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    throw new AppError("RAZORPAY_KEY_SECRET is not configured on the server", 500);
  }

  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedSignature, "utf8");
  const providedBuf = Buffer.from(razorpay_signature.trim(), "utf8");
  const isSignatureValid =
    expectedBuf.length === providedBuf.length &&
    crypto.timingSafeEqual(expectedBuf, providedBuf);

  if (!isSignatureValid) {
    throw new AppError("Invalid Razorpay payment signature", 400);
  }

  const existingOrder = await Order.findOne({
    $or: [
      { razorpayOrderId: razorpay_order_id },
      { razorpayPaymentId: razorpay_payment_id },
    ],
  });
  if (existingOrder) {
    throw new AppError("Order for this Razorpay payment has already been recorded", 409);
  }

  const shippingAddress = validateAndNormalizeShippingAddress(rawAddress);
  const { orderItems, totalAmount, totalPaise } = await prepareOrderSummary(items);

  // Confirm the Razorpay order belongs to this user and matches the server-computed total
  const razorpay = getRazorpayInstance();
  let rzpOrder;
  try {
    rzpOrder = await razorpay.orders.fetch(razorpay_order_id);
  } catch (error) {
    throw new AppError(
      `Unable to fetch Razorpay order details: ${error?.error?.description || error.message}`,
      400
    );
  }

  if (rzpOrder.currency !== "INR" || Number(rzpOrder.amount) !== totalPaise) {
    throw new AppError(
      "Razorpay order amount does not match the server-calculated order total",
      400
    );
  }

  if (rzpOrder.notes?.userId && rzpOrder.notes.userId !== req.user._id.toString()) {
    throw new AppError("Razorpay order does not belong to the authenticated user", 403);
  }

  const reserved = await reserveStock(orderItems);

  try {
    const order = await Order.create({
      userId: req.user._id,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentMethod: "ONLINE",
      paymentStatus: "PAID",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      orderStatus: "PLACED",
    });

    res.status(201).json({
      success: true,
      order,
    });
  } catch (error) {
    await releaseStock(reserved);
    throw error;
  }
});

/**
 * @desc    Get orders for the logged-in customer
 * @route   GET /api/orders/my-orders
 * @access  Private
 */
const getMyOrders = asyncHandler(async (req, res) => {
  const pageNum = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const filter = { userId: req.user._id };

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate("items.productId", "title images category"),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    orders,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

/**
 * @desc    Get all customer orders (Admin only)
 * @route   GET /api/orders/admin
 * @access  Admin
 */
const getAllOrdersAdmin = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus, paymentMethod, page, limit } = req.query;
  const filter = {};

  if (orderStatus) {
    if (!VALID_ORDER_STATUSES.includes(orderStatus)) {
      throw new AppError(`Invalid orderStatus filter: ${orderStatus}`, 400);
    }
    filter.orderStatus = orderStatus;
  }

  if (paymentStatus) {
    if (!VALID_PAYMENT_STATUSES.includes(paymentStatus)) {
      throw new AppError(`Invalid paymentStatus filter: ${paymentStatus}`, 400);
    }
    filter.paymentStatus = paymentStatus;
  }

  if (paymentMethod) {
    if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
      throw new AppError(`Invalid paymentMethod filter: ${paymentMethod}`, 400);
    }
    filter.paymentMethod = paymentMethod;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate("userId", "name email")
      .populate("items.productId", "title images"),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    orders,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

/**
 * @desc    Update order status (Admin only); restores stock if cancelled
 * @route   PUT /api/orders/:id/status
 * @access  Admin
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError("Invalid order ID", 400);
  }

  const { orderStatus } = req.body;
  if (!orderStatus || !VALID_ORDER_STATUSES.includes(orderStatus)) {
    throw new AppError(
      `orderStatus must be one of: ${VALID_ORDER_STATUSES.join(", ")}`,
      400
    );
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError("Order not found", 404);
  }

  if (order.orderStatus === orderStatus) {
    return res.status(200).json({
      success: true,
      order,
    });
  }

  if (order.orderStatus === "CANCELLED" || order.orderStatus === "DELIVERED") {
    throw new AppError(
      `Cannot update status of an already ${order.orderStatus.toLowerCase()} order`,
      400
    );
  }

  if (orderStatus === "CANCELLED") {
    await releaseStock(order.items);
  }

  order.orderStatus = orderStatus;
  await order.save();

  res.status(200).json({
    success: true,
    order,
  });
});

module.exports = {
  createCodOrder,
  createRazorpayOrder,
  verifyRazorpayPayment,
  getMyOrders,
  getAllOrdersAdmin,
  updateOrderStatus,
};
