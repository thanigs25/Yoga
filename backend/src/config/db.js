const mongoose = require("mongoose");

// Cache the connection across invocations of a warm serverless function, and
// share one in-flight connection attempt between concurrent requests.
let connectionPromise = null;

const connectDB = async (uri) => {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (!connectionPromise) {
    mongoose.set("strictQuery", true);
    connectionPromise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 10000,
        autoIndex: process.env.NODE_ENV !== "production",
      })
      .then((connection) => {
        console.log(
          `[DB] Connected to MongoDB Atlas host: ${connection.connection.host}`
        );
        return connection;
      })
      .catch((error) => {
        connectionPromise = null; // allow a retry on the next request
        throw error;
      });
  }

  return connectionPromise;
};

const disconnectDB = async () => {
  connectionPromise = null;
  await mongoose.connection.close();
  console.log("[DB] MongoDB connection closed.");
};

module.exports = { connectDB, disconnectDB };
