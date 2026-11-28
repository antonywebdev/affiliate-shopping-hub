const jwt = require('jsonwebtoken');
const User = require('../models/User');
const jwtSecret = require('../config/jwtSecret');

exports.auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const decoded = jwt.verify(header.slice(7).trim(), jwtSecret);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Account unavailable' });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

exports.admin = (req, res, next) =>
  req.user?.role === 'admin'
    ? next()
    : res.status(403).json({ success: false, message: 'Admin access required' });
