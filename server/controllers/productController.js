const mongoose = require("mongoose");
const Product = require("../models/Product");
const {
  uploadBufferToCloudinary,
  deleteImagesFromCloudinary,
} = require("../config/cloudinary");
const { AppError, asyncHandler } = require("../middleware/errorMiddleware");

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseNumberField = (value, fieldName, { integer = false, min = 0 } = {}) => {
  const num = Number(value);
  if (value === "" || value === null || value === undefined || !Number.isFinite(num)) {
    throw new AppError(`${fieldName} must be a valid number`, 400);
  }
  if (integer && !Number.isInteger(num)) {
    throw new AppError(`${fieldName} must be a whole number`, 400);
  }
  if (num < min) {
    throw new AppError(`${fieldName} must be at least ${min}`, 400);
  }
  return num;
};

const parseBooleanField = (value, fieldName) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true") return true;
    if (normalized === "false") return false;
  }
  throw new AppError(`${fieldName} must be a boolean`, 400);
};

const parseImageUrls = (value, fieldName = "images") => {
  let parsed = value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      parsed = [trimmed];
    }
  }

  if (!Array.isArray(parsed)) {
    throw new AppError(`${fieldName} must be an array of image URLs`, 400);
  }

  return parsed.map((item) => {
    if (typeof item !== "string" || !/^https?:\/\/.+/.test(item.trim())) {
      throw new AppError(`Each entry in ${fieldName} must be a valid HTTP(S) URL`, 400);
    }
    return item.trim();
  });
};

const uploadFilesToCloudinary = async (files = []) => {
  if (!Array.isArray(files) || files.length === 0) {
    return [];
  }

  const settled = await Promise.allSettled(
    files.map((file) => uploadBufferToCloudinary(file.buffer, "ecommerce/products"))
  );

  const uploadedUrls = [];
  let firstError = null;

  for (const result of settled) {
    if (result.status === "fulfilled") {
      uploadedUrls.push(result.value.url);
    } else if (!firstError) {
      firstError = result.reason;
    }
  }

  if (firstError) {
    await deleteImagesFromCloudinary(uploadedUrls);
    throw firstError;
  }

  return uploadedUrls;
};

/**
 * @desc    Get all active products with search, category, price filter, and pagination
 * @route   GET /api/products
 * @access  Public
 */
const getProducts = asyncHandler(async (req, res) => {
  const { search, category, minPrice, maxPrice, sort, page, limit } = req.query;

  const filter = { isActive: true };

  if (typeof search === "string" && search.trim()) {
    const searchRegex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { category: searchRegex },
    ];
  }

  if (typeof category === "string" && category.trim() && category.trim().toLowerCase() !== "all") {
    filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, "i");
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== "") {
      filter.price.$gte = parseNumberField(minPrice, "minPrice", { min: 0 });
    }
    if (maxPrice !== undefined && maxPrice !== "") {
      filter.price.$lte = parseNumberField(maxPrice, "maxPrice", { min: 0 });
    }
  }

  const sortMap = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    oldest: { createdAt: 1 },
    newest: { createdAt: -1 },
  };
  const sortOption = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    products,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

/**
 * @desc    Get a single product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError("Invalid product ID", 400);
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  res.status(200).json({
    success: true,
    product,
  });
});

/**
 * @desc    Create a new product with optional Multer + Cloudinary image upload
 * @route   POST /api/products
 * @access  Admin
 */
const createProduct = asyncHandler(async (req, res) => {
  const { title, description, price, stock, category, isActive, images } = req.body;

  if (!title || !description || price === undefined || stock === undefined || !category) {
    throw new AppError(
      "title, description, price, stock, and category are required",
      400
    );
  }

  const productData = {
    title: String(title).trim(),
    description: String(description).trim(),
    price: parseNumberField(price, "price", { min: 0 }),
    stock: parseNumberField(stock, "stock", { integer: true, min: 0 }),
    category: String(category).trim(),
    isActive: isActive !== undefined ? parseBooleanField(isActive, "isActive") : true,
    images: [],
  };

  if (images !== undefined) {
    productData.images = parseImageUrls(images, "images");
  }

  const uploadedUrls = await uploadFilesToCloudinary(req.files);
  if (uploadedUrls.length > 0) {
    productData.images = [...productData.images, ...uploadedUrls];
  }

  try {
    const product = await Product.create(productData);
    res.status(201).json({
      success: true,
      product,
    });
  } catch (error) {
    await deleteImagesFromCloudinary(uploadedUrls);
    throw error;
  }
});

/**
 * @desc    Update an existing product and optionally upload/replace images
 * @route   PUT /api/products/:id
 * @access  Admin
 */
const updateProduct = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError("Invalid product ID", 400);
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  const {
    title,
    description,
    price,
    stock,
    category,
    isActive,
    existingImages,
    images,
    replaceImages,
  } = req.body;

  if (title !== undefined) product.title = String(title).trim();
  if (description !== undefined) product.description = String(description).trim();
  if (price !== undefined) product.price = parseNumberField(price, "price", { min: 0 });
  if (stock !== undefined) {
    product.stock = parseNumberField(stock, "stock", { integer: true, min: 0 });
  }
  if (category !== undefined) product.category = String(category).trim();
  if (isActive !== undefined) {
    product.isActive = parseBooleanField(isActive, "isActive");
  }

  const previousImages = [...product.images];
  const shouldReplace =
    replaceImages !== undefined
      ? parseBooleanField(replaceImages, "replaceImages")
      : false;

  let baseImages = [...previousImages];
  if (existingImages !== undefined) {
    baseImages = parseImageUrls(existingImages, "existingImages");
  } else if (images !== undefined) {
    baseImages = parseImageUrls(images, "images");
  } else if (shouldReplace) {
    baseImages = [];
  }

  const uploadedUrls = await uploadFilesToCloudinary(req.files);
  const nextImages = [...baseImages, ...uploadedUrls];
  product.images = nextImages;

  try {
    await product.save();
  } catch (error) {
    await deleteImagesFromCloudinary(uploadedUrls);
    throw error;
  }

  const removedImages = previousImages.filter((url) => !nextImages.includes(url));
  await deleteImagesFromCloudinary(removedImages);

  res.status(200).json({
    success: true,
    product,
  });
});

/**
 * @desc    Delete a product and clean up its Cloudinary images
 * @route   DELETE /api/products/:id
 * @access  Admin
 */
const deleteProduct = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError("Invalid product ID", 400);
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  const imagesToDelete = [...product.images];
  await product.deleteOne();
  await deleteImagesFromCloudinary(imagesToDelete);

  res.status(200).json({
    success: true,
    message: "Product deleted successfully",
  });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
