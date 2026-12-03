const { rateLimit } = require('express-rate-limit');
const { sendError } = require('../utils/authErrors.utils');

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 100 : 500,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return sendError(
      res,
      429,
      'Too many authentication requests from this IP address. Please try again after 15 minutes.',
      'RATE_LIMIT_EXCEEDED'
    );
  }
});

const strictAuthRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 20 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return sendError(
      res,
      429,
      'Too many requests to this sensitive endpoint. Please try again after 15 minutes.',
      'STRICT_RATE_LIMIT_EXCEEDED'
    );
  }
});

module.exports = {
  authRateLimiter,
  strictAuthRateLimiter
};
