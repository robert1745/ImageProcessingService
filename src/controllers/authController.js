const { User } = require('../models');
const { hashPassword, comparePassword } = require('../utils/password');
const { generateToken } = require('../utils/jwt');
const { catchAsync, ValidationError, UnauthorizedError } = require('../middleware/errorHandler');

const register = catchAsync(async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    throw new ValidationError('Username and password are required');
  }

  if (password.length < 6) {
    throw new ValidationError('Password must be at least 6 characters');
  }

  if (username.length < 3) {
    throw new ValidationError('Username must be at least 3 characters');
  }

  const existingUser = await User.findOne({ where: { username } });
  if (existingUser) {
    return res.status(409).json({ error: 'Username already exists' });
  }

  const hashedPassword = await hashPassword(password);
  const user = await User.create({ 
    username, 
    password: hashedPassword 
  });

  const token = generateToken({ id: user.id, username: user.username });

  res.status(201).json({
    message: 'User registered successfully',
    user: { id: user.id, username: user.username },
    token
  });
});

const login = catchAsync(async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    throw new ValidationError('Username and password are required');
  }

  const user = await User.findOne({ where: { username } });
  if (!user) {
    throw new UnauthorizedError('Invalid credentials');
  }

  const isValidPassword = await comparePassword(password, user.password);
  if (!isValidPassword) {
    throw new UnauthorizedError('Invalid credentials');
  }

  const token = generateToken({ id: user.id, username: user.username });

  res.json({
    message: 'Login successful',
    user: { id: user.id, username: user.username },
    token
  });
});

module.exports = { register, login };