const { generateToken, verifyToken, extractUserFromToken } = require('../src/utils/jwt');

describe('JWT Utils', () => {
  const testPayload = { id: 'test-id', username: 'testuser' };
  let token;

  test('should generate JWT token', () => {
    token = generateToken(testPayload);
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
    expect(token.split('.')).toHaveLength(3);
  });

  test('should verify valid JWT token', () => {
    const decoded = verifyToken(token);
    expect(decoded.id).toBe(testPayload.id);
    expect(decoded.username).toBe(testPayload.username);
    expect(decoded.exp).toBeDefined();
  });

  test('should reject invalid JWT token', () => {
    expect(() => verifyToken('invalid.token.here')).toThrow('Invalid token');
  });

  test('should extract user from valid token', () => {
    const user = extractUserFromToken(token);
    expect(user).toEqual({ id: testPayload.id, username: testPayload.username });
  });

  test('should return null for invalid token', () => {
    const user = extractUserFromToken('invalid.token');
    expect(user).toBeNull();
  });
});