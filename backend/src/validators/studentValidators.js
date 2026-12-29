const { body, param } = require("express-validator");
const { YOGA_COURSE_NAMES } = require("../constants/courses");

const studentIdValidator = [
  param("id").isMongoId().withMessage("Invalid student record ID"),
];

const aadhaarNumberRule = body("aadhaarNumber")
  .trim()
  .optional({ values: "falsy" })
  .matches(/^\d{12}$/)
  .withMessage("Aadhaar number must be exactly 12 digits");

const baseStudentRules = [
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ min: 2, max: 100 })
    .withMessage("Full name must be between 2 and 100 characters"),
  body("age")
    .notEmpty()
    .withMessage("Age is required")
    .isInt({ min: 5, max: 120 })
    .withMessage("Age must be a whole number between 5 and 120")
    .toInt(),
  body("gender")
    .trim()
    .notEmpty()
    .withMessage("Gender is required")
    .isIn(["Male", "Female", "Other"])
    .withMessage("Gender must be Male, Female, or Other"),
  body("mobileNumber")
    .trim()
    .notEmpty()
    .withMessage("Mobile number is required")
    .matches(/^[6-9]\d{9}$|^\+?[0-9\s-]{10,15}$/)
    .withMessage("Please enter a valid 10 to 15 digit mobile number"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email address is required")
    .isEmail()
    .withMessage("Please enter a valid email address")
    .normalizeEmail(),
  body("address")
    .trim()
    .notEmpty()
    .withMessage("Residential address is required")
    .isLength({ min: 5, max: 300 })
    .withMessage("Address must be between 5 and 300 characters"),
  body("yogaCourse")
    .trim()
    .notEmpty()
    .withMessage("Please select a yoga course")
    .isIn(YOGA_COURSE_NAMES)
    .withMessage("Selected yoga course is not available"),
  body("registrationDate")
    .notEmpty()
    .withMessage("Registration date is required")
    .isISO8601()
    .withMessage("Please provide a valid registration date (YYYY-MM-DD)")
    .toDate(),
];

const createStudentValidator = [
  ...baseStudentRules,
  aadhaarNumberRule,
  body("status")
    .optional()
    .isIn(["Active", "Inactive"])
    .withMessage("Status must be Active or Inactive"),
  body("feesPaid")
    .optional()
    .isBoolean()
    .withMessage("Fees paid must be true or false")
    .toBoolean(),
];

const updateStudentValidator = [
  ...studentIdValidator,
  ...baseStudentRules,
  aadhaarNumberRule,
  body("status")
    .optional()
    .isIn(["Active", "Inactive"])
    .withMessage("Status must be Active or Inactive"),
  body("feesPaid")
    .optional()
    .isBoolean()
    .withMessage("Fees paid must be true or false")
    .toBoolean(),
];

module.exports = {
  studentIdValidator,
  createStudentValidator,
  updateStudentValidator,
};
