const mongoose = require("mongoose");
const env = require("./env");

/**
 * Establishes a MongoDB connection using Mongoose.
 * Throws on failure so the server does not start without a database connection.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(
      `MongoDB connected: ${conn.connection.host}/${conn.connection.name}`
    );
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;
