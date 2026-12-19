const mongoose = require("mongoose");

const connectDB = async (uri) => {
  mongoose.set("strictQuery", true);

  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    autoIndex: process.env.NODE_ENV !== "production",
  });

  console.log(
    `[DB] Connected to MongoDB Atlas host: ${connection.connection.host}`
  );
  return connection;
};

const disconnectDB = async () => {
  await mongoose.connection.close();
  console.log("[DB] MongoDB connection closed.");
};

module.exports = { connectDB, disconnectDB };
