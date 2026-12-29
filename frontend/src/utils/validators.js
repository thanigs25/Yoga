const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[6-9]\d{9}$|^\+?[0-9\s-]{10,15}$/;

export const validateStudentForm = (values) => {
  const errors = {};

  if (!values.fullName?.trim() || values.fullName.trim().length < 2) {
    errors.fullName = "Please enter the student's full name (at least 2 characters).";
  } else if (values.fullName.trim().length > 100) {
    errors.fullName = "Full name cannot exceed 100 characters.";
  }

  const numericAge = Number(values.age);
  if (values.age === "" || values.age === null || values.age === undefined) {
    errors.age = "Age is required.";
  } else if (!Number.isInteger(numericAge) || numericAge < 5 || numericAge > 120) {
    errors.age = "Please enter a valid whole-number age between 5 and 120.";
  }

  if (!["Male", "Female", "Other"].includes(values.gender)) {
    errors.gender = "Please select a gender.";
  }

  if (!values.mobileNumber?.trim()) {
    errors.mobileNumber = "Mobile number is required.";
  } else if (!MOBILE_REGEX.test(values.mobileNumber.trim())) {
    errors.mobileNumber = "Please enter a valid 10 to 15 digit mobile number.";
  }

  if (
    values.aadhaarNumber?.trim() &&
    !/^\d{12}$/.test(values.aadhaarNumber.trim())
  ) {
    errors.aadhaarNumber = "Aadhaar number must be exactly 12 digits.";
  }

  if (!values.email?.trim()) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.address?.trim() || values.address.trim().length < 5) {
    errors.address = "Please enter a complete residential address (min 5 characters).";
  } else if (values.address.trim().length > 300) {
    errors.address = "Address cannot exceed 300 characters.";
  }

  if (!values.yogaCourse?.trim()) {
    errors.yogaCourse = "Please select a yoga course.";
  }

  if (!values.registrationDate) {
    errors.registrationDate = "Please select the registration date.";
  }

  return errors;
};

export const validateLoginForm = (values) => {
  const errors = {};
  if (!values.email?.trim() || !EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Please enter a valid administrator email.";
  }
  if (!values.password) {
    errors.password = "Please enter your password.";
  }
  return errors;
};
