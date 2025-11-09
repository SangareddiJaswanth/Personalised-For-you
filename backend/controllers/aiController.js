const aiService = require('../services/aiService');
const imageProcessingService = require('../services/imageProcessingService');
const logger = require('../utils/logger');

// Get AI usage statistics
const getAIStats = async (req, res) => {
  try {
    const textStats = aiService.getUsageStats();
    const imageStats = imageProcessingService.getImageProcessingStats();

    res.json({
      success: true,
      data: {
        textGeneration: textStats,
        imageProcessing: imageStats,
        totalCost: textStats.totalCost + imageStats.totalCost,
        totalRequests: textStats.totalRequests + imageStats.totalRequests
      }
    });
  } catch (error) {
    logger.error('Get AI stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching AI statistics'
    });
  }
};

// Reset AI usage statistics (Admin only)
const resetAIStats = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }

    aiService.resetUsageStats();
    imageProcessingService.resetImageProcessingStats();

    logger.info(`AI usage statistics reset by admin: ${req.user.name}`);

    res.json({
      success: true,
      message: 'AI usage statistics reset successfully'
    });
  } catch (error) {
    logger.error('Reset AI stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while resetting AI statistics'
    });
  }
};

// Check AI service availability
const checkAIServices = async (req, res) => {
  try {
    const textAvailable = aiService.isOpenAIAvailable();
    const imageAvailable = imageProcessingService.isImageProcessingAvailable();

    res.json({
      success: true,
      data: {
        textGeneration: textAvailable,
        imageProcessing: imageAvailable,
        overallAvailable: textAvailable || imageAvailable
      }
    });
  } catch (error) {
    logger.error('Check AI services error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while checking AI services'
    });
  }
};

module.exports = {
  getAIStats,
  resetAIStats,
  checkAIServices
};