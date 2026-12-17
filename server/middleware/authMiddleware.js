const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { AppError, asyncHandler } = require("./errorMiddleware");

/**
 * Verify JWT Bearer token from Authorization header and attach user to req.user.
 */
const authMiddleware = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Authorization token missing or malformed", 401);
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    throw new AppError("Authorization token missing", 401);
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new AppError("JWT_SECRET is not configured on the server", 500);
  }

  const decoded = jwt.verify(token, jwtSecret);
  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    throw new AppError("User associated with this token no longer exists", 401);
  }

  req.user = user;
  next();
});

module.exports = authMiddleware;
