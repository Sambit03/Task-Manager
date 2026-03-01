const authController = require("../../src/controllers/authController");
const User = require("../../src/models/userModel");
const { generateToken } = require("../../src/middleware/auth");
const { mockUser, mockUserPlain } = require("../helpers/mockData");

// Mock the User model
jest.mock("../../src/models/userModel");
jest.mock("../../src/middleware/auth");

describe("Auth Controller", () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {},
      user: { id: 1, email: "test@example.com" },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe("register", () => {
    it("should register a new user successfully", async () => {
      req.body = mockUserPlain;

      User.findByEmail.mockResolvedValue(null);
      User.create.mockResolvedValue({
        id: 1,
        name: mockUserPlain.name,
        email: mockUserPlain.email,
        created_at: new Date(),
      });
      generateToken.mockReturnValue("mock_token");

      await authController.register(req, res, next);

      expect(User.findByEmail).toHaveBeenCalledWith(mockUserPlain.email);
      expect(User.create).toHaveBeenCalledWith(mockUserPlain);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          user: expect.any(Object),
          token: "mock_token",
        }),
      });
    });

    it("should return error if user already exists", async () => {
      req.body = mockUserPlain;

      User.findByEmail.mockResolvedValue(mockUser);

      await authController.register(req, res, next);

      expect(User.create).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "User with this email already exists",
      });
    });

    it("should handle errors and call next", async () => {
      req.body = mockUserPlain;
      const error = new Error("Database error");

      User.findByEmail.mockRejectedValue(error);

      await authController.register(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("login", () => {
    it("should login user with valid credentials", async () => {
      req.body = {
        email: "test@example.com",
        password: "password123",
      };

      User.findByEmail.mockResolvedValue(mockUser);
      User.verifyPassword.mockResolvedValue(true);
      generateToken.mockReturnValue("mock_token");

      await authController.login(req, res, next);

      expect(User.findByEmail).toHaveBeenCalledWith(req.body.email);
      expect(User.verifyPassword).toHaveBeenCalledWith(
        req.body.password,
        mockUser.password,
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          user: expect.any(Object),
          token: "mock_token",
        }),
      });
    });

    it("should return error for non-existent user", async () => {
      req.body = {
        email: "nonexistent@example.com",
        password: "password123",
      };

      User.findByEmail.mockResolvedValue(null);

      await authController.login(req, res, next);

      expect(User.verifyPassword).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Invalid credentials",
      });
    });

    it("should return error for invalid password", async () => {
      req.body = {
        email: "test@example.com",
        password: "wrongpassword",
      };

      User.findByEmail.mockResolvedValue(mockUser);
      User.verifyPassword.mockResolvedValue(false);

      await authController.login(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Invalid credentials",
      });
    });
  });

  describe("getProfile", () => {
    it("should return user profile", async () => {
      User.findById.mockResolvedValue({
        id: 1,
        name: "Test User",
        email: "test@example.com",
      });

      await authController.getProfile(req, res, next);

      expect(User.findById).toHaveBeenCalledWith(req.user.id);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.any(Object),
      });
    });

    it("should handle errors", async () => {
      const error = new Error("Database error");
      User.findById.mockRejectedValue(error);

      await authController.getProfile(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("updateProfile", () => {
    it("should update user profile successfully", async () => {
      req.body = {
        name: "Updated Name",
        email: "updated@example.com",
      };

      User.findByEmail.mockResolvedValue(null);
      User.update.mockResolvedValue({
        id: 1,
        name: "Updated Name",
        email: "updated@example.com",
      });

      await authController.updateProfile(req, res, next);

      expect(User.update).toHaveBeenCalledWith(req.user.id, req.body);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.any(Object),
      });
    });

    it("should return error if email is already taken", async () => {
      req.body = {
        email: "existing@example.com",
      };
      req.user.email = "test@example.com";

      User.findByEmail.mockResolvedValue({
        id: 2,
        email: "existing@example.com",
      });

      await authController.updateProfile(req, res, next);

      expect(User.update).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Email already in use",
      });
    });
  });

  describe("logout", () => {
    it("should logout user successfully", async () => {
      await authController.logout(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Logged out successfully",
      });
    });
  });
});
