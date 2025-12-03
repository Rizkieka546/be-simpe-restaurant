// routes/order.js
import express from "express";
import {
  createOrder,
  listOrdersForKitchen,
  listOrdersForCashier,
  updateOrderStatus,
  getOrder,
} from "../controllers/orderController.js";

import auth from "../middleware/auth.js";
import allowRoles from "../middleware/role.js";

const router = express.Router();


router.post(
  "/",
  auth,
  allowRoles("kasir", "admin"),
  createOrder
);

router.get(
  "/kitchen",
  auth,
  allowRoles("kitchen", "admin"),
  listOrdersForKitchen
);

router.get(
  "/kasir",
  auth,
  allowRoles("kasir", "admin"),
  listOrdersForCashier
);

router.get(
  "/:id",
  auth,
  allowRoles("kasir", "admin", "kitchen"),
  getOrder
);

router.patch(
  "/:id/status",
  auth,
  allowRoles("kitchen", "kasir", "admin"),
  updateOrderStatus
);

export default router;
