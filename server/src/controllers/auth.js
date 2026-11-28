const jwt = require('jsonwebtoken');
const User = require('../models/User');
const jwtSecret = require('../config/jwtSecret');

exports.login = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const password = String(req.body.password || '');
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.isActive || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      jwtSecret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.json({
      success: true,
      data: {
        token,
        user: { id: user._id, email: user.email, name: user.name, role: user.role }
      }
    });
  } catch (error) {
    return next(error);
  }
};

exports.me = async (req, res) => res.json({
  success: true,
  data: { id: req.user._id, email: req.user.email, name: req.user.name, role: req.user.role }
});
