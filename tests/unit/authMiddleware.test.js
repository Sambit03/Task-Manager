const jwt = require("jsonwebtoken");
const { protect, generateToken } = require("../../src/middleware/auth");
const User = require("../../src/models/userModel");

// Mock dependencies
jest.mock("jsonwebtoken");
jest.mock("../../src/models/userModel");

describe("Auth Middleware", () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      headers: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe("protect", () => {
    it("should authenticate user with valid token", async () => {
      const mockUser = { id: 1, name: "Test User", email: "test@example.com" };
      req.headers.authorization = "Bearer valid_token";

      jwt.verify.mockReturnValue({ id: 1 });
      User.findById.mockResolvedValue(mockUser);

      await protect(req, res, next);

      expect(jwt.verify).toHaveBeenCalledWith(
        "valid_token",
        process.env.JWT_SECRET,
      );
      expect(User.findById).toHaveBeenCalledWith(1);
      expect(req.user).toEqual(mockUser);
      expect(next).toHaveBeenCalled();
    });

    it("should return 401 if no token provided", async () => {
      req.headers.authorization = undefined;

      await protect(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Not authorized - no token provided",
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("should return 401 if token is invalid", async () => {
      req.headers.authorization = "Bearer invalid_token";

      jwt.verify.mockImplementation(() => {
        throw new Error("Invalid token");
      });

      await protect(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Not authorized - token invalid or expired",
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("should return 401 if user no longer exists", async () => {
      req.headers.authorization = "Bearer valid_token";

      jwt.verify.mockReturnValue({ id: 1 });
      User.findById.mockResolvedValue(null);

      await protect(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Not authorized - user no longer exists",
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("should return 401 if authorization header format is wrong", async () => {
      req.headers.authorization = "InvalidFormat token";

      await protect(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: "Not authorized - no token provided",
      });
    });
  });

  describe("generateToken", () => {
    it("should generate a valid JWT token", () => {
      jwt.sign.mockReturnValue("mocked_token");

      const token = generateToken(1);

      expect(jwt.sign).toHaveBeenCalledWith({ id: 1 }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || "7d",
      });
      expect(token).toBe("mocked_token");
    });
  });
});
