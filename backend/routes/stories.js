const express = require('express');
const multer = require('multer');
const path = require('path');
const { body } = require('express-validator');
const storyController = require('../controllers/storyController');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/stories'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Validation rules
const storyValidation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('content')
    .trim()
    .isLength({ min: 50 })
    .withMessage('Content must be at least 50 characters'),
  body('category')
    .isIn(['parenting', 'education', 'health', 'entertainment', 'lifestyle'])
    .withMessage('Valid category is required')
];

const generateStoryValidation = [
   body('childName')
     .trim()
     .isLength({ min: 2, max: 50 })
     .withMessage('Child name must be between 2 and 50 characters'),
   body('theme')
     .trim()
     .isLength({ min: 3, max: 100 })
     .withMessage('Theme must be between 3 and 100 characters'),
   body('childAge')
     .optional()
     .isInt({ min: 1, max: 18 })
     .withMessage('Child age must be between 1 and 18'),
   body('characters')
     .optional()
     .trim()
     .isLength({ max: 200 })
     .withMessage('Characters description must be less than 200 characters'),
   body('length')
     .optional()
     .isIn(['short', 'medium', 'long'])
     .withMessage('Length must be short, medium, or long'),
   body('processImage')
     .optional()
     .isBoolean()
     .withMessage('processImage must be a boolean')
 ];

// Routes
router.get('/', optionalAuth, storyController.getAllStories);
router.get('/:id', optionalAuth, storyController.getStoryById);

router.post('/generate',
  authenticateToken,
  upload.single('image'),
  generateStoryValidation,
  storyController.generateStory
);

router.post('/',
  authenticateToken,
  requireAdmin,
  upload.array('images', 5),
  storyValidation,
  storyController.createStory
);

router.put('/:id',
  authenticateToken,
  upload.array('images', 5),
  storyValidation,
  storyController.updateStory
);

router.delete('/:id',
  authenticateToken,
  storyController.deleteStory
);

// Story interactions
router.post('/:id/comments',
  authenticateToken,
  [
    body('content')
      .trim()
      .isLength({ min: 1, max: 500 })
      .withMessage('Comment must be between 1 and 500 characters')
  ],
  storyController.addComment
);

router.post('/:id/like',
  authenticateToken,
  storyController.toggleLike
);

module.exports = router;