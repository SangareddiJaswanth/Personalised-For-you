const Testimonial = require('../models/Testimonial');
const logger = require('../utils/logger');

// Get all testimonials with filtering
const getAllTestimonials = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      published,
      verified,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};

    if (published !== undefined) filter.isPublished = published === 'true';
    if (verified !== undefined) filter.isVerified = verified === 'true';

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const testimonials = await Testimonial.find(filter)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('product', 'name')
      .populate('order', 'id')
      .select('-__v');

    const total = await Testimonial.countDocuments(filter);

    res.json({
      success: true,
      data: testimonials,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalTestimonials: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    logger.error('Get all testimonials error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching testimonials'
    });
  }
};

// Get single testimonial by ID
const getTestimonialById = async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id)
      .populate('product', 'name')
      .populate('order', 'id');

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found'
      });
    }

    res.json({
      success: true,
      data: testimonial
    });
  } catch (error) {
    logger.error('Get testimonial by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching testimonial'
    });
  }
};

// Create new testimonial (Customer submission)
const createTestimonial = async (req, res) => {
  try {
    const testimonialData = { ...req.body };

    // Handle file uploads for images
    if (req.files && req.files.length > 0) {
      testimonialData.images = req.files.map(file => `/uploads/testimonials/${file.filename}`);
    }

    const testimonial = new Testimonial(testimonialData);
    await testimonial.save();

    logger.info(`New testimonial created by: ${testimonial.customerName}`);

    res.status(201).json({
      success: true,
      message: 'Testimonial submitted successfully',
      data: testimonial
    });
  } catch (error) {
    logger.error('Create testimonial error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating testimonial'
    });
  }
};

// Update testimonial (Admin only)
const updateTestimonial = async (req, res) => {
  try {
    const updateData = { ...req.body };

    // Handle file uploads for images
    if (req.files && req.files.length > 0) {
      updateData.images = req.files.map(file => `/uploads/testimonials/${file.filename}`);
    }

    const testimonial = await Testimonial.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('product', 'name');

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found'
      });
    }

    logger.info(`Testimonial updated: ${testimonial.customerName}`);

    res.json({
      success: true,
      message: 'Testimonial updated successfully',
      data: testimonial
    });
  } catch (error) {
    logger.error('Update testimonial error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating testimonial'
    });
  }
};

// Delete testimonial (Admin only)
const deleteTestimonial = async (req, res) => {
  try {
    const testimonial = await Testimonial.findByIdAndDelete(req.params.id);

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found'
      });
    }

    logger.info(`Testimonial deleted: ${testimonial.customerName}`);

    res.json({
      success: true,
      message: 'Testimonial deleted successfully'
    });
  } catch (error) {
    logger.error('Delete testimonial error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting testimonial'
    });
  }
};

// Mark testimonial as helpful
const markHelpful = async (req, res) => {
  try {
    const testimonial = await Testimonial.findByIdAndUpdate(
      req.params.id,
      { $inc: { helpful: 1 } },
      { new: true }
    );

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found'
      });
    }

    res.json({
      success: true,
      message: 'Testimonial marked as helpful',
      data: testimonial
    });
  } catch (error) {
    logger.error('Mark helpful error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while marking testimonial as helpful'
    });
  }
};

module.exports = {
  getAllTestimonials,
  getTestimonialById,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  markHelpful
};