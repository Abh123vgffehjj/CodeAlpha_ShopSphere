const mongoose = require('mongoose');

/**
 * Connects to MongoDB using the connection string in process.env.MONGODB_URI.
 * Logs a clear, beginner-friendly error and exits if the connection fails,
 * since the app cannot function without a database.
 */
async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error('MongoDB connection failed.');
    console.error(err.message);
    console.error(
      'Check that MONGODB_URI in your .env file is correct and that your ' +
        'IP address is whitelisted in MongoDB Atlas (see README.md).'
    );
    process.exit(1);
  }
}

module.exports = connectDB;
