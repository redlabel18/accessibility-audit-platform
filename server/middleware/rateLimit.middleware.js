const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const env = require('../config/env');

const createRateLimiter = ({ windowMs, max, message, keyGenerator }) =>
  rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    ...(keyGenerator ? { keyGenerator } : {}),
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message,
      });
    },
  });

const loginRateLimiter = createRateLimiter({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.LOGIN_RATE_LIMIT_MAX,
  message: 'Too many login attempts. Please try again later.',
});

const registerRateLimiter = createRateLimiter({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.REGISTER_RATE_LIMIT_MAX,
  message: 'Too many registration attempts. Please try again later.',
});

const scanCreateRateLimiter = createRateLimiter({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.SCAN_RATE_LIMIT_MAX,
  message: 'Too many scan requests. Please wait before submitting another scan.',
  keyGenerator: (req) =>
    req.user?._id ? `user:${String(req.user._id)}` : ipKeyGenerator(req.ip),
});

module.exports = {
  createRateLimiter,
  loginRateLimiter,
  registerRateLimiter,
  scanCreateRateLimiter,
};
