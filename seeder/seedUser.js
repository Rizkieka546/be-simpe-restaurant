import mongoose from "mongoose";
import dotenv from "dotenv";

import connectDB from "../config/db.js";
import User from "../models/User.js";
import Menu from "../models/Menu.js";

dotenv.config();

const seedData = async () => {
  try {
    // 1. Connect DB
    await connectDB(process.env.MONGODB_URI || "mongodb://localhost:27017/restaurant-db");

    // 2. Hapus data lama
    console.log("🗑️ Menghapus data lama...");
    await User.deleteMany();
    await Menu.deleteMany();

    process.exit();
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
};

seedData();
