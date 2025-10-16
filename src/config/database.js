const { Sequelize } = require('sequelize');
const path = require('path');

const getStoragePath = () => {
  if (process.env.NODE_ENV === 'test') {
    return process.env.DB_PATH || ':memory:';
  }
  return path.join(__dirname, '../../database.sqlite');
};

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: getStoragePath(),
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  define: {
    timestamps: true,
    underscored: false,
    freezeTableName: false
  }
});

const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection has been established successfully.');
    return true;
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error.message);
    return false;
  }
};

module.exports = {
  sequelize,
  testConnection
};