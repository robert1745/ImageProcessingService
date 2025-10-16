const express = require('express');
const upload = require('../config/multer');
const { authenticateToken } = require('../middleware/auth');
const { validateImageFile, validateTransformationParams } = require('../middleware/validation');
const { uploadRateLimit, transformRateLimit } = require('../middleware/rateLimiting');
const { uploadImage, getImage, listImages, transformImage, getImageTransformations, deleteImage } = require('../controllers/imageController');

const router = express.Router();

router.post('/', authenticateToken, uploadRateLimit, upload.single('image'), validateImageFile, uploadImage);
router.get('/:id', authenticateToken, getImage);
router.get('/', authenticateToken, listImages);
router.post('/:id/transform', authenticateToken, transformRateLimit, validateTransformationParams, transformImage);
router.get('/:id/transformations', authenticateToken, getImageTransformations);
router.delete('/:id', authenticateToken, deleteImage);

module.exports = router;