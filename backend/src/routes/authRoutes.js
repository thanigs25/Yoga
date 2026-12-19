const express = require("express");
const rateLimit = require("express-rate-limit");
const { loginAdmin, getCurrentAdmin } = require("../controllers/authController");
const { protectAdmin } = require("../middleware/authMiddleware");
const { handleValidationErrors } = require("../middleware/validate");
const { loginValidator } = require("../validators/authValidators");

const router = express.Router();

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many sign-in attempts. Please wait 15 minutes and try again.",
  },
});

router.post(
  "/login",
  loginRateLimiter,
  loginValidator,
  handleValidationErrors,
  loginAdmin
);

router.get("/me", protectAdmin, getCurrentAdmin);

module.exports = router;
