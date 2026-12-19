const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const { env } = require("../config/env");

const signToken = (admin) =>
  jwt.sign(
    {
      sub: admin._id.toString(),
      role: admin.role,
      email: admin.email,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

const loginAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    const admin = await Admin.findOne({ email: normalizedEmail }).select(
      "+passwordHash"
    );

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordValid = await admin.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signToken(admin);

    return res.status(200).json({
      success: true,
      message: "Signed in successfully.",
      token,
      admin: admin.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
};

const getCurrentAdmin = async (req, res) => {
  return res.status(200).json({
    success: true,
    admin: req.admin.toSafeObject(),
  });
};

module.exports = { loginAdmin, getCurrentAdmin };
