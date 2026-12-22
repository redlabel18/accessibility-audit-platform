const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    // const token = req.cookies?.token;

console.log('Incoming cookies:', req.cookies);
console.log('Received token:', !!token);

    if (!token) {
      return res.status(401).json({
        message: 'Not authorized. Please login.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        message: 'User not found.'
      });
    }

    req.user = user;
    next();

  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired session.'
    });
  }
};

module.exports = protect;