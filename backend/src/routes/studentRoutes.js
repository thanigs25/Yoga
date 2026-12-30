const express = require("express");
const rateLimit = require("express-rate-limit");
const {
  createStudent,
  exportStudents,
  getAllStudents,
  getStudentById,
  getStudentPhoto,
  updateStudent,
  deleteStudent,
  getDashboardStats,
} = require("../controllers/studentController");
const { protectAdmin } = require("../middleware/authMiddleware");
const { handleValidationErrors } = require("../middleware/validate");
const { photoUpload } = require("../middleware/photoUpload");
const {
  studentIdValidator,
  createStudentValidator,
  updateStudentValidator,
} = require("../validators/studentValidators");

const router = express.Router();

const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration requests. Please try again shortly.",
  },
});

// Public endpoint: new student registration
router.post(
  "/",
  registrationLimiter,
  createStudentValidator,
  handleValidationErrors,
  createStudent
);

// Protected admin endpoints
router.get("/stats", protectAdmin, getDashboardStats);
router.get("/export", protectAdmin, exportStudents);
router.get("/", protectAdmin, getAllStudents);
router.get(
  "/:id/photo",
  protectAdmin,
  studentIdValidator,
  handleValidationErrors,
  getStudentPhoto
);
router.get(
  "/:id",
  protectAdmin,
  studentIdValidator,
  handleValidationErrors,
  getStudentById
);
router.put(
  "/:id",
  protectAdmin,
  photoUpload.single("photo"),
  updateStudentValidator,
  handleValidationErrors,
  updateStudent
);
router.delete(
  "/:id",
  protectAdmin,
  studentIdValidator,
  handleValidationErrors,
  deleteStudent
);

module.exports = router;
