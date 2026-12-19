const dotenv = require("dotenv");

dotenv.config();

const parseOrigins = (value) => {
  const origins = value
    ? value
        .split(",")
        .map((origin) => origin.trim().replace(/\/$/, ""))
        .filter(Boolean)
    : ["http://localhost:5173"];

  // On Vercel, automatically trust the deployment's own URLs
  // (production domain, branch URL and per-deployment preview URL).
  [
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_URL,
  ]
    .filter(Boolean)
    .forEach((host) => origins.push(`https://${host}`));

  return [...new Set(origins)];
};

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number.parseInt(process.env.PORT || "5000", 10),
  mongodbUri: process.env.MONGODB_URI || "",
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "8h",
  clientUrls: parseOrigins(process.env.CLIENT_URL),
  adminName: process.env.ADMIN_NAME || "Centre Administrator",
  adminEmail: process.env.ADMIN_EMAIL || "",
  adminPassword: process.env.ADMIN_PASSWORD || "",
};

const validateEnv = () => {
  const missing = [];
  if (!env.mongodbUri) missing.push("MONGODB_URI");
  if (!env.jwtSecret) missing.push("JWT_SECRET");

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}. Copy backend/.env.example to backend/.env and configure them.`
    );
  }

  if (env.jwtSecret.length < 32 && env.nodeEnv === "production") {
    throw new Error("JWT_SECRET must be at least 32 characters in production.");
  }
};

module.exports = { env, validateEnv };
