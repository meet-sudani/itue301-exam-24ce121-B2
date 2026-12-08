const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Generate a signed 1-hour JWT containing only { id, role }.
 */
const signToken = (user) => {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
};

/**
 * POST /api/v1/auth/register
 * Registers a new patient. Always assigns role 'patient' and ignores any client-supplied role.
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    // Explicitly enforce 'patient' role regardless of client payload
    const user = new User({
      name,
      email,
      password,
      phone,
      role: 'patient',
    });

    await user.validate();

    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    user.password = await bcrypt.hash(password, 10);
    await user.save({ validateBeforeSave: false });

    const token = signToken(user);

    return res.status(201).json({
      success: true,
      message: 'Patient registered successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/v1/auth/login
 * Authenticates a user (patient, doctor, or admin) and issues a 1-hour JWT.
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select(
      '+password'
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = signToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  register,
  login,
};
