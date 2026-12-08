/**
 * 404 handler for unknown API routes.
 */
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

/**
 * Global error-handling middleware (must be registered last).
 * Maps Mongoose/application errors to clean JSON { success: false, message } with no stack traces.
 */
const errorHandler = (err, req, res, next) => {
  // Mongoose validation error -> 400 with combined field messages
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join(', '),
    });
  }

  // MongoDB duplicate key error (code 11000) -> 409
  if (err.code === 11000) {
    const field = err.keyValue ? Object.keys(err.keyValue)[0] : 'field';
    return res.status(409).json({
      success: false,
      message: `${field} already registered`,
    });
  }

  // Mongoose invalid ObjectId / type cast error -> 400
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}`,
    });
  }

  // Fallback for all other errors -> 500 (or custom statusCode if set)
  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
  });
};

module.exports = { notFound, errorHandler };
