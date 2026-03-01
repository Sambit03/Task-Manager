// Mock PostgreSQL pool for testing

const mockQuery = jest.fn();
const mockConnect = jest.fn();
const mockRelease = jest.fn();
const mockOn = jest.fn();

const mockClient = {
  query: mockQuery,
  release: mockRelease,
};

const mockPool = {
  query: mockQuery,
  connect: jest.fn(() => Promise.resolve(mockClient)),
  on: mockOn,
  end: jest.fn(),
};

const resetMocks = () => {
  mockQuery.mockReset();
  mockConnect.mockReset();
  mockRelease.mockReset();
  mockOn.mockReset();
  // Reset and restore the connect mock to return mockClient
  mockPool.connect.mockReset();
  mockPool.connect.mockResolvedValue(mockClient);
};

module.exports = {
  mockPool,
  mockQuery,
  mockClient,
  resetMocks,
};
