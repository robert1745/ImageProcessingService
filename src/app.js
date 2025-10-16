const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const { testConnection } = require('./config/database');
const { initDatabase } = require('./models');
const { generalRateLimit } = require('./middleware/rateLimiting');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(generalRateLimit);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

const authRoutes = require('./routes/auth');
const imageRoutes = require('./routes/image');
app.use('/api/auth', authRoutes);
app.use('/api/images', imageRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'Image Processing Service API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      auth: {
        register: 'POST /register',
        login: 'POST /login'
      },
      images: {
        upload: 'POST /images',
        list: 'GET /images',
        get: 'GET /images/:id',
        transform: 'POST /images/:id/transform'
      }
    }
  });
});

const { globalErrorHandler, NotFoundError } = require('./middleware/errorHandler');

app.use((req, res, next) => {
  next(new NotFoundError(`Can't find ${req.originalUrl} on this server`));
});

app.use(globalErrorHandler);

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

const server = app.listen(PORT, async () => {
  console.log(`🚀 Image Processing Service running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🌐 API docs: http://localhost:${PORT}/`);
  
  await testConnection();
  await initDatabase();
});

module.exports = app;