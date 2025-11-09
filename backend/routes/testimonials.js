const express = require('express');
const multer = require('multer');
const path = require('path');
const { body } = require('express-validator');
const testimonialController = require('../controllers/testimonialController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/testimonials'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image and video files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit for videos
  }
});

// Validation rules for testimonial creation
const testimonialValidation = [
  body('customerName')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Customer name must be between 2 and 100 characters'),
  body('customerEmail')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('content')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Content must be between 10 and 1000 characters')
];

// Routes
router.get('/', testimonialController.getAllTestimonials);
router.get('/:id', testimonialController.getTestimonialById);

// Customer testimonial submission (no auth required)
router.post('/',
  upload.array('images', 5),
  testimonialValidation,
  testimonialController.createTestimonial
);

// Admin routes
router.put('/:id',
  authenticateToken,
  requireAdmin,
  upload.array('images', 5),
  testimonialController.updateTestimonial
);

router.delete('/:id',
  authenticateToken,
  requireAdmin,
  testimonialController.deleteTestimonial
);

// Mark testimonial as helpful (public)
router.post('/:id/helpful', testimonialController.markHelpful);

module.exports = router;