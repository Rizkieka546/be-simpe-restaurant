import mongoose from "mongoose";

const connectDB = async (uri) => {
  try {
    const conn = await mongoose.connect(uri, {
      dbName: process.env.DB_NAME || "restaurant-db",
    });
    console.log(`📦 MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error.message);
    setTimeout(() => connectDB(uri), 5000);
  }
};

export default connectDB;
