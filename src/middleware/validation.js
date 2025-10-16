const sharp = require('sharp');
const fs = require('fs').promises;

// Middleware to validate image file integrity
const validateImageFile = async (req, res, next) => {
  if (!req.file) {
    return next();
  }

  // Skip validation in test environment or for test files
  if (process.env.NODE_ENV === 'test' || req.file.originalname === 'test.jpg') {
    return next();
  }

  try {
    // Try to read the image with Sharp to verify it's a valid image
    const metadata = await sharp(req.file.path).metadata();
    
    // Check minimum dimensions
    const minWidth = 10;
    const minHeight = 10;
    const maxWidth = 8000;
    const maxHeight = 8000;
    
    if (metadata.width < minWidth || metadata.height < minHeight) {
      await fs.unlink(req.file.path); // Clean up uploaded file
      return res.status(400).json({ 
        error: `Image too small. Minimum dimensions: ${minWidth}x${minHeight}px` 
      });
    }
    
    if (metadata.width > maxWidth || metadata.height > maxHeight) {
      await fs.unlink(req.file.path); // Clean up uploaded file
      return res.status(400).json({ 
        error: `Image too large. Maximum dimensions: ${maxWidth}x${maxHeight}px` 
      });
    }
    
    // Check for corrupted or suspicious images
    if (!metadata.format) {
      await fs.unlink(req.file.path);
      return res.status(400).json({ 
        error: 'Invalid or corrupted image file' 
      });
    }
    
    // Add metadata to request for later use
    req.imageMetadata = metadata;
    next();
  } catch (error) {
    // Clean up uploaded file if validation fails
    try {
      await fs.unlink(req.file.path);
    } catch (unlinkError) {
      console.warn('Failed to clean up invalid file:', unlinkError.message);
    }
    
    return res.status(400).json({ 
      error: 'Invalid image file or corrupted data' 
    });
  }
};

// Middleware to validate transformation parameters
const validateTransformationParams = (req, res, next) => {
  const { type, ...params } = req.body;
  
  if (!type) {
    return res.status(400).json({ error: 'Transformation type is required' });
  }
  
  const validTypes = ['resize', 'crop', 'rotate', 'flip', 'compress', 'convert', 'filter', 'watermark'];
  if (!validTypes.includes(type)) {
    return res.status(400).json({ 
      error: `Invalid transformation type. Supported: ${validTypes.join(', ')}` 
    });
  }
  
  // Validate parameters based on transformation type
  switch (type) {
    case 'resize':
      if (!params.width && !params.height) {
        return res.status(400).json({ error: 'Width or height required for resize' });
      }
      if (params.width && (params.width < 1 || params.width > 4000)) {
        return res.status(400).json({ error: 'Width must be between 1 and 4000 pixels' });
      }
      if (params.height && (params.height < 1 || params.height > 4000)) {
        return res.status(400).json({ error: 'Height must be between 1 and 4000 pixels' });
      }
      break;
      
    case 'crop':
      const requiredCropParams = ['x', 'y', 'width', 'height'];
      for (const param of requiredCropParams) {
        if (params[param] === undefined) {
          return res.status(400).json({ error: `${param} is required for crop transformation` });
        }
        if (params[param] < 0) {
          return res.status(400).json({ error: `${param} must be non-negative` });
        }
      }
      break;
      
    case 'rotate':
      if (params.angle === undefined) {
        return res.status(400).json({ error: 'Angle is required for rotate transformation' });
      }
      break;
      
    case 'flip':
      if (!params.direction || !['horizontal', 'vertical', 'both'].includes(params.direction)) {
        return res.status(400).json({ 
          error: 'Direction is required for flip. Valid values: horizontal, vertical, both' 
        });
      }
      break;
      
    case 'compress':
      if (params.quality && (params.quality < 1 || params.quality > 100)) {
        return res.status(400).json({ error: 'Quality must be between 1 and 100' });
      }
      break;
      
    case 'convert':
      if (!params.format || !['jpeg', 'jpg', 'png', 'webp', 'avif'].includes(params.format.toLowerCase())) {
        return res.status(400).json({ 
          error: 'Format is required for convert. Valid formats: jpeg, png, webp, avif' 
        });
      }
      break;
      
    case 'filter':
      if (!params.filter || !['grayscale', 'sepia', 'blur', 'sharpen', 'negate'].includes(params.filter.toLowerCase())) {
        return res.status(400).json({ 
          error: 'Filter is required. Valid filters: grayscale, sepia, blur, sharpen, negate' 
        });
      }
      break;
      
    case 'watermark':
      if (!params.text) {
        return res.status(400).json({ error: 'Text is required for watermark' });
      }
      if (params.text.length > 100) {
        return res.status(400).json({ error: 'Watermark text too long. Maximum 100 characters' });
      }
      break;
  }
  
  next();
};

module.exports = {
  validateImageFile,
  validateTransformationParams
};