const { env } = require("../config/env");

const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "An unexpected server error occurred.";
  let errors;

  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 400;
    message = "Invalid record identifier provided.";
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed. Please check your input.";
    errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyValue || {})[0] || "record";
    message = `A record with this ${duplicateField} already exists.`;
  } else if (err.code === "LIMIT_FILE_SIZE") {
    statusCode = 413;
    message = "Student photo must be 4 MB or smaller.";
  } else if (err.name === "MulterError") {
    statusCode = 400;
    message = "Unable to process the uploaded photo.";
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON payload in request body.";
  }

  if (statusCode >= 500 && env.nodeEnv !== "test") {
    console.error("[API Error]", err);
  }

  res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500 && env.nodeEnv === "production"
        ? "Internal server error. Please try again later."
        : message,
    ...(errors ? { errors } : {}),
  });
};

module.exports = { notFoundHandler, errorHandler };
