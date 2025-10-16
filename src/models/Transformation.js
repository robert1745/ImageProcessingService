const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Transformation = sequelize.define('Transformation', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  imageId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'images',
      key: 'id'
    }
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  type: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isIn: [['resize', 'crop', 'rotate', 'flip', 'compress', 'convert', 'filter', 'watermark']]
    }
  },
  parameters: {
    type: DataTypes.JSON,
    allowNull: false
  },
  resultUrl: {
    type: DataTypes.STRING,
    allowNull: false
  },
  resultPath: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fileSize: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('pending', 'completed', 'failed'),
    defaultValue: 'completed'
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'transformations',
  timestamps: true
});

module.exports = Transformation;