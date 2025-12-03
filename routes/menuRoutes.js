import express from "express";
import {
  createMenu,
  listMenu,
  updateMenu
} from "../controllers/menuController.js";

import auth from "../middleware/auth.js";
import allowRoles from "../middleware/role.js";

const router = express.Router();

router.get(
  "/",
  auth,
  listMenu
);

router.post(
  "/",
  auth,
  allowRoles("admin"),
  createMenu
);

router.patch(
  "/:id",
  auth,
  allowRoles("admin"),
  updateMenu
);

export default router;
