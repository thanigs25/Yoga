// Vercel serverless entry point.
// Every /api/* request is rewritten here (see vercel.json); Express keeps the
// original URL, so the normal /api/... routes in backend/src/app.js match.
// The MongoDB connection is opened lazily and cached by backend/src/config/db.js.
module.exports = require("../backend/src/app");
