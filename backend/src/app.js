const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoose = require("mongoose");
const { env, validateEnv } = require("./config/env");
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

  // Strict CORS configuration.
  // Browsers send an Origin header even for same-origin POST/PUT/DELETE, so the
  // site's own origin (frontend and API on the same Vercel domain) is always allowed.
  app.use((req, res, next) =>
    cors({
      origin: (origin, callback) => {
        // Allow server-to-server requests or non-browser tools with no Origin header
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/$/, "");
        const forwardedHost = (req.headers["x-forwarded-host"] || "")
          .split(",")[0]
          .trim();
        const host = forwardedHost || req.headers.host;
        const sameOrigin =
          host &&
          (normalized === `https://${host}` || normalized === `http://${host}`);
        if (sameOrigin || env.clientUrls.includes(normalized)) {
          return callback(null, true);
        }
        const error = new Error("Origin not allowed by CORS policy");
        error.statusCode = 403;
        return callback(error);
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })(req, res, next)
  );

  // Request parsing with safe payload limit
  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: false, limit: "100kb" }));

  // Logging
  if (env.nodeEnv !== "test") {
    app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
  }

  // Lazy, cached database connection (works for both a long-running server
  // and Vercel serverless functions). Skipped in tests, which stub the models.
  const ensureDB = async (req, res, next) => {
    if (env.nodeEnv === "test") return next();
    try {
      validateEnv();
      if (mongoose.connection.readyState !== 1) {
        await connectDB(env.mongodbUri);
      }
      next();
    } catch (error) {
      next(error);
    }
  };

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
  app.use("/api/auth", ensureDB, authRoutes);
  app.use("/api/courses", courseRoutes);
  app.use("/api/students", ensureDB, studentRoutes);

  // Fallbacks
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

const app = createApp();
app.createApp = createApp;

module.exports = app;
