const aiService = require('../services/aiService');
const logger = require('../utils/logger');

// Generate name slip text
const generateNameSlip = async (req, res) => {
  try {
    const { childName, style = 'fun', additionalText = '' } = req.body;

    if (!childName) {
      return res.status(400).json({
        success: false,
        message: 'Child name is required'
      });
    }

    if (!aiService.isOpenAIAvailable()) {
      return res.status(503).json({
        success: false,
        message: 'AI name slip generation is not available. Please configure OpenAI API key.'
      });
    }

    let nameSlipResult;
    try {
      nameSlipResult = await aiService.generateNameSlip(childName, style, additionalText);
    } catch (aiError) {
      logger.error('AI name slip generation failed:', aiError);
      // Fallback to simple text generation
      const fallbackText = style === 'fun' ? `${childName} is Awesome!` :
                          style === 'elegant' ? `Welcome, ${childName}` :
                          `${childName}'s Special Place`;

      return res.status(200).json({
        success: true,
        message: 'Name slip generated with fallback',
        data: {
          text: fallbackText,
          fallback: true,
          error: aiError.message
        }
      });
    }

    res.status(200).json({
      success: true,
      message: 'Name slip generated successfully',
      data: {
        text: nameSlipResult.text,
        tokensUsed: nameSlipResult.tokensUsed,
        cost: nameSlipResult.cost
      }
    });

  } catch (error) {
    logger.error('Generate name slip error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating name slip'
    });
  }
};

// Get AI usage statistics for name slips
const getNameSlipStats = async (req, res) => {
  try {
    const stats = aiService.getUsageStats();

    res.json({
      success: true,
      data: {
        ...stats,
        service: 'name_slip_generation'
      }
    });
  } catch (error) {
    logger.error('Get name slip stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching statistics'
    });
  }
};

module.exports = {
  generateNameSlip,
  getNameSlipStats
};