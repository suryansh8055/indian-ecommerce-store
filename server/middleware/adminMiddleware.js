const { AppError } = require("./errorMiddleware");

/**
 * Ensure the authenticated user has admin privileges.
 * Must be placed after authMiddleware.
 */
const adminMiddleware = (req, _res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return next(new AppError("Access denied: Admin privileges required", 403));
  }
  return next();
};

module.exports = adminMiddleware;
