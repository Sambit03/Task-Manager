const { errorHandler, notFound } = require("../../src/middleware/errorHandler");

describe("Error Handler Middleware", () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      originalUrl: "/api/test",
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe("errorHandler", () => {
    it("should handle generic errors", () => {
      const error = new Error("Test error");

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Test error",
      });
    });

    it("should handle custom status codes", () => {
      const error = new Error("Not found");
      error.statusCode = 404;

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Not found",
      });
    });

    it("should handle PostgreSQL unique constraint violation", () => {
      const error = new Error("Duplicate key");
      error.code = "23505";

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: "Duplicate field value entered",
        }),
      );
    });

    it("should handle PostgreSQL foreign key violation", () => {
      const error = new Error("Foreign key violation");
      error.code = "23503";

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: "Referenced record not found",
        }),
      );
    });

    it("should handle PostgreSQL not null violation", () => {
      const error = new Error("Not null violation");
      error.code = "23502";

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: "Required field missing",
        }),
      );
    });

    it("should handle JWT errors", () => {
      const error = new Error("jwt malformed");
      error.name = "JsonWebTokenError";

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: "Invalid token",
        }),
      );
    });

    it("should handle token expired errors", () => {
      const error = new Error("jwt expired");
      error.name = "TokenExpiredError";

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: "Token expired",
        }),
      );
    });

    it("should handle validation errors", () => {
      const error = new Error("Validation failed");
      error.name = "ValidationError";

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: "Validation failed",
        }),
      );
    });
  });

  describe("notFound", () => {
    it("should handle 404 errors", () => {
      notFound(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(next).toHaveBeenCalledWith(expect.any(Error));

      const error = next.mock.calls[0][0];
      expect(error.message).toContain("/api/test");
    });
  });
});
