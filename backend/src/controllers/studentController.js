const Student = require("../models/Student");
const { YOGA_COURSES } = require("../constants/courses");
const { getPhotoContentType } = require("../middleware/photoUpload");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const studentExportFields = [
  ["Student ID", "_id"],
  ["Full Name", "fullName"],
  ["Age", "age"],
  ["Gender", "gender"],
  ["Mobile Number", "mobileNumber"],
  ["Aadhaar Number", "aadhaarNumber"],
  ["Email", "email"],
  ["Address", "address"],
  ["Photo Content Type", "photoContentType"],
  ["Yoga Course", "yogaCourse"],
  ["Registration Date", "registrationDate"],
  ["Status", "status"],
  ["Fees Paid", "feesPaid"],
  ["Created At", "createdAt"],
  ["Updated At", "updatedAt"],
];

const escapeCsvCell = (value) => {
  let cell = value instanceof Date ? value.toISOString() : String(value ?? "");
  if (/^[\u0000-\u0020]*[=+\-@]/.test(cell)) {
    cell = `'${cell}`;
  }
  return `"${cell.replace(/"/g, '""')}"`;
};

const exportStudents = async (req, res, next) => {
  try {
    const students = await Student.find()
      .sort({ registrationDate: -1, createdAt: -1 })
      .lean();
    const rows = [
      studentExportFields.map(([label]) => escapeCsvCell(label)).join(","),
      ...students.map((student) =>
        studentExportFields
          .map(([, field]) => escapeCsvCell(student[field]))
          .join(",")
      ),
    ];
    const filename = `students-${new Date().toISOString().slice(0, 10)}.csv`;

    return res
      .status(200)
      .set({
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
      })
      .send(`\uFEFF${rows.join("\r\n")}`);
  } catch (error) {
    return next(error);
  }
};

const createStudent = async (req, res, next) => {
  try {
    const {
      fullName,
      age,
      gender,
      mobileNumber,
      aadhaarNumber,
      email,
      address,
      yogaCourse,
      registrationDate,
    } = req.body;

    // Public registrations always start as Active
    const student = await Student.create({
      fullName,
      age,
      gender,
      mobileNumber,
      aadhaarNumber: aadhaarNumber || undefined,
      email,
      address,
      yogaCourse,
      registrationDate,
      status: "Active",
      feesPaid: false,
    });

    return res.status(201).json({
      success: true,
      message:
        "Registration completed successfully. Welcome to Vethathiri Yoga Centre!",
      data: {
        _id: student._id,
        fullName: student.fullName,
        yogaCourse: student.yogaCourse,
        registrationDate: student.registrationDate,
        status: student.status,
        feesPaid: student.feesPaid,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const getAllStudents = async (req, res, next) => {
  try {
    const { search = "", status = "", course = "" } = req.query;
    const page = Math.max(1, Number.parseInt(req.query.page || "1", 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit || "20", 10) || 20)
    );
    const skip = (page - 1) * limit;

    const filter = {};

    if (search.trim()) {
      const pattern = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ fullName: pattern }, { mobileNumber: pattern }];
    }

    if (status === "Active" || status === "Inactive") {
      filter.status = status;
    }

    if (course.trim()) {
      filter.yogaCourse = course.trim();
    }

    const [students, total] = await Promise.all([
      Student.find(filter)
        .sort({ registrationDate: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Student.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: students,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    return next(error);
  }
};

const getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id).lean();
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    return next(error);
  }
};

const getStudentPhoto = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id)
      .select("+photoData")
      .lean();

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student record not found.",
      });
    }

    if (!student.photoData || !student.photoContentType) {
      return res.status(404).json({
        success: false,
        message: "Student photo not found.",
      });
    }

    return res
      .status(200)
      .set({
        "Content-Type": student.photoContentType,
        "Content-Length": student.photoData.length,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      })
      .send(student.photoData);
  } catch (error) {
    return next(error);
  }
};

const updateStudent = async (req, res, next) => {
  try {
    const allowedFields = [
      "fullName",
      "age",
      "gender",
      "mobileNumber",
      "aadhaarNumber",
      "email",
      "address",
      "yogaCourse",
      "registrationDate",
      "status",
      "feesPaid",
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (field === "aadhaarNumber" && req.body[field] === "") {
        updates[field] = null;
      } else if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (req.file) {
      updates.photoData = req.file.buffer;
      updates.photoContentType = getPhotoContentType(req.file);
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        returnDocument: "after",
        runValidators: true,
      }
    )
      .select("-photoData")
      .lean();

    if (!updatedStudent) {
      return res.status(404).json({
        success: false,
        message: "Student record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student details updated successfully.",
      data: updatedStudent,
    });
  } catch (error) {
    return next(error);
  }
};

const deleteStudent = async (req, res, next) => {
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id).lean();
    if (!deletedStudent) {
      return res.status(404).json({
        success: false,
        message: "Student record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student record deleted successfully.",
      data: { _id: deletedStudent._id, fullName: deletedStudent.fullName },
    });
  } catch (error) {
    return next(error);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalStudents,
      activeStudents,
      newRegistrations,
      courseBreakdown,
      recentStudents,
    ] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ status: "Active" }),
      Student.countDocuments({ registrationDate: { $gte: thirtyDaysAgo } }),
      Student.aggregate([
        { $group: { _id: "$yogaCourse", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Student.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("fullName mobileNumber yogaCourse registrationDate status")
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalStudents,
        activeStudents,
        newRegistrations,
        availableCourses: YOGA_COURSES.length,
        courseBreakdown: courseBreakdown.map((item) => ({
          course: item._id,
          count: item.count,
        })),
        recentStudents,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createStudent,
  exportStudents,
  getAllStudents,
  getStudentById,
  getStudentPhoto,
  updateStudent,
  deleteStudent,
  getDashboardStats,
};
