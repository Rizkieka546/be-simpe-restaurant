import express from "express";
import { listUsers, createUser } from "../controllers/userController.js";
import auth from "../middleware/auth.js";
import allowRoles from "../middleware/role.js";

const router = express.Router();

router.get("/", auth, allowRoles("direktur"), listUsers);
router.post("/", auth, allowRoles("direktur"), createUser);

export default router;
