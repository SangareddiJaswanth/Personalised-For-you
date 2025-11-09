const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const connectDB = require('./config/database');
const logger = require('./utils/logger');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static file serving
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const storyRoutes = require('./routes/stories');
const couponRoutes = require('./routes/coupons');
const testimonialRoutes = require('./routes/testimonials');
const adminRoutes = require('./routes/admin');
const nameSlipRoutes = require('./routes/nameSlips');
const aiRoutes = require('./routes/ai');

app.use('/auth', authRoutes);
app.use('/products', productRoutes);
app.use('/orders', orderRoutes);
app.use('/stories', storyRoutes);
app.use('/coupons', couponRoutes);
app.use('/testimonials', testimonialRoutes);
app.use('/admin', adminRoutes);
app.use('/nameslips', nameSlipRoutes);
app.use('/ai', aiRoutes);

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'TADA Kids Clone Backend API' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip
  });
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
});

module.exports = app;