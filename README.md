# TADA Kids Clone - Deployment and Scaling Guide

This document provides comprehensive instructions for deploying and scaling the TADA Kids clone application, which consists of a Next.js frontend and a Node.js/Express backend with MongoDB database.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Database Configuration](#database-configuration)
- [Frontend Deployment](#frontend-deployment)
- [Backend Deployment](#backend-deployment)
- [CI/CD Pipeline Setup](#cicd-pipeline-setup)
- [Scaling Strategies](#scaling-strategies)
- [Monitoring Setup](#monitoring-setup)
- [Security Considerations](#security-considerations)
- [Performance Optimization](#performance-optimization)
- [Backup Strategies](#backup-strategies)

## Prerequisites

- Node.js 18+ and npm
- MongoDB (local or cloud instance)
- Git repository
- Cloud accounts for deployment platforms (Vercel, Railway/Heroku, MongoDB Atlas)

## Environment Setup

### Local Development Environment

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd tada-kids-clone
   ```

2. **Install dependencies:**
   ```bash
   # Frontend
   cd tada-kids-clone
   npm install

   # Backend
   cd ../backend
   npm install
   ```

3. **Environment Variables:**

   Create `.env` files in both frontend and backend directories.

   **Backend (.env):**
   ```env
   # MongoDB Configuration
   MONGO_URI=mongodb://localhost:27017/tada-kids-clone

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-here

   # Server Configuration
   PORT=5000

   # OpenAI Configuration
   OPENAI_API_KEY=your-openai-api-key-here

   # Razorpay Configuration
   RAZORPAY_KEY_ID=your-razorpay-key-id
   RAZORPAY_KEY_SECRET=your-razorpay-key-secret

   # Other Configurations
   NODE_ENV=development
   ```

   **Frontend Environment Variables:**
   Create `tada-kids-clone/.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   NEXT_PUBLIC_RAZORPAY_KEY_ID=your-razorpay-key-id
   ```

4. **Start development servers:**
   ```bash
   # Backend (from backend directory)
   npm run dev

   # Frontend (from tada-kids-clone directory)
   npm run dev
   ```

### Production Environment Variables

For production deployment, ensure the following environment variables are set:

**Backend Production Variables:**
- `MONGO_URI`: MongoDB Atlas connection string
- `JWT_SECRET`: Strong, randomly generated secret
- `OPENAI_API_KEY`: OpenAI API key
- `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`: Razorpay credentials
- `NODE_ENV`: production
- `PORT`: Port for the server (usually set by hosting platform)

**Frontend Production Variables:**
- `NEXT_PUBLIC_API_URL`: Backend API URL
- `NEXT_PUBLIC_RAZORPAY_KEY_ID`: Razorpay public key

## Database Configuration

### MongoDB Setup

1. **Local MongoDB:**
   - Install MongoDB locally
   - Start MongoDB service
   - Use default connection: `mongodb://localhost:27017/tada-kids-clone`

2. **MongoDB Atlas (Cloud):**
   - Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Create a cluster
   - Set up database user and whitelist IP addresses
   - Get connection string and update `MONGO_URI`

3. **Database Models:**
   The application uses the following MongoDB collections:
   - Users
   - Products
   - Collections
   - Orders
   - Testimonials
   - Coupons
   - Reviews
   - Stories

4. **Database Connection:**
   The backend automatically connects to MongoDB using the `MONGO_URI` environment variable.

## Frontend Deployment

### Vercel Deployment

1. **Connect Repository:**
   - Sign up/login to [Vercel](https://vercel.com)
   - Import your GitHub repository
   - Vercel will automatically detect Next.js

2. **Configure Build Settings:**
   - Build Command: `npm run build`
   - Output Directory: `.next`
   - Install Command: `npm install`

3. **Environment Variables:**
   Set the following in Vercel dashboard:
   - `NEXT_PUBLIC_API_URL`: Your backend URL
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`: Razorpay public key

4. **Deploy:**
   - Push to main branch or deploy manually
   - Vercel provides automatic HTTPS and CDN

5. **Custom Domain (Optional):**
   - Add custom domain in Vercel dashboard
   - Configure DNS settings

## Backend Deployment

### Railway Deployment

1. **Setup Railway Account:**
   - Sign up at [Railway.app](https://railway.app)
   - Connect GitHub repository

2. **Create Project:**
   - New Project → Deploy from GitHub
   - Select backend repository

3. **Environment Variables:**
   Set all backend environment variables in Railway dashboard

4. **Database:**
   - Add MongoDB plugin in Railway
   - Or use external MongoDB Atlas

5. **Deploy:**
   - Railway auto-deploys on push to main branch

### Heroku Deployment

1. **Setup Heroku Account:**
   - Sign up at [Heroku](https://www.heroku.com)
   - Install Heroku CLI

2. **Prepare Application:**
   ```bash
   cd backend
   heroku create your-app-name
   ```

3. **Environment Variables:**
   ```bash
   heroku config:set MONGO_URI="your-mongodb-uri"
   heroku config:set JWT_SECRET="your-jwt-secret"
   heroku config:set OPENAI_API_KEY="your-openai-key"
   heroku config:set RAZORPAY_KEY_ID="your-razorpay-id"
   heroku config:set RAZORPAY_KEY_SECRET="your-razorpay-secret"
   heroku config:set NODE_ENV="production"
   ```

4. **Deploy:**
   ```bash
   git push heroku main
   ```

5. **Database Add-on:**
   - Use MongoDB Atlas or Heroku MongoDB add-on

## CI/CD Pipeline Setup

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
    - name: Install dependencies
      run: npm install
    - name: Run tests
      run: npm test

  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
    - uses: actions/checkout@v3
    - name: Deploy to Railway
      run: |
        # Add Railway CLI deployment commands

  deploy-frontend:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
    - uses: actions/checkout@v3
    - name: Deploy to Vercel
      run: |
        # Add Vercel deployment commands
```

## Scaling Strategies

### Horizontal Scaling

1. **Backend Scaling:**
   - Use Railway/Heroku auto-scaling
   - Implement load balancer
   - Consider containerization with Docker

2. **Database Scaling:**
   - MongoDB Atlas provides automatic scaling
   - Implement read replicas for read-heavy operations
   - Use sharding for large datasets

3. **Frontend Scaling:**
   - Vercel automatically handles scaling
   - Use CDN for static assets
   - Implement caching strategies

### Vertical Scaling

- Increase server resources based on load
- Optimize database queries
- Implement caching layers (Redis)

### Microservices Architecture

Consider splitting into microservices:
- User management service
- Product catalog service
- Order processing service
- Payment service
- AI/image processing service

## Monitoring Setup

### Application Monitoring

1. **Sentry Setup:**
   ```bash
   npm install @sentry/nextjs @sentry/node
   ```

   **Frontend (Next.js):**
   ```javascript
   // sentry.client.config.js
   import * as Sentry from "@sentry/nextjs";

   Sentry.init({
     dsn: "your-sentry-dsn",
     tracesSampleRate: 1.0,
   });
   ```

   **Backend:**
   ```javascript
   // app.js
   const Sentry = require("@sentry/node");
   Sentry.init({ dsn: "your-sentry-dsn" });
   ```

2. **Logging:**
   - Winston logger is already configured
   - Set up log aggregation (CloudWatch, LogDNA)

### Performance Monitoring

1. **Database Monitoring:**
   - MongoDB Atlas monitoring dashboard
   - Query performance analysis

2. **Server Monitoring:**
   - Railway/Heroku metrics
   - Custom health check endpoints

3. **Uptime Monitoring:**
   - Set up uptime monitoring services
   - Configure alerts for downtime

## Security Considerations

### Authentication & Authorization

1. **JWT Security:**
   - Use strong, randomly generated secrets
   - Implement token expiration
   - Use HTTPS only

2. **Password Security:**
   - Implement bcrypt for password hashing
   - Enforce strong password policies

### API Security

1. **Rate Limiting:**
   - Implement rate limiting on API endpoints
   - Use middleware like `express-rate-limit`

2. **Input Validation:**
   - Use express-validator for input sanitization
   - Validate all user inputs

3. **CORS Configuration:**
   - Configure CORS properly for production
   - Restrict origins to your domain

### Data Protection

1. **Environment Variables:**
   - Never commit secrets to version control
   - Use platform-specific secret management

2. **HTTPS:**
   - Ensure all communications use HTTPS
   - Redirect HTTP to HTTPS

3. **File Upload Security:**
   - Validate file types and sizes
   - Store uploads securely with proper permissions

## Performance Optimization

### Frontend Optimizations

1. **Next.js Optimizations:**
   - Use Image component for automatic optimization
   - Implement code splitting
   - Use dynamic imports for large components

2. **Caching:**
   - Implement browser caching
   - Use service workers for offline functionality
   - Cache API responses

3. **Bundle Optimization:**
   - Analyze bundle size with `next build --analyze`
   - Remove unused dependencies
   - Use tree shaking

### Backend Optimizations

1. **Database Optimization:**
   - Add proper indexes
   - Optimize queries
   - Implement pagination

2. **API Optimization:**
   - Use compression middleware
   - Implement caching (Redis)
   - Optimize response sizes

3. **Server Optimization:**
   - Use PM2 for production
   - Implement connection pooling
   - Optimize middleware order

### Image Optimization

1. **Image Processing:**
   - Use Next.js Image component
   - Implement responsive images
   - Compress images before storage

2. **CDN:**
   - Use Vercel's CDN
   - Consider Cloudinary for image hosting

## Backup Strategies

### Database Backups

1. **MongoDB Atlas:**
   - Automatic backups included
   - Point-in-time recovery
   - Cross-region replication

2. **Manual Backups:**
   ```bash
   mongodump --db tada-kids-clone --out /path/to/backup
   ```

3. **Scheduled Backups:**
   - Use cron jobs for regular backups
   - Store backups in cloud storage (S3, Google Cloud Storage)

### Application Backups

1. **Code Repository:**
   - Use Git for version control
   - Tag releases
   - Maintain deployment scripts

2. **Configuration Backups:**
   - Backup environment configurations
   - Document infrastructure setup

3. **File Storage Backups:**
   - Backup uploaded files
   - Implement redundant storage

### Disaster Recovery

1. **Recovery Plan:**
   - Document recovery procedures
   - Test recovery regularly
   - Maintain backup validation

2. **Business Continuity:**
   - Implement multi-region deployment
   - Use load balancers for failover
   - Monitor backup integrity

---

## Quick Start Commands

```bash
# Development
cd backend && npm run dev
cd tada-kids-clone && npm run dev

# Production Build
cd tada-kids-clone && npm run build
cd backend && npm run start

# Deployment
# Follow platform-specific instructions above
```

## Support

For deployment issues, check:
- Platform documentation (Vercel, Railway, Heroku)
- MongoDB Atlas documentation
- Application logs and monitoring dashboards

## Contributing

1. Test deployments locally
2. Update documentation for any changes
3. Follow security best practices
4. Use CI/CD pipelines for automated testing
