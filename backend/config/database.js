const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const logger = require('../utils/logger');

let mongoServer;

const connectDB = async () => {
  try {
    // For development, use in-memory MongoDB if local MongoDB is not available
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/tada-kids-clone';

    try {
      // Try to connect to the provided URI first
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
        socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
      });
      logger.info(`MongoDB Connected: ${mongoose.connection.host}`);
    } catch (error) {
      logger.warn('Local MongoDB connection failed, starting in-memory database:', error.message);

      // Start in-memory MongoDB server
      mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();

      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      logger.info('In-memory MongoDB started successfully');
    }
  } catch (error) {
    logger.error('Database connection failed:', error);
    logger.info('Application will run with limited functionality (no database operations)');
    // Don't exit the process, just log the error
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  if (mongoServer) {
    await mongoServer.stop();
    logger.info('In-memory MongoDB stopped');
  }
  process.exit(0);
});

process.on('SIGTERM', async () => {
  if (mongoServer) {
    await mongoServer.stop();
    logger.info('In-memory MongoDB stopped');
  }
  process.exit(0);
});

module.exports = connectDB;