const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  let error = {
    success: false,
    message: err.message || "Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  };

  let statusCode = err.statusCode || 500;

  if (err.code === "23505") {
    error.message = "Duplicate field value entered";
    statusCode = 400;
  }

  if (err.code === "23503") {
    error.message = "Referenced record not found";
    statusCode = 400;
  }

  if (err.code === "23502") {
    error.message = "Required field missing";
    statusCode = 400;
  }

  if (err.name === "JsonWebTokenError") {
    error.message = "Invalid token";
    statusCode = 401;
  }

  if (err.name === "TokenExpiredError") {
    error.message = "Token expired";
    statusCode = 401;
  }

  if (err.name === "ValidationError") {
    error.message = err.message;
    statusCode = 400;
  }

  res.status(statusCode).json(error);
};

const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

module.exports = { errorHandler, notFound };
