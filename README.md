# Image Processing Service

inspiration : https://roadmap.sh/projects/image-processing-service
## Overview

Enterprise-grade image processing API service built with Node.js and Express. Provides secure image upload, transformation, and management capabilities with JWT authentication and comprehensive validation.

## Features

### Core Functionality
- User registration and authentication with JWT tokens
- Secure image upload with format validation
- Eight image transformation operations
- Image metadata management and storage
- User-specific image library management

### Security & Performance
- Rate limiting and request throttling
- Input validation and sanitization
- CORS protection and security headers
- Password hashing with bcrypt
- Comprehensive error handling

### Image Processing Capabilities
- **Resize**: Scale images to specified dimensions
- **Crop**: Extract specific regions from images
- **Rotate**: Rotate images by specified angles
- **Flip**: Mirror images horizontally or vertically
- **Compress**: Reduce file size with quality control
- **Convert**: Change image formats (JPEG, PNG, WebP)
- **Filter**: Apply visual filters (grayscale, sepia, blur)
- **Watermark**: Add text or image overlays

## Technical Architecture

### Technology Stack
- **Runtime**: Node.js 16+
- **Framework**: Express.js
- **Image Processing**: Sharp
- **Database**: SQLite with Sequelize ORM
- **Authentication**: JSON Web Tokens (JWT)
- **File Upload**: Multer middleware
- **Testing**: Jest with Supertest

### System Architecture
```
Client → Express API → Image Processing → Database
         ↓
    File Storage System
```

## Installation

### Prerequisites
- Node.js 16.0 or higher
- npm 7.0 or higher

### Setup
```bash
git clone <repository-url>
cd image-processing-service
npm install
```

### Environment Configuration
Create `.env` file:
```env
PORT=3000
NODE_ENV=development
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h
DATABASE_URL=sqlite:database.sqlite
```

### Start Service
```bash
npm start
```

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "username": "string",
  "password": "string"
}
```

#### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "username": "string",
  "password": "string"
}
```

### Image Management

All image endpoints require JWT authentication header:
```
Authorization: Bearer <token>
```

#### Upload Image
```http
POST /images
Content-Type: multipart/form-data

form-data: image=<file>
```

#### List Images
```http
GET /images
```

#### Get Image Details
```http
GET /images/:id
```

#### Delete Image
```http
DELETE /images/:id
```

### Image Transformations

#### Transform Image
```http
POST /images/:id/transform
Content-Type: application/json
```

##### Transformation Types

**Resize**
```json
{
  "type": "resize",
  "width": 300,
  "height": 200
}
```

**Crop**
```json
{
  "type": "crop",
  "x": 10,
  "y": 10,
  "width": 100,
  "height": 100
}
```

**Rotate**
```json
{
  "type": "rotate",
  "angle": 90
}
```

**Flip**
```json
{
  "type": "flip",
  "direction": "horizontal"
}
```

**Compress**
```json
{
  "type": "compress",
  "quality": 80
}
```

**Convert**
```json
{
  "type": "convert",
  "format": "webp"
}
```

**Filter**
```json
{
  "type": "filter",
  "name": "grayscale"
}
```

**Watermark**
```json
{
  "type": "watermark",
  "text": "Copyright",
  "options": {
    "position": "bottom-right",
    "opacity": 0.7
  }
}
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| NODE_ENV | Environment | development |
| JWT_SECRET | JWT signing secret | Required |
| JWT_EXPIRES_IN | Token expiration | 24h |
| DATABASE_URL | Database connection | sqlite:database.sqlite |

### Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| General API | 100 requests | 15 minutes |
| Authentication | 5 attempts | 15 minutes |
| Image Upload | 20 uploads | 15 minutes |
| Transformations | 10 transforms | 5 minutes |

### File Validation

| Parameter | Value |
|-----------|-------|
| Supported formats | JPEG, PNG, WebP |
| Maximum file size | 10MB |
| Minimum dimensions | 10x10 pixels |
| Maximum dimensions | 5000x5000 pixels |

## Project Structure

```
src/
├── controllers/          # Request handlers
├── middleware/          # Authentication, validation, security
├── models/             # Database models
├── routes/             # API route definitions
├── services/           # Business logic
├── utils/              # Helper functions
├── config/             # Configuration files
└── app.js              # Application entry point
```

## Testing

### Run Tests
```bash
npm test
```

### Validation Scripts
```bash
# Quick functionality test
./test-mvp.sh

# Comprehensive production test
./full-production-test.sh
```

## Deployment

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Health Check
```bash
curl http://localhost:3000/health
```

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting protection
- Input validation and sanitization
- CORS configuration
- Security headers with Helmet
- File type and size validation

## Error Handling

The API returns consistent error responses:

```json
{
  "status": "error",
  "error": "Error message",
  "timestamp": "ISO date string"
}
```

Common HTTP status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 409: Conflict
- 429: Too Many Requests
- 500: Internal Server Error

## License

MIT License
