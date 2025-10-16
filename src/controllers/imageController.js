const upload = require('../config/multer');
const { saveImageRecord, getUserImages, getImageById } = require('../services/imageService');
const { 
  resizeImage, 
  cropImage, 
  rotateImage, 
  flipImage, 
  compressImage, 
  convertFormat, 
  applyFilter, 
  addWatermark 
} = require('../services/imageProcessor');
const path = require('path');

const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const imageRecord = await saveImageRecord(req.file, req.user.id);

    res.status(201).json({
      message: 'Image uploaded successfully',
      image: {
        id: imageRecord.id,
        filename: imageRecord.filename,
        originalName: imageRecord.originalName,
        size: imageRecord.size,
        mimetype: imageRecord.mimetype,
        url: `/uploads/${imageRecord.filename}`,
        width: imageRecord.width,
        height: imageRecord.height,
        format: imageRecord.format,
        colorSpace: imageRecord.colorSpace,
        hasAlpha: imageRecord.hasAlpha,
        density: imageRecord.density,
        createdAt: imageRecord.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getImage = async (req, res) => {
  try {
    const { id } = req.params;
    const image = await getImageById(id, req.user.id);

    if (!image) {
      return res.status(404).json({ error: 'Image not found' });
    }

    res.json({
      id: image.id,
      filename: image.filename,
      originalName: image.originalName,
      size: image.size,
      mimetype: image.mimetype,
      url: `/uploads/${image.filename}`,
      createdAt: image.createdAt
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const listImages = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const images = await getUserImages(req.user.id, limit, offset);

    const formattedImages = images.map(image => ({
      id: image.id,
      filename: image.filename,
      originalName: image.originalName,
      size: image.size,
      mimetype: image.mimetype,
      url: `/uploads/${image.filename}`,
      createdAt: image.createdAt
    }));

    res.json({
      images: formattedImages,
      page,
      limit,
      total: formattedImages.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const transformImage = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, ...params } = req.body;

    const image = await getImageById(id, req.user.id);
    if (!image) {
      return res.status(404).json({ error: 'Image not found' });
    }

    const inputPath = image.path;
    const timestamp = Date.now();
    const outputFilename = `transformed-${timestamp}-${image.filename}`;
    const outputPath = path.join('uploads', outputFilename);

    let result;

    switch (type) {
      case 'resize':
        result = await resizeImage(inputPath, outputPath, params.width, params.height);
        break;
      case 'crop':
        result = await cropImage(inputPath, outputPath, params.x, params.y, params.width, params.height);
        break;
      case 'rotate':
        result = await rotateImage(inputPath, outputPath, params.angle);
        break;
      case 'flip':
        result = await flipImage(inputPath, outputPath, params.direction);
        break;
      case 'compress':
        result = await compressImage(inputPath, outputPath, params.quality);
        break;
      case 'convert':
        result = await convertFormat(inputPath, outputPath, params.format);
        break;
      case 'filter':
        result = await applyFilter(inputPath, outputPath, params.filter);
        break;
      case 'watermark':
        result = await addWatermark(inputPath, outputPath, params.text, params.options);
        break;
      default:
        return res.status(400).json({ error: 'Invalid transformation type. Supported: resize, crop, rotate, flip, compress, convert, filter, watermark' });
    }

    const fs = require('fs').promises;
    const stats = await fs.stat(outputPath);

    
    const { Transformation } = require('../models');
    const transformationRecord = await Transformation.create({
      imageId: image.id,
      userId: req.user.id,
      type,
      parameters: params,
      resultUrl: `/uploads/${outputFilename}`,
      resultPath: outputPath,
      fileSize: stats.size,
      status: 'completed'
    });

    res.json({
      message: 'Image transformed successfully',
      transformationId: transformationRecord.id,
      original: {
        id: image.id,
        url: `/uploads/${image.filename}`
      },
      transformed: {
        url: `/uploads/${outputFilename}`,
        type,
        params,
        fileSize: stats.size
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getImageTransformations = async (req, res) => {
  try {
    const { id } = req.params;
    const image = await getImageById(id, req.user.id);
    
    if (!image) {
      return res.status(404).json({ error: 'Image not found' });
    }

    const { Transformation } = require('../models');
    const transformations = await Transformation.findAll({
      where: { imageId: id, userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });

    res.json({
      imageId: image.id,
      transformations: transformations.map(t => ({
        id: t.id,
        type: t.type,
        parameters: t.parameters,
        resultUrl: t.resultUrl,
        fileSize: t.fileSize,
        status: t.status,
        createdAt: t.createdAt
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteImage = async (req, res) => {
  try {
    const { id } = req.params;
    const image = await getImageById(id, req.user.id);
    
    if (!image) {
      return res.status(404).json({ error: 'Image not found' });
    }

    const fs = require('fs').promises;
    
    const { Transformation } = require('../models');
    const transformations = await Transformation.findAll({
      where: { imageId: id, userId: req.user.id }
    });

    for (const transformation of transformations) {
      try {
        await fs.unlink(transformation.resultPath);
      } catch (fileError) {
        console.warn(`Failed to delete transformation file ${transformation.resultPath}:`, fileError.message);
      }
    }

    try {
      await fs.unlink(image.path);
    } catch (fileError) {
      console.warn(`Failed to delete file ${image.path}:`, fileError.message);
    }

    await Transformation.destroy({ where: { imageId: id, userId: req.user.id } });

    
    const { Image } = require('../models');
    await Image.destroy({ where: { id: id, userId: req.user.id } });

    res.json({
      message: 'Image and all transformations deleted successfully',
      deletedImage: {
        id: image.id,
        filename: image.filename,
        transformationsDeleted: transformations.length
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  uploadImage,
  getImage,
  listImages,
  transformImage,
  getImageTransformations,
  deleteImage
};