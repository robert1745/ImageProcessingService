const request = require('supertest');
const path = require('path');
const fs = require('fs');
const app = require('../src/app');
const { User, Image } = require('../src/models');

describe('Image Endpoints', () => {
  let authToken;
  let userId;

  beforeEach(async () => {
    await User.sync({ force: true });
    await Image.sync({ force: true });

    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({ username: 'testuser', password: 'password123' });

    authToken = registerResponse.body.token;
    userId = registerResponse.body.user.id;
  });

  describe('POST /api/images', () => {
    test('should upload image successfully', async () => {
      const testImagePath = path.join(__dirname, 'fixtures', 'test-image.jpg');
      
      if (!fs.existsSync(testImagePath)) {
        fs.mkdirSync(path.dirname(testImagePath), { recursive: true });
        fs.writeFileSync(testImagePath, Buffer.from('fake-image-data'));
      }

      const response = await request(app)
        .post('/api/images')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('image', testImagePath)
        .expect(201);

      expect(response.body.message).toBe('Image uploaded successfully');
      expect(response.body.image.id).toBeDefined();
      expect(response.body.image.originalName).toBe('test-image.jpg');
      expect(response.body.image.url).toMatch(/\/uploads\//);
    });

    test('should reject upload without token', async () => {
      const response = await request(app)
        .post('/api/images')
        .expect(401);

      expect(response.body.error).toBe('Access token required');
    });

    test('should reject upload without file', async () => {
      const response = await request(app)
        .post('/api/images')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.error).toBe('No image file provided');
    });
  });

  describe('GET /api/images', () => {
    test('should list user images', async () => {
      const response = await request(app)
        .get('/api/images')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.images).toBeDefined();
      expect(Array.isArray(response.body.images)).toBe(true);
      expect(response.body.page).toBe(1);
      expect(response.body.limit).toBe(10);
    });

    test('should require authentication', async () => {
      const response = await request(app)
        .get('/api/images')
        .expect(401);

      expect(response.body.error).toBe('Access token required');
    });
  });

  describe('GET /api/images/:id', () => {
    test('should return 404 for non-existent image', async () => {
      const response = await request(app)
        .get('/api/images/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.error).toBe('Image not found');
    });
  });

  describe('POST /api/images/:id/transform', () => {
    test('should return 404 for non-existent image', async () => {
      const response = await request(app)
        .post('/api/images/non-existent-id/transform')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ type: 'resize', width: 100, height: 100 })
        .expect(404);

      expect(response.body.error).toBe('Image not found');
    });

    test('should reject invalid transformation type', async () => {
      // First upload an image
      const uploadResponse = await request(app)
        .post('/api/images')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('image', Buffer.from('fake image data'), 'test.jpg');
      
      const imageId = uploadResponse.body.image.id;

      const response = await request(app)
        .post(`/api/images/${imageId}/transform`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ type: 'invalid', width: 100 })
        .expect(400);

      expect(response.body.error).toBe('Invalid transformation type. Supported: resize, crop, rotate, flip, compress, convert, filter, watermark');
    });
  });
});