import express from "express";
import {
  createOrder,
  listOrdersForKitchen,
  listOrdersForCashier,
  getOrder,
  editOrder,
  cancelOrder,
  payOrder
} from "../controllers/orderController.js";

import auth from "../middleware/auth.js";
import allowRoles from "../middleware/role.js";

const router = express.Router();

router.post("/", auth, allowRoles("kasir"), createOrder);
router.get("/kitchen", auth, allowRoles("kitchen"), listOrdersForKitchen);
router.get("/kasir", auth, allowRoles("kasir"), listOrdersForCashier);
router.get("/:id", auth, allowRoles("kasir", "kitchen", "direktur"), getOrder);
router.patch("/:id/edit", auth, allowRoles("kasir"), editOrder);
router.patch("/:id/cancel", auth, allowRoles("kasir"), cancelOrder);
router.patch("/:id/pay", auth, allowRoles("kasir"), payOrder);

export default router;
