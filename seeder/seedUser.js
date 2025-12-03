import mongoose from "mongoose";
import dotenv from "dotenv";

import connectDB from "../config/db.js";
import User from "../models/User.js";
import Menu from "../models/Menu.js";
import Order from "../models/Order.js";

dotenv.config();

const seedData = async () => {
  try {
    // 1. Connect DB
    await connectDB(process.env.MONGODB_URI || "mongodb://localhost:27017/restaurant-db");

    // 2. Hapus data lama
    console.log("🗑️ Menghapus data lama...");
    await User.deleteMany();
    await Menu.deleteMany();
    await Order.deleteMany();

    // 3. Buat user baru (password otomatis di-hash)
    console.log("👤 Membuat users...");
    const users = [
      { username: "admin1", password: "123456", role: "admin" },
      { username: "kasir1", password: "123456", role: "kasir" },
      { username: "kitchen1", password: "123456", role: "kitchen" }
    ];

    for (const u of users) {
      const user = new User(u);
      await user.save();
    }

    // 4. Buat menu baru
    console.log("🍔 Membuat menu...");
    const menus = [
      { name: "Nasi Goreng", price: 15000, category: "food" },
      { name: "Mie Goreng", price: 12000, category: "food" },
      { name: "Es Teh Manis", price: 5000, category: "drink" },
      { name: "Es Jeruk", price: 7000, category: "drink" }
    ];

    await Menu.insertMany(menus);

    // 5. Contoh order seed (opsional)
    console.log("🧾 Membuat order contoh...");
    // ambil menu & user untuk reference
    const menuItems = await Menu.find();
    const kasir = await User.findOne({ role: "kasir" });

    const order = new Order({
      orderNumber: "INV-2025-12-001",
      orderType: "dine-in",
      tableNumber: "5",
      customerName: "Budi",
      items: [
        { menuId: menuItems[0]._id, qty: 2, note: "pedas" },
        { menuId: menuItems[2]._id, qty: 1, note: "" }
      ],
      status: "pending",
      notes: "Extra sambal"
    });

    await order.save();

    console.log("✅ Seed data berhasil dimasukkan!");
    process.exit();
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
};

seedData();
