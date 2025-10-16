const { Image } = require('../models');
const sharp = require('sharp');

const saveImageRecord = async (fileData, userId) => {
  try {
    // Extract image metadata using Sharp
    let metadata = {};
    try {
      const imageInfo = await sharp(fileData.path).metadata();
      metadata = {
        width: imageInfo.width,
        height: imageInfo.height,
        format: imageInfo.format,
        colorSpace: imageInfo.space,
        hasAlpha: imageInfo.hasAlpha || false,
        density: imageInfo.density
      };
    } catch (metadataError) {
      console.warn('Failed to extract image metadata:', metadataError.message);
    }

    const image = await Image.create({
      userId,
      filename: fileData.filename,
      originalName: fileData.originalname,
      mimetype: fileData.mimetype,
      size: fileData.size,
      path: fileData.path,
      ...metadata
    });
    return image;
  } catch (error) {
    throw new Error(`Failed to save image record: ${error.message}`);
  }
};

const getUserImages = async (userId, limit = 10, offset = 0) => {
  try {
    const images = await Image.findAll({
      where: { userId },
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });
    return images;
  } catch (error) {
    throw new Error(`Failed to get user images: ${error.message}`);
  }
};

const getImageById = async (imageId, userId) => {
  try {
    const image = await Image.findOne({
      where: { id: imageId, userId }
    });
    return image;
  } catch (error) {
    throw new Error(`Failed to get image: ${error.message}`);
  }
};

module.exports = {
  saveImageRecord,
  getUserImages,
  getImageById
};