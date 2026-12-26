const express = require('express');
const router = express.Router();

const {
  register,
  login,
  getMe,
  logout
} = require('../controllers/auth.controller');

const protect = require('../middleware/auth.middleware');
const {
  loginRateLimiter,
  registerRateLimiter,
} = require('../middleware/rateLimit.middleware');

router.post('/register', registerRateLimiter, register);
router.post('/login', loginRateLimiter, login);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);

module.exports = router;