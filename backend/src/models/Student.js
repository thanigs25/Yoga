const mongoose = require("mongoose");
const { YOGA_COURSE_NAMES } = require("../constants/courses");

const studentSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters"],
      maxlength: [100, "Full name cannot exceed 100 characters"],
    },
    age: {
      type: Number,
      required: [true, "Age is required"],
      min: [5, "Age must be at least 5"],
      max: [120, "Age cannot exceed 120"],
    },
    gender: {
      type: String,
      required: [true, "Gender is required"],
      enum: {
        values: ["Male", "Female", "Other"],
        message: "Gender must be Male, Female, or Other",
      },
    },
    mobileNumber: {
      type: String,
      required: [true, "Mobile number is required"],
      trim: true,
      match: [/^[6-9]\d{9}$|^\+?[0-9\s-]{10,15}$/, "Please enter a valid mobile number"],
    },
    aadhaarNumber: {
      type: String,
      trim: true,
      match: [/^\d{12}$/, "Aadhaar number must be exactly 12 digits"],
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
    },
    address: {
      type: String,
      required: [true, "Residential address is required"],
      trim: true,
      minlength: [5, "Address must be at least 5 characters"],
      maxlength: [300, "Address cannot exceed 300 characters"],
    },
    photoData: {
      type: Buffer,
      select: false,
    },
    photoContentType: {
      type: String,
      enum: [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "image/bmp",
        "image/tiff",
        "image/avif",
        "image/heic",
        "image/heif",
      ],
    },
    yogaCourse: {
      type: String,
      required: [true, "Yoga course is required"],
      enum: {
        values: YOGA_COURSE_NAMES,
        message: "Please select a valid yoga course",
      },
    },
    registrationDate: {
      type: Date,
      required: [true, "Registration date is required"],
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
    feesPaid: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Indexes for fast admin search and dashboard aggregations
studentSchema.index({ fullName: 1 });
studentSchema.index({ mobileNumber: 1 });
studentSchema.index({ registrationDate: -1 });
studentSchema.index({ status: 1 });

const Student = mongoose.model("Student", studentSchema);

module.exports = Student;
