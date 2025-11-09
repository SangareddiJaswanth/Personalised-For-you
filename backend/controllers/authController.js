const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const { initializeFirebase, sendOTP: sendFirebaseOTP, verifyOTP: verifyFirebaseOTP } = require('../services/firebaseService');
const logger = require('../utils/logger');

// Initialize Firebase on startup (won't fail if credentials are missing)
try {
  initializeFirebase();
} catch (error) {
  logger.warn('Firebase initialization skipped:', error.message);
}

// Mock OTP storage (in production, use Redis or database)
const otpStore = new Map();

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// Register user
const register = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    logger.info(`New user registered: ${email}`);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
};

// Login user
const login = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    logger.info(`User logged in: ${email}`);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// Send OTP for login
const sendOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    // Validate phone number (basic validation)
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit phone number'
      });
    }

    // Try Firebase first, fallback to mock OTP
    let otpSent = false;
    let verificationId = null;

    try {
      const firebaseResult = await sendFirebaseOTP(phone);
      if (firebaseResult.success) {
        otpSent = true;
        verificationId = firebaseResult.verificationId;
        logger.info(`Firebase OTP sent successfully to ${phone}`);
      }
    } catch (firebaseError) {
      logger.warn('Firebase OTP failed, using fallback:', firebaseError.message);
    }

    // If Firebase failed or not configured, use mock OTP
    if (!otpSent) {
      // Generate 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      // Store OTP with expiration (5 minutes)
      otpStore.set(phone, {
        otp,
        expiresAt: Date.now() + (5 * 60 * 1000), // 5 minutes
        attempts: 0
      });

      logger.info(`Mock OTP generated for ${phone}: ${otp}`);

      // For development/testing: also send to console for easy access
      if (process.env.NODE_ENV === 'development') {
        console.log(`🔐 DEVELOPMENT OTP for ${phone}: ${otp}`);
        console.log(`📱 Copy this OTP to test login: ${otp}`);
      }

      // Simulate SMS sending (in production, integrate with SMS service like Twilio)
      logger.info(`📱 SMS would be sent to ${phone} with OTP: ${otp}`);
    }

    res.json({
      success: true,
      message: otpSent ? 'OTP sent to your phone via Firebase' : 'OTP sent successfully (check server logs for development OTP)',
      verificationId,
      // Remove this in production - only for testing with mock OTP
      debug_otp: !otpSent && process.env.NODE_ENV === 'development' ? otpStore.get(phone)?.otp : undefined
    });
  } catch (error) {
    logger.error('Send OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP'
    });
  }
};

// Verify OTP and login
const verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    // Validate inputs
    if (!phone || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Phone number and OTP are required'
      });
    }

    // Check if OTP exists
    const otpData = otpStore.get(phone);
    if (!otpData) {
      return res.status(400).json({
        success: false,
        message: 'OTP not found. Please request a new OTP'
      });
    }

    // Check if OTP is expired
    if (Date.now() > otpData.expiresAt) {
      otpStore.delete(phone);
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new OTP'
      });
    }

    // Check attempts (max 3 attempts)
    if (otpData.attempts >= 3) {
      otpStore.delete(phone);
      return res.status(400).json({
        success: false,
        message: 'Too many failed attempts. Please request a new OTP'
      });
    }

    // Verify OTP
    if (otpData.otp !== otp) {
      otpData.attempts += 1;
      otpStore.set(phone, otpData);
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    // OTP verified successfully
    otpStore.delete(phone);

    // Find or create user
    let user = await User.findOne({ phone });
    if (!user) {
      // Create new user with phone number (no password required for phone auth)
      user = new User({
        phone,
        name: `User ${phone.slice(-4)}`, // Default name using last 4 digits
        isActive: true,
        email: undefined // Explicitly set email to undefined for phone-only users
      });
      await user.save();
      logger.info(`New user created via OTP: ${phone}`);
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    logger.info(`User logged in via OTP: ${phone}`);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    logger.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during OTP verification'
    });
  }
};

module.exports = {
  register,
  login,
  sendOTP,
  verifyOTP
};