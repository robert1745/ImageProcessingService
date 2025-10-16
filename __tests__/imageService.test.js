const { saveImageRecord, getUserImages, getImageById } = require('../src/services/imageService');
const { User, Image } = require('../src/models');

describe('Image Service', () => {
  let userId;
  let imageId;

  beforeEach(async () => {
    await User.sync({ force: true });
    await Image.sync({ force: true });

    const user = await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password: 'hashed_password'
    });
    userId = user.id;
  });

  describe('saveImageRecord', () => {
    test('should save image record successfully', async () => {
      const fileData = {
        filename: 'test-image.jpg',
        originalname: 'original.jpg',
        mimetype: 'image/jpeg',
        size: 1024,
        path: '/uploads/test-image.jpg'
      };

      const image = await saveImageRecord(fileData, userId);

      expect(image.id).toBeDefined();
      expect(image.userId).toBe(userId);
      expect(image.filename).toBe(fileData.filename);
      expect(image.originalName).toBe(fileData.originalname);
      expect(image.mimetype).toBe(fileData.mimetype);
      expect(image.size).toBe(fileData.size);
      expect(image.path).toBe(fileData.path);

      imageId = image.id;
    });

    test('should throw error with invalid data', async () => {
      await expect(saveImageRecord({}, userId)).rejects.toThrow();
    });
  });

  describe('getUserImages', () => {
    beforeEach(async () => {
      const fileData = {
        filename: 'test-image.jpg',
        originalname: 'original.jpg',
        mimetype: 'image/jpeg',
        size: 1024,
        path: '/uploads/test-image.jpg'
      };
      await saveImageRecord(fileData, userId);
    });

    test('should get user images with default pagination', async () => {
      const images = await getUserImages(userId);
      expect(Array.isArray(images)).toBe(true);
      expect(images.length).toBeGreaterThan(0);
      expect(images[0].userId).toBe(userId);
    });

    test('should respect limit parameter', async () => {
      const images = await getUserImages(userId, 1);
      expect(images.length).toBeLessThanOrEqual(1);
    });
  });

  describe('getImageById', () => {
    beforeEach(async () => {
      const fileData = {
        filename: 'test-image.jpg',
        originalname: 'original.jpg',
        mimetype: 'image/jpeg',
        size: 1024,
        path: '/uploads/test-image.jpg'
      };
      const image = await saveImageRecord(fileData, userId);
      imageId = image.id;
    });

    test('should get image by ID and user ID', async () => {
      const image = await getImageById(imageId, userId);
      expect(image).toBeDefined();
      expect(image.id).toBe(imageId);
      expect(image.userId).toBe(userId);
    });

    test('should return null for non-existent image', async () => {
      const image = await getImageById('non-existent-id', userId);
      expect(image).toBeNull();
    });

    test('should return null when image belongs to different user', async () => {
      const otherUser = await User.create({
        username: 'otheruser',
        email: 'other@example.com',
        password: 'hashed_password'
      });

      const image = await getImageById(imageId, otherUser.id);
      expect(image).toBeNull();
    });
  });
});