const Razorpay = require("razorpay");

let razorpayInstance = null;

/**
 * Lazily initialize and return the Razorpay SDK client so server boot
 * does not crash when Razorpay credentials are not yet configured.
 */
const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    const err = new Error(
      "Razorpay credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured"
    );
    err.statusCode = 500;
    throw err;
  }

  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  return razorpayInstance;
};

module.exports = { getRazorpayInstance };
