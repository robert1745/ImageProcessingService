const fs = require('fs').promises;

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message) {
    super(message, 400);
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized access') {
    super(message, 401);
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Forbidden access') {
    super(message, 403);
  }
}

const globalErrorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  console.error('Error Details:', {
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });

  if (err.name === 'SequelizeValidationError') {
    const message = err.errors.map(error => error.message).join('. ');
    error = new ValidationError(message);
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors[0].path;
    const message = `${field} already exists`;
    error = new ValidationError(message);
  }

  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token. Please log in again.';
    error = new UnauthorizedError(message);
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired. Please log in again.';
    error = new UnauthorizedError(message);
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    const message = 'File too large. Maximum size is 10MB.';
    error = new ValidationError(message);
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    const message = 'Unexpected field. Only one image file allowed.';
    error = new ValidationError(message);
  }

  if (err.status === 429) {
    const message = err.message || 'Too many requests. Please try again later.';
    error = new AppError(message, 429);
  }

  if (err.name === 'SequelizeConnectionError') {
    const message = 'Database connection failed. Please try again later.';
    error = new AppError(message, 503);
  }

  if (err.code === 'ENOENT') {
    const message = 'File not found';
    error = new NotFoundError(message);
  }

  if (err.code === 'EACCES') {
    const message = 'Permission denied';
    error = new ForbiddenError(message);
  }

  if (err.message && err.message.includes('Input file')) {
    const message = 'Invalid or corrupted image file';
    error = new ValidationError(message);
  }

  if (req.file && req.file.path) {
    fs.unlink(req.file.path).catch(unlinkErr => {
      console.warn('Failed to clean up file on error:', unlinkErr.message);
    });
  }

  sendErrorResponse(error, req, res);
};

const sendErrorResponse = (err, req, res) => {
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      error: err.message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
  } else {
    console.error('ERROR 💥', err);

    res.status(500).json({
      status: 'error',
      error: 'Something went wrong on the server',
      ...(process.env.NODE_ENV === 'development' && { 
        originalError: err.message,
        stack: err.stack 
      })
    });
  }
};

const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

process.on('unhandledRejection', (err, promise) => {
  console.error('Unhandled Promise Rejection:', err.message);
  console.error('Shutting down the server due to unhandled promise rejection');
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
  console.error('Shutting down the server due to uncaught exception');
  process.exit(1);
});

module.exports = {
  AppError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  globalErrorHandler,
  catchAsync
};