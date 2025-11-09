const Coupon = require('../models/Coupon');
const logger = require('../utils/logger');

// Get all coupons (Admin only)
const getAllCoupons = async (req, res) => {
  try {
    const { page = 1, limit = 10, isActive } = req.query;

    const filter = {};
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const coupons = await Coupon.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Coupon.countDocuments(filter);

    res.json({
      success: true,
      data: coupons,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalCoupons: total
      }
    });
  } catch (error) {
    logger.error('Get all coupons error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching coupons'
    });
  }
};

// Get coupon by ID (Admin only)
const getCouponById = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('applicableProducts', 'name display_name')
      .populate('excludedProducts', 'name display_name');

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }

    res.json({
      success: true,
      data: coupon
    });
  } catch (error) {
    logger.error('Get coupon by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching coupon'
    });
  }
};

// Create new coupon (Admin only)
const createCoupon = async (req, res) => {
  try {
    const couponData = {
      ...req.body,
      createdBy: req.user._id
    };

    const coupon = new Coupon(couponData);
    await coupon.save();

    logger.info(`New coupon created: ${coupon.code} by admin ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Coupon created successfully',
      data: coupon
    });
  } catch (error) {
    logger.error('Create coupon error:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while creating coupon'
    });
  }
};

// Update coupon (Admin only)
const updateCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }

    logger.info(`Coupon ${coupon.code} updated by admin ${req.user.email}`);

    res.json({
      success: true,
      message: 'Coupon updated successfully',
      data: coupon
    });
  } catch (error) {
    logger.error('Update coupon error:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while updating coupon'
    });
  }
};

// Delete coupon (Admin only)
const deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }

    logger.info(`Coupon ${coupon.code} deleted by admin ${req.user.email}`);

    res.json({
      success: true,
      message: 'Coupon deleted successfully'
    });
  } catch (error) {
    logger.error('Delete coupon error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting coupon'
    });
  }
};

// Validate coupon for user
const validateCoupon = async (req, res) => {
  try {
    const { code, cartTotal, userId } = req.body;

    console.log('Validating coupon:', { code, cartTotal, userId });

    // Force create the coupon if it doesn't exist (for development)
    let coupon = await Coupon.findOne({ code: code.toUpperCase() });

    if (!coupon && code.toUpperCase() === 'SPROUTLY10') {
      console.log('SPROUTLY10 not found, creating it...');
      coupon = new Coupon({
        code: 'SPROUTLY10',
        description: '10% off on orders above ₹999',
        discountType: 'percentage',
        discountValue: 10,
        minimumPurchase: 999,
        validFrom: new Date(Date.now() - 1000),
        validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        isActive: true
      });
      await coupon.save();
      console.log('SPROUTLY10 created successfully');
    }

    console.log('Found coupon:', coupon);

    if (!coupon) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coupon code'
      });
    }

    // Check if coupon is active
    if (!coupon.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Coupon is not active'
      });
    }

    // Check expiry dates
    const now = new Date();
    if (now < coupon.validFrom || now > coupon.validUntil) {
      return res.status(400).json({
        success: false,
        message: 'Coupon has expired or is not yet valid'
      });
    }

    // Check minimum purchase
    if (cartTotal < coupon.minimumPurchase) {
      return res.status(400).json({
        success: false,
        message: `Minimum purchase of ₹${coupon.minimumPurchase} required`
      });
    }

    // Check usage limit
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return res.status(400).json({
        success: false,
        message: 'Coupon usage limit exceeded'
      });
    }

    // For authenticated users, check user-specific limits
    if (userId) {
      const userUsage = await require('../models/Order').countDocuments({
        user: userId,
        coupon: coupon._id
      });

      if (userUsage >= coupon.userLimit) {
        return res.status(400).json({
          success: false,
          message: 'You have already used this coupon the maximum allowed times'
        });
      }
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = (cartTotal * coupon.discountValue) / 100;
      if (coupon.maximumDiscount && discountAmount > coupon.maximumDiscount) {
        discountAmount = coupon.maximumDiscount;
      }
    } else {
      discountAmount = coupon.discountValue;
    }

    res.json({
      success: true,
      data: {
        coupon: {
          _id: coupon._id,
          code: coupon.code,
          description: coupon.description,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          maximumDiscount: coupon.maximumDiscount
        },
        discountAmount,
        finalTotal: cartTotal - discountAmount
      }
    });
  } catch (error) {
    logger.error('Validate coupon error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while validating coupon'
    });
  }
};

module.exports = {
  getAllCoupons,
  getCouponById,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  validateCoupon
};