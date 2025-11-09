const express = require('express');
const { body } = require('express-validator');
const nameSlipController = require('../controllers/nameSlipController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Validation rules for name slip generation
const nameSlipValidation = [
  body('childName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Child name must be between 2 and 50 characters'),
  body('style')
    .optional()
    .isIn(['fun', 'elegant', 'playful', 'adventurous', 'cute'])
    .withMessage('Style must be one of: fun, elegant, playful, adventurous, cute'),
  body('additionalText')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Additional text must be less than 100 characters')
];

// Routes
router.post('/generate',
  authenticateToken,
  nameSlipValidation,
  nameSlipController.generateNameSlip
);

router.get('/stats',
  authenticateToken,
  nameSlipController.getNameSlipStats
);

module.exports = router;