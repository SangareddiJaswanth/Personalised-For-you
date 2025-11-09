const express = require('express');
const { body } = require('express-validator');
const couponController = require('../controllers/couponController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const couponValidation = [
  body('code')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Coupon code is required and must be less than 50 characters'),
  body('description')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Description is required and must be less than 500 characters'),
  body('discountType')
    .isIn(['percentage', 'fixed'])
    .withMessage('Discount type must be either percentage or fixed'),
  body('discountValue')
    .isFloat({ min: 0 })
    .withMessage('Discount value must be a positive number'),
  body('minimumPurchase')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Minimum purchase must be a positive number'),
  body('maximumDiscount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Maximum discount must be a positive number'),
  body('usageLimit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Usage limit must be a positive integer'),
  body('userLimit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('User limit must be a positive integer'),
  body('validFrom')
    .isISO8601()
    .withMessage('Valid from date must be a valid date'),
  body('validUntil')
    .isISO8601()
    .withMessage('Valid until date must be a valid date'),
  body('applicableProducts')
    .optional()
    .isArray()
    .withMessage('Applicable products must be an array'),
  body('applicableProducts.*')
    .optional()
    .isMongoId()
    .withMessage('Applicable product IDs must be valid'),
  body('applicableCategories')
    .optional()
    .isArray()
    .withMessage('Applicable categories must be an array'),
  body('excludedProducts')
    .optional()
    .isArray()
    .withMessage('Excluded products must be an array'),
  body('excludedProducts.*')
    .optional()
    .isMongoId()
    .withMessage('Excluded product IDs must be valid'),
  body('firstTimeCustomersOnly')
    .optional()
    .isBoolean()
    .withMessage('First time customers only must be a boolean')
];

const validateCouponRules = [
  body('code')
    .trim()
    .notEmpty()
    .withMessage('Coupon code is required'),
  body('cartTotal')
    .isFloat({ min: 0 })
    .withMessage('Cart total must be a positive number'),
  body('userId')
    .optional()
    .isMongoId()
    .withMessage('User ID must be valid')
];

// Admin routes
router.get('/',
  authenticateToken,
  requireAdmin,
  couponController.getAllCoupons
);

router.get('/:id',
  authenticateToken,
  requireAdmin,
  couponController.getCouponById
);

router.post('/',
  authenticateToken,
  requireAdmin,
  couponValidation,
  couponController.createCoupon
);

router.put('/:id',
  authenticateToken,
  requireAdmin,
  couponValidation,
  couponController.updateCoupon
);

router.delete('/:id',
  authenticateToken,
  requireAdmin,
  couponController.deleteCoupon
);

// Public route for coupon validation (no authentication required for checkout)
router.post('/validate',
  validateCouponRules,
  couponController.validateCoupon
);

module.exports = router;