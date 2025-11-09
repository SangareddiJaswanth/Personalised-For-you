const OpenAI = require('openai');
const logger = require('../utils/logger');

// Initialize OpenAI (only if API key is provided)
let openai = null;
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your-openai-api-key-here') {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}

// AI Usage tracking
let aiUsage = {
  totalRequests: 0,
  totalTokens: 0,
  totalCost: 0,
  lastReset: new Date()
};

// Cost per token (approximate for GPT-3.5-turbo)
const COST_PER_TOKEN = 0.002 / 1000; // $0.002 per 1K tokens

const updateUsage = (tokensUsed) => {
  aiUsage.totalRequests += 1;
  aiUsage.totalTokens += tokensUsed;
  aiUsage.totalCost += tokensUsed * COST_PER_TOKEN;
};

// Generate personalized story
const generateStory = async (childName, childAge, theme, characters, length = 'medium') => {
  if (!openai) {
    throw new Error('OpenAI API key not configured');
  }

  const prompt = `Write a personalized story for a ${childAge || 'young'} child named ${childName}.
Theme: ${theme}
${characters ? `Include these characters: ${characters}` : ''}
Story length: ${length} (short: 200-300 words, medium: 400-600 words, long: 700-1000 words)

Make it engaging, educational, and age-appropriate. Include positive messages and vivid descriptions.`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: length === 'short' ? 500 : length === 'medium' ? 800 : 1200,
      temperature: 0.7
    });

    const tokensUsed = completion.usage.total_tokens;
    updateUsage(tokensUsed);

    logger.info(`Story generated for ${childName}, tokens used: ${tokensUsed}`);

    return {
      content: completion.choices[0].message.content,
      tokensUsed,
      cost: tokensUsed * COST_PER_TOKEN
    };
  } catch (error) {
    logger.error('Story generation error:', error);
    throw new Error('Failed to generate story');
  }
};

// Generate name slip text
const generateNameSlip = async (childName, style = 'fun', additionalText = '') => {
  if (!openai) {
    throw new Error('OpenAI API key not configured');
  }

  const prompt = `Create a creative name slip text for a child named ${childName}.
Style: ${style} (fun, elegant, playful, adventurous, etc.)
${additionalText ? `Additional text to include: ${additionalText}` : ''}

Make it short, catchy, and suitable for stickers or labels. Keep it under 50 characters if possible.`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 100,
      temperature: 0.8
    });

    const tokensUsed = completion.usage.total_tokens;
    updateUsage(tokensUsed);

    logger.info(`Name slip generated for ${childName}, tokens used: ${tokensUsed}`);

    return {
      text: completion.choices[0].message.content.trim(),
      tokensUsed,
      cost: tokensUsed * COST_PER_TOKEN
    };
  } catch (error) {
    logger.error('Name slip generation error:', error);
    throw new Error('Failed to generate name slip');
  }
};

// Process image for cartoon/caricature effects (using DALL-E for image generation)
const processImageForCartoon = async (imageUrl, style = 'cartoon') => {
  if (!openai) {
    throw new Error('OpenAI API key not configured');
  }

  const prompt = `Transform this child's photo into a ${style} style image. Make it colorful, fun, and suitable for a personalized storybook. Maintain the child's facial features but make it more cartoon-like and engaging.`;

  try {
    // Note: This would typically use DALL-E for image generation
    // For now, we'll use a placeholder as image processing requires additional setup
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'user', content: prompt },
        { role: 'user', content: `Image URL: ${imageUrl}` }
      ],
      max_tokens: 200,
      temperature: 0.5
    });

    const tokensUsed = completion.usage.total_tokens;
    updateUsage(tokensUsed);

    logger.info(`Image processing description generated, tokens used: ${tokensUsed}`);

    return {
      description: completion.choices[0].message.content,
      processedImageUrl: imageUrl, // Placeholder - would be actual processed image URL
      tokensUsed,
      cost: tokensUsed * COST_PER_TOKEN
    };
  } catch (error) {
    logger.error('Image processing error:', error);
    throw new Error('Failed to process image');
  }
};

// Get AI usage statistics
const getUsageStats = () => {
  return {
    ...aiUsage,
    averageCostPerRequest: aiUsage.totalRequests > 0 ? aiUsage.totalCost / aiUsage.totalRequests : 0
  };
};

// Reset usage statistics
const resetUsageStats = () => {
  aiUsage = {
    totalRequests: 0,
    totalTokens: 0,
    totalCost: 0,
    lastReset: new Date()
  };
  logger.info('AI usage statistics reset');
};

module.exports = {
  generateStory,
  generateNameSlip,
  processImageForCartoon,
  getUsageStats,
  resetUsageStats,
  isOpenAIAvailable: () => openai !== null
};