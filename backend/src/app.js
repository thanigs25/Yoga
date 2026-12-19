const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoose = require("mongoose");
const { env } = require("./config/env");
const { connectDB } = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const courseRoutes = require("./routes/courseRoutes");
const studentRoutes = require("./routes/studentRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const createApp = () => {
  const app = express();

  app.set("trust proxy", 1);

  // Security headers
  app.use(helmet());

  // Strict CORS configuration
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow server-to-server requests or non-browser tools with no Origin header
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/$/, "");
        if (env.clientUrls.includes(normalized)) {
          return callback(null, true);
        }
        return callback(new Error("Origin not allowed by CORS policy"));
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  // Request parsing with safe payload limit
  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: false, limit: "100kb" }));

  app.use(async (req, res, next) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        await connectDB(env.mongodbUri);
      }
      next();
    } catch (error) {
      next(error);
    }
  });

  // Logging
  if (env.nodeEnv !== "test") {
    app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
  }

  // Health check
  app.get("/api/health", (req, res) => {
    res.status(200).json({
      success: true,
      service: "Vethathiri Yoga Centre API",
      status: "healthy",
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/health", (req, res) => {
    res.status(200).json({
      success: true,
      service: "Vethathiri Yoga Centre API",
      status: "healthy",
      timestamp: new Date().toISOString(),
    });
  });

  // API routes
  app.use("/api/auth", authRoutes);
  app.use("/api/courses", courseRoutes);
  app.use("/api/students", studentRoutes);
  app.use("/auth", authRoutes);
  app.use("/courses", courseRoutes);
  app.use("/students", studentRoutes);

  // Fallbacks
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

const app = createApp();
app.createApp = createApp;

module.exports = app;
