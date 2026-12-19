const mongoose = require("mongoose");
const { env, validateEnv } = require("../backend/src/config/env");
const { connectDB } = require("../backend/src/config/db");
const { createApp } = require("../backend/src/app");

let app;

module.exports = async (req, res) => {
  validateEnv();

  if (mongoose.connection.readyState !== 1) {
    await connectDB(env.mongodbUri);
  }

  if (!app) {
    app = createApp();
  }

  return app(req, res);
};
