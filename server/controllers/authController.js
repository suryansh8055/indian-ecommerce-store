const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { AppError, asyncHandler } = require("../middleware/errorMiddleware");

const generateToken = (user) => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new AppError("JWT_SECRET is not configured on the server", 500);
  }

  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    jwtSecret,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  addresses: user.addresses,
  createdAt: user.createdAt,
});

/**
 * @desc    Register a new customer account
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password, addresses } = req.body;

  if (!name || !email || !password) {
    throw new AppError("Name, email, and password are required", 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  const userPayload = {
    name: String(name).trim(),
    email: normalizedEmail,
    password: String(password),
    role: "user", // Always default to regular user regardless of request payload
  };

  if (Array.isArray(addresses)) {
    userPayload.addresses = addresses;
  }

  const user = await User.create(userPayload);
  const token = generateToken(user);

  res.status(201).json({
    success: true,
    token,
    user: formatUser(user),
  });
});

/**
 * @desc    Authenticate user and return JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select("+password");

  if (!user || !(await user.comparePassword(String(password)))) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = generateToken(user);

  res.status(200).json({
    success: true,
    token,
    user: formatUser(user),
  });
});

/**
 * @desc    Get logged-in user's profile
 * @route   GET /api/auth/profile
 * @access  Private
 */
const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: formatUser(req.user),
  });
});

/**
 * @desc    Update logged-in user's name or saved addresses
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};

  if (req.body.name !== undefined) {
    const trimmedName = String(req.body.name).trim();
    if (!trimmedName) {
      throw new AppError("Name cannot be empty", 400);
    }
    updates.name = trimmedName;
  }

  if (req.body.addresses !== undefined) {
    if (!Array.isArray(req.body.addresses)) {
      throw new AppError("Addresses must be an array", 400);
    }
    updates.addresses = req.body.addresses;
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  ).select("-password");

  if (!updatedUser) {
    throw new AppError("User not found", 404);
  }

  res.status(200).json({
    success: true,
    user: formatUser(updatedUser),
  });
});

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
};
