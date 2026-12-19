const express = require("express");
const { YOGA_COURSES } = require("../constants/courses");

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    data: YOGA_COURSES,
  });
});

module.exports = router;
