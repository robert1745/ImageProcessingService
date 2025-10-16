const { hashPassword, comparePassword } = require('../src/utils/password');

describe('Password Utils', () => {
  const testPassword = 'testPassword123';
  let hashedPassword;

  test('should hash password correctly', async () => {
    hashedPassword = await hashPassword(testPassword);
    expect(hashedPassword).toBeDefined();
    expect(hashedPassword).not.toBe(testPassword);
    expect(hashedPassword.length).toBeGreaterThan(50);
  });

  test('should compare password correctly - valid password', async () => {
    const isValid = await comparePassword(testPassword, hashedPassword);
    expect(isValid).toBe(true);
  });

  test('should compare password correctly - invalid password', async () => {
    const isValid = await comparePassword('wrongPassword', hashedPassword);
    expect(isValid).toBe(false);
  });

  test('should handle empty password', async () => {
    await expect(hashPassword('')).rejects.toThrow();
  });
});