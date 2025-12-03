import dotenv from "dotenv";
import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";

import connectDB from "./config/db.js";
import initSocket from "./socket.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import menuRoutes from "./routes/menuRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import { setIO } from "./socketInstance.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Connect MongoDB
connectDB(process.env.MONGODB_URI);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);

// Health check
app.get("/api/health", (req,res)=>res.json({ok:true}));

// Socket
const server = http.createServer(app);
const io = new Server(server, {cors:{origin:"*"}});
setIO(io);
initSocket(io);

// Start server
server.listen(PORT, ()=>console.log(`Server running on port ${PORT}`));
