const request = require('supertest');
const app = require('../src/app');

describe('Health and Basic Endpoints', () => {
  test('GET /health should return service status', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);

    expect(response.body.status).toBe('OK');
    expect(response.body.timestamp).toBeDefined();
    expect(response.body.uptime).toBeDefined();
    expect(response.body.environment).toBeDefined();
  });

  test('GET / should return API information', async () => {
    const response = await request(app)
      .get('/')
      .expect(200);

    expect(response.body.message).toBe('Image Processing Service API');
    expect(response.body.version).toBe('1.0.0');
    expect(response.body.endpoints).toBeDefined();
  });

  test('GET /non-existent should return 404', async () => {
    const response = await request(app)
      .get('/non-existent')
      .expect(404);

    expect(response.body.error).toBe("Can't find /non-existent on this server");
  });
});