const { validateEnv } = require("../src/config/env");
const app = require("../src/app");

validateEnv();

module.exports = app;
