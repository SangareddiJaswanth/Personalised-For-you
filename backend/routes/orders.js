const express = require('express');
const { body } = require('express-validator');
const orderController = require('../controllers/orderController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const orderValidation = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Order must contain at least one item'),
  body('items.*.product')
    .isMongoId()
    .withMessage('Valid product ID is required'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('shippingAddress.name')
    .trim()
    .notEmpty()
    .withMessage('Shipping name is required'),
  body('shippingAddress.street')
    .trim()
    .notEmpty()
    .withMessage('Shipping street is required'),
  body('shippingAddress.city')
    .trim()
    .notEmpty()
    .withMessage('Shipping city is required'),
  body('shippingAddress.state')
    .trim()
    .notEmpty()
    .withMessage('Shipping state is required'),
  body('shippingAddress.zipCode')
    .trim()
    .notEmpty()
    .withMessage('Shipping zip code is required'),
  body('shippingAddress.country')
    .trim()
    .notEmpty()
    .withMessage('Shipping country is required'),
  body('paymentMethod')
    .isIn(['card', 'paypal', 'bank_transfer'])
    .withMessage('Valid payment method is required')
];

const statusValidation = [
  body('orderStatus')
    .optional()
    .isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'])
    .withMessage('Valid order status is required'),
  body('trackingNumber')
    .optional()
    .trim()
    .isLength({ min: 0, max: 100 })
    .withMessage('Tracking number must be less than 100 characters')
];

// Routes
router.get('/',
  authenticateToken,
  orderController.getUserOrders
);

router.get('/:id',
  authenticateToken,
  orderController.getOrderById
);

router.post('/',
  authenticateToken,
  orderValidation,
  orderController.createOrder
);

router.put('/:id/status',
  authenticateToken,
  requireAdmin,
  statusValidation,
  orderController.updateOrderStatus
);

// Payment routes
router.post('/create-razorpay-order',
  authenticateToken,
  orderController.createRazorpayOrder
);

router.post('/verify-razorpay-payment',
  authenticateToken,
  orderController.verifyRazorpayPayment
);

// Admin routes
router.get('/admin/all',
  authenticateToken,
  requireAdmin,
  orderController.getAllOrders
);

module.exports = router;