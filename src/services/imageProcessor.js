const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

const resizeImage = async (inputPath, outputPath, width, height) => {
  try {
    await sharp(inputPath)
      .resize(parseInt(width), parseInt(height))
      .toFile(outputPath);
    return outputPath;
  } catch (error) {
    throw new Error(`Resize failed: ${error.message}`);
  }
};

const cropImage = async (inputPath, outputPath, x, y, width, height) => {
  try {
    await sharp(inputPath)
      .extract({ 
        left: parseInt(x), 
        top: parseInt(y), 
        width: parseInt(width), 
        height: parseInt(height) 
      })
      .toFile(outputPath);
    return outputPath;
  } catch (error) {
    throw new Error(`Crop failed: ${error.message}`);
  }
};

const rotateImage = async (inputPath, outputPath, angle) => {
  try {
    const rotation = parseInt(angle) % 360;
    await sharp(inputPath)
      .rotate(rotation)
      .toFile(outputPath);
    return outputPath;
  } catch (error) {
    throw new Error(`Rotate failed: ${error.message}`);
  }
};

const flipImage = async (inputPath, outputPath, direction) => {
  try {
    let sharpImage = sharp(inputPath);
    
    if (direction === 'horizontal') {
      sharpImage = sharpImage.flop();
    } else if (direction === 'vertical') {
      sharpImage = sharpImage.flip();
    } else if (direction === 'both') {
      sharpImage = sharpImage.flop().flip();
    } else {
      throw new Error('Invalid flip direction. Use: horizontal, vertical, or both');
    }
    
    await sharpImage.toFile(outputPath);
    return outputPath;
  } catch (error) {
    throw new Error(`Flip failed: ${error.message}`);
  }
};

const compressImage = async (inputPath, outputPath, quality = 80) => {
  try {
    const qualityNum = parseInt(quality);
    if (qualityNum < 1 || qualityNum > 100) {
      throw new Error('Quality must be between 1 and 100');
    }
    
    await sharp(inputPath)
      .jpeg({ quality: qualityNum })
      .toFile(outputPath);
    return outputPath;
  } catch (error) {
    throw new Error(`Compress failed: ${error.message}`);
  }
};

const convertFormat = async (inputPath, outputPath, format) => {
  try {
    let sharpImage = sharp(inputPath);
    
    switch (format.toLowerCase()) {
      case 'jpeg':
      case 'jpg':
        sharpImage = sharpImage.jpeg();
        break;
      case 'png':
        sharpImage = sharpImage.png();
        break;
      case 'webp':
        sharpImage = sharpImage.webp();
        break;
      case 'avif':
        sharpImage = sharpImage.avif();
        break;
      default:
        throw new Error('Unsupported format. Use: jpeg, png, webp, or avif');
    }
    
    await sharpImage.toFile(outputPath);
    return outputPath;
  } catch (error) {
    throw new Error(`Format conversion failed: ${error.message}`);
  }
};

const applyFilter = async (inputPath, outputPath, filter) => {
  try {
    let sharpImage = sharp(inputPath);
    
    switch (filter.toLowerCase()) {
      case 'grayscale':
      case 'greyscale':
        sharpImage = sharpImage.grayscale();
        break;
      case 'sepia':
        sharpImage = sharpImage.tint({ r: 200, g: 150, b: 100 });
        break;
      case 'blur':
        sharpImage = sharpImage.blur(5);
        break;
      case 'sharpen':
        sharpImage = sharpImage.sharpen();
        break;
      case 'negate':
        sharpImage = sharpImage.negate();
        break;
      default:
        throw new Error('Unsupported filter. Use: grayscale, sepia, blur, sharpen, or negate');
    }
    
    await sharpImage.toFile(outputPath);
    return outputPath;
  } catch (error) {
    throw new Error(`Filter failed: ${error.message}`);
  }
};

const addWatermark = async (inputPath, outputPath, watermarkText, options = {}) => {
  try {
    const { 
      fontSize = 48, 
      opacity = 0.5, 
      position = 'bottom-right',
      color = 'white'
    } = options;
    
    // Create a text watermark using SVG
    const textSvg = `
      <svg width="400" height="100">
        <text x="10" y="50" font-family="Arial" font-size="${fontSize}" 
              fill="${color}" opacity="${opacity}">${watermarkText}</text>
      </svg>`;
    
    const watermarkBuffer = Buffer.from(textSvg);
    
    // Get image dimensions to position watermark
    const image = sharp(inputPath);
    const { width, height } = await image.metadata();
    
    let left = 10, top = 10;
    
    switch (position) {
      case 'top-left':
        left = 10; top = 10;
        break;
      case 'top-right':
        left = width - 200; top = 10;
        break;
      case 'bottom-left':
        left = 10; top = height - 60;
        break;
      case 'bottom-right':
        left = width - 200; top = height - 60;
        break;
      case 'center':
        left = (width - 200) / 2; top = (height - 50) / 2;
        break;
      default:
        left = width - 200; top = height - 60;
    }
    
    await image
      .composite([{
        input: watermarkBuffer,
        left: Math.max(0, left),
        top: Math.max(0, top)
      }])
      .toFile(outputPath);
      
    return outputPath;
  } catch (error) {
    throw new Error(`Watermark failed: ${error.message}`);
  }
};

module.exports = {
  resizeImage,
  cropImage,
  rotateImage,
  flipImage,
  compressImage,
  convertFormat,
  applyFilter,
  addWatermark
};