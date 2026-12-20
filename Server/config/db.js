const mongoose = require('mongoose');

const connectDB = async () => {
  if (!process.env.MONGO_URL) {
    throw new Error('MONGO_URL is not set. Copy .env.example to .env and edit it.');
  }
  await mongoose.connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
};

module.exports = connectDB;
