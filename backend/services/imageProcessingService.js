const OpenAI = require('openai');
const logger = require('../utils/logger');
const fs = require('fs');
const path = require('path');

// Initialize OpenAI (only if API key is provided)
let openai = null;
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your-openai-api-key-here') {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}

// Cost per image generation (approximate for DALL-E)
const COST_PER_IMAGE = 0.04; // $0.04 per image for standard quality

let imageProcessingUsage = {
  totalRequests: 0,
  totalCost: 0,
  lastReset: new Date()
};

const updateImageUsage = () => {
  imageProcessingUsage.totalRequests += 1;
  imageProcessingUsage.totalCost += COST_PER_IMAGE;
};

// Process image for cartoon/caricature effects using DALL-E
const processImageForCartoon = async (imagePath, style = 'cartoon', childName = '') => {
  if (!openai) {
    throw new Error('OpenAI API key not configured');
  }

  try {
    // Read the image file
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');

    const prompt = `Transform this child's photo into a ${style} style illustration.
${childName ? `The child is named ${childName}.` : ''}
Make it colorful, fun, and suitable for a personalized storybook.
Maintain the child's facial features but make it more cartoon-like and engaging.
Use bright colors and a playful style.`;

    // Use DALL-E to generate a new image based on the uploaded photo
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      size: "1024x1024",
      quality: "standard",
      n: 1,
    });

    updateImageUsage();

    const generatedImageUrl = response.data[0].url;

    logger.info(`Cartoon image generated for ${childName || 'child'}, cost: $${COST_PER_IMAGE}`);

    return {
      processedImageUrl: generatedImageUrl,
      style,
      cost: COST_PER_IMAGE
    };

  } catch (error) {
    logger.error('Image processing error:', error);

    // Fallback: return original image if processing fails
    const fallbackUrl = `/uploads/stories/${path.basename(imagePath)}`;
    return {
      processedImageUrl: fallbackUrl,
      style,
      cost: 0,
      fallback: true,
      error: error.message
    };
  }
};

// Generate caricature-style image from description
const generateCaricatureFromDescription = async (childName, description, style = 'caricature') => {
  if (!openai) {
    throw new Error('OpenAI API key not configured');
  }

  const prompt = `Create a ${style} illustration of a child named ${childName}.
Description: ${description}
Make it exaggerated and fun, with playful features suitable for a personalized storybook.
Use bright, vibrant colors and a cartoon style.`;

  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      size: "1024x1024",
      quality: "standard",
      n: 1,
    });

    updateImageUsage();

    logger.info(`Caricature generated for ${childName}, cost: $${COST_PER_IMAGE}`);

    return {
      generatedImageUrl: response.data[0].url,
      style,
      cost: COST_PER_IMAGE
    };

  } catch (error) {
    logger.error('Caricature generation error:', error);
    throw new Error('Failed to generate caricature');
  }
};

// Get image processing usage statistics
const getImageProcessingStats = () => {
  return {
    ...imageProcessingUsage,
    averageCostPerRequest: imageProcessingUsage.totalRequests > 0 ? imageProcessingUsage.totalCost / imageProcessingUsage.totalRequests : 0
  };
};

// Reset image processing statistics
const resetImageProcessingStats = () => {
  imageProcessingUsage = {
    totalRequests: 0,
    totalCost: 0,
    lastReset: new Date()
  };
  logger.info('Image processing usage statistics reset');
};

module.exports = {
  processImageForCartoon,
  generateCaricatureFromDescription,
  getImageProcessingStats,
  resetImageProcessingStats,
  isImageProcessingAvailable: () => openai !== null
};