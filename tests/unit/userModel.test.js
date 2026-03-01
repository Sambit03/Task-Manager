const bcrypt = require("bcryptjs");

// Mock the database pool - must be before importing models
jest.mock("../../src/config/database", () => {
  const { mockPool } = require("../helpers/mockPool");
  return {
    pool: mockPool,
  };
});

const User = require("../../src/models/userModel");
const { mockQuery, resetMocks } = require("../helpers/mockPool");
const { mockUser, mockUserPlain } = require("../helpers/mockData");

// Mock bcrypt
jest.mock("bcryptjs");

describe("User Model", () => {
  beforeEach(() => {
    resetMocks();
    jest.clearAllMocks();
  });

  describe("create", () => {
    it("should create a new user with hashed password", async () => {
      const hashedPassword = "hashed_password_123";
      bcrypt.hash.mockResolvedValue(hashedPassword);

      mockQuery.mockResolvedValue({
        rows: [
          {
            id: 1,
            name: mockUserPlain.name,
            email: mockUserPlain.email,
            created_at: new Date(),
            updated_at: new Date(),
          },
        ],
      });

      const result = await User.create(mockUserPlain);

      expect(bcrypt.hash).toHaveBeenCalledWith(mockUserPlain.password, 10);
      expect(mockQuery).toHaveBeenCalledWith(expect.any(String), [
        mockUserPlain.name,
        mockUserPlain.email,
        hashedPassword,
      ]);
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("email", mockUserPlain.email);
      expect(result).not.toHaveProperty("password");
    });
  });

  describe("findByEmail", () => {
    it("should find user by email", async () => {
      mockQuery.mockResolvedValue({ rows: [mockUser] });

      const result = await User.findByEmail(mockUser.email);

      expect(mockQuery).toHaveBeenCalledWith(expect.any(String), [
        mockUser.email,
      ]);
      expect(result).toEqual(mockUser);
    });

    it("should return undefined if user not found", async () => {
      mockQuery.mockResolvedValue({ rows: [] });

      const result = await User.findByEmail("nonexistent@example.com");

      expect(result).toBeUndefined();
    });
  });

  describe("findById", () => {
    it("should find user by ID", async () => {
      const userWithoutPassword = { ...mockUser };
      delete userWithoutPassword.password;

      mockQuery.mockResolvedValue({ rows: [userWithoutPassword] });

      const result = await User.findById(1);

      expect(mockQuery).toHaveBeenCalledWith(expect.any(String), [1]);
      expect(result).toEqual(userWithoutPassword);
    });

    it("should return undefined if user not found", async () => {
      mockQuery.mockResolvedValue({ rows: [] });

      const result = await User.findById(999);

      expect(result).toBeUndefined();
    });
  });

  describe("update", () => {
    it("should update user profile", async () => {
      const updatedData = {
        name: "Updated Name",
        email: "updated@example.com",
      };

      mockQuery.mockResolvedValue({
        rows: [
          {
            id: 1,
            ...updatedData,
            created_at: mockUser.created_at,
            updated_at: new Date(),
          },
        ],
      });

      const result = await User.update(1, updatedData);

      expect(mockQuery).toHaveBeenCalledWith(expect.any(String), [
        updatedData.name,
        updatedData.email,
        1,
      ]);
      expect(result.name).toBe(updatedData.name);
      expect(result.email).toBe(updatedData.email);
    });
  });

  describe("verifyPassword", () => {
    it("should verify correct password", async () => {
      bcrypt.compare.mockResolvedValue(true);

      const result = await User.verifyPassword(
        "password123",
        mockUser.password,
      );

      expect(bcrypt.compare).toHaveBeenCalledWith(
        "password123",
        mockUser.password,
      );
      expect(result).toBe(true);
    });

    it("should reject incorrect password", async () => {
      bcrypt.compare.mockResolvedValue(false);

      const result = await User.verifyPassword(
        "wrongpassword",
        mockUser.password,
      );

      expect(result).toBe(false);
    });
  });

  describe("findAll", () => {
    it("should return all users without passwords", async () => {
      const users = [
        {
          id: 1,
          name: "User 1",
          email: "user1@example.com",
          created_at: new Date(),
        },
        {
          id: 2,
          name: "User 2",
          email: "user2@example.com",
          created_at: new Date(),
        },
      ];

      mockQuery.mockResolvedValue({ rows: users });

      const result = await User.findAll();

      expect(mockQuery).toHaveBeenCalled();
      expect(result).toEqual(users);
      expect(result).toHaveLength(2);
    });
  });
});
