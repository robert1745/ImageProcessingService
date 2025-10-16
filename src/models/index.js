const { sequelize } = require('../config/database');

const User = require('./User');
const Image = require('./Image');
const Transformation = require('./Transformation');

User.hasMany(Image, { foreignKey: 'userId' });
Image.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Transformation, { foreignKey: 'userId' });
Transformation.belongsTo(User, { foreignKey: 'userId' });

Image.hasMany(Transformation, { foreignKey: 'imageId' });
Transformation.belongsTo(Image, { foreignKey: 'imageId' });

const initDatabase = async () => {
  try {
    await sequelize.sync({ force: false });
    console.log('✅ Database models synchronized successfully');
    return true;
  } catch (error) {
    console.error('❌ Database sync failed:', error.message);
    return false;
  }
};

module.exports = {
  sequelize,
  User,
  Image,
  Transformation,
  initDatabase
};