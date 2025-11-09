const Story = require('../models/Story');
const logger = require('../utils/logger');
const aiService = require('../services/aiService');
const imageProcessingService = require('../services/imageProcessingService');

// Get all stories
const getAllStories = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, published } = req.query;

    const filter = {};
    if (category) filter.category = category;
    if (published !== undefined) filter.isPublished = published === 'true';

    const stories = await Story.find(filter)
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v');

    const total = await Story.countDocuments(filter);

    res.json({
      success: true,
      data: stories,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalStories: total
      }
    });
  } catch (error) {
    logger.error('Get all stories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching stories'
    });
  }
};

// Get story by ID
const getStoryById = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id)
      .populate('author', 'name avatar')
      .populate('comments.user', 'name avatar');

    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Story not found'
      });
    }

    // Increment view count
    story.views += 1;
    await story.save();

    res.json({
      success: true,
      data: story
    });
  } catch (error) {
    logger.error('Get story by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching story'
    });
  }
};

// Generate story using OpenAI
const generateStory = async (req, res) => {
  try {
    const { childName, childAge, theme, characters, length = 'medium', processImage = false } = req.body;

    if (!childName || !theme) {
      return res.status(400).json({
        success: false,
        message: 'Child name and theme are required'
      });
    }

    if (!aiService.isOpenAIAvailable()) {
      return res.status(503).json({
        success: false,
        message: 'AI story generation is not available. Please configure OpenAI API key.'
      });
    }

    // Generate story content
    let storyResult;
    try {
      storyResult = await aiService.generateStory(childName, childAge, theme, characters, length);
    } catch (aiError) {
      logger.error('AI story generation failed:', aiError);
      return res.status(500).json({
        success: false,
        message: 'AI story generation failed. Please try again later.',
        fallback: true
      });
    }

    const generatedContent = storyResult.content;

    // Create excerpt
    const excerpt = generatedContent.substring(0, 300) + '...';

    // Handle image processing if requested and image uploaded
    let featuredImage = '';
    let processedImageUrl = '';
    if (req.file && processImage && imageProcessingService.isImageProcessingAvailable()) {
      try {
        const imagePath = `backend/uploads/stories/${req.file.filename}`;
        const processedResult = await imageProcessingService.processImageForCartoon(imagePath, 'cartoon', childName);
        processedImageUrl = processedResult.processedImageUrl;
        featuredImage = processedResult.fallback ? `/uploads/stories/${req.file.filename}` : processedResult.processedImageUrl;
      } catch (imageError) {
        logger.error('Image processing failed, using original:', imageError);
        featuredImage = `/uploads/stories/${req.file.filename}`;
      }
    } else if (req.file) {
      featuredImage = `/uploads/stories/${req.file.filename}`;
    }

    const story = new Story({
      title: `${childName}'s ${theme} Adventure`,
      content: generatedContent,
      excerpt,
      author: req.user._id,
      category: 'entertainment',
      featuredImage,
      isPublished: true,
      publishedAt: new Date(),
      aiMetadata: {
        tokensUsed: storyResult.tokensUsed,
        cost: storyResult.cost,
        processedImageUrl
      }
    });

    await story.save();

    logger.info(`AI-generated story created: ${story.title}, cost: $${storyResult.cost}`);

    res.status(201).json({
      success: true,
      message: 'Story generated successfully',
      data: {
        ...story.toObject(),
        aiCost: storyResult.cost,
        tokensUsed: storyResult.tokensUsed
      }
    });
  } catch (error) {
    logger.error('Generate story error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating story'
    });
  }
};

// Create story manually (Admin only)
const createStory = async (req, res) => {
  try {
    const storyData = { ...req.body, author: req.user._id };

    // Handle file uploads
    if (req.files && req.files.length > 0) {
      storyData.featuredImage = `/uploads/stories/${req.files[0].filename}`;
      if (req.files.length > 1) {
        storyData.images = req.files.slice(1).map(file => `/uploads/stories/${file.filename}`);
      }
    }

    const story = new Story(storyData);
    await story.save();

    logger.info(`Manual story created: ${story.title}`);

    res.status(201).json({
      success: true,
      message: 'Story created successfully',
      data: story
    });
  } catch (error) {
    logger.error('Create story error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating story'
    });
  }
};

// Update story
const updateStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Story not found'
      });
    }

    // Check if user owns the story or is admin
    if (story.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const updateData = { ...req.body };

    // Handle file uploads
    if (req.files && req.files.length > 0) {
      updateData.featuredImage = `/uploads/stories/${req.files[0].filename}`;
      if (req.files.length > 1) {
        updateData.images = req.files.slice(1).map(file => `/uploads/stories/${file.filename}`);
      }
    }

    const updatedStory = await Story.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    logger.info(`Story updated: ${updatedStory.title}`);

    res.json({
      success: true,
      message: 'Story updated successfully',
      data: updatedStory
    });
  } catch (error) {
    logger.error('Update story error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating story'
    });
  }
};

// Delete story
const deleteStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Story not found'
      });
    }

    // Check if user owns the story or is admin
    if (story.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    await Story.findByIdAndDelete(req.params.id);

    logger.info(`Story deleted: ${story.title}`);

    res.json({
      success: true,
      message: 'Story deleted successfully'
    });
  } catch (error) {
    logger.error('Delete story error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting story'
    });
  }
};

// Add comment to story
const addComment = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Comment content is required'
      });
    }

    const story = await Story.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          comments: {
            user: req.user._id,
            content
          }
        }
      },
      { new: true }
    ).populate('comments.user', 'name avatar');

    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Story not found'
      });
    }

    res.json({
      success: true,
      message: 'Comment added successfully',
      data: story.comments[story.comments.length - 1]
    });
  } catch (error) {
    logger.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding comment'
    });
  }
};

// Like/Unlike story
const toggleLike = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Story not found'
      });
    }

    const userId = req.user._id;
    const likeIndex = story.likes.indexOf(userId);

    if (likeIndex > -1) {
      // Unlike
      story.likes.splice(likeIndex, 1);
    } else {
      // Like
      story.likes.push(userId);
    }

    await story.save();

    res.json({
      success: true,
      message: likeIndex > -1 ? 'Story unliked' : 'Story liked',
      likesCount: story.likes.length
    });
  } catch (error) {
    logger.error('Toggle like error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while toggling like'
    });
  }
};

module.exports = {
  getAllStories,
  getStoryById,
  generateStory,
  createStory,
  updateStory,
  deleteStory,
  addComment,
  toggleLike
};