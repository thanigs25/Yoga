const { validateEnv } = require("../src/config/env");
const { createApp } = require("../src/app");

validateEnv();

module.exports = createApp();
