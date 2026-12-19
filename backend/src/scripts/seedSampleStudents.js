const { env, validateEnv } = require("../config/env");
const { connectDB, disconnectDB } = require("../config/db");
const Student = require("../models/Student");
const { YOGA_COURSE_NAMES } = require("../constants/courses");

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

const sampleStudents = [
  {
    fullName: "Aravind Subramanian",
    age: 34,
    gender: "Male",
    mobileNumber: "9840123456",
    email: "aravind.s@example.com",
    address: "14 Anna Nagar East, Chennai, Tamil Nadu",
    yogaCourse: YOGA_COURSE_NAMES[0],
    registrationDate: daysAgo(4),
    status: "Active",
  },
  {
    fullName: "Meenakshi Sundaram",
    age: 48,
    gender: "Female",
    mobileNumber: "9443219876",
    email: "meenakshi.s@example.com",
    address: "22 Gandhi Road, Madurai, Tamil Nadu",
    yogaCourse: YOGA_COURSE_NAMES[1],
    registrationDate: daysAgo(9),
    status: "Active",
  },
  {
    fullName: "Karthik Narayanan",
    age: 29,
    gender: "Male",
    mobileNumber: "9789012345",
    email: "karthik.n@example.com",
    address: "8 Race Course Road, Coimbatore, Tamil Nadu",
    yogaCourse: YOGA_COURSE_NAMES[2],
    registrationDate: daysAgo(15),
    status: "Active",
  },
  {
    fullName: "Lakshmi Priya",
    age: 56,
    gender: "Female",
    mobileNumber: "9894567890",
    email: "lakshmi.priya@example.com",
    address: "41 Temple Street, Pollachi, Tamil Nadu",
    yogaCourse: YOGA_COURSE_NAMES[5],
    registrationDate: daysAgo(42),
    status: "Active",
  },
  {
    fullName: "Senthil Kumar",
    age: 41,
    gender: "Male",
    mobileNumber: "9600112233",
    email: "senthil.k@example.com",
    address: "7 Bharathi Nagar, Erode, Tamil Nadu",
    yogaCourse: YOGA_COURSE_NAMES[3],
    registrationDate: daysAgo(60),
    status: "Inactive",
  },
];

const seedSampleStudents = async () => {
  try {
    validateEnv();
    await connectDB(env.mongodbUri);

    const existingCount = await Student.countDocuments();
    if (existingCount > 0) {
      console.log(
        `[Seed] Database already contains ${existingCount} student record(s). Skipping sample insert.`
      );
      return;
    }

    await Student.insertMany(sampleStudents);
    console.log(
      `[Seed] Inserted ${sampleStudents.length} sample student records.`
    );
  } catch (error) {
    console.error("[Seed Error]", error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB().catch(() => {});
  }
};

seedSampleStudents();
