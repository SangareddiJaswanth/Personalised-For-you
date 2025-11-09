const express = require('express');
const aiController = require('../controllers/aiController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Routes for AI management
router.get('/stats',
  authenticateToken,
  requireAdmin,
  aiController.getAIStats
);

router.post('/stats/reset',
  authenticateToken,
  requireAdmin,
  aiController.resetAIStats
);

router.get('/status',
  authenticateToken,
  aiController.checkAIServices
);

module.exports = router;