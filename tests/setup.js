// Test setup and teardown
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_jwt_secret_key";
process.env.JWT_EXPIRE = "1d";
process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/test_db";
process.env.PORT = "5001";

// Suppress console logs during tests
global.console = {
  ...console,
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
};
