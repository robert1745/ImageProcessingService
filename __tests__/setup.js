process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';
process.env.JWT_SECRET = 'test-secret-key';

const { sequelize } = require('../src/config/database');

beforeAll(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Test database setup complete');
  } catch (error) {
    console.error('Database setup failed:', error);
  }
});

beforeEach(async () => {
  // Create fresh tables for each test
  try {
    await sequelize.sync({ force: true });
  } catch (error) {
    console.error('Error syncing database:', error);
  }
});

afterAll(async () => {
  try {
    await sequelize.close();
  } catch (error) {
    console.error('Error closing database:', error);
  }
});