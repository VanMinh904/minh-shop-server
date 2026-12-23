import { Router } from "express";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";
import {
  getAllOrdersAdmin,
  getMyOrders,
  getOrderById,
  updateOrderStatusAdmin,
} from "../controllers/order.controller.js";

const router = Router();

router.get("/my", requireAuth, getMyOrders);
router.get("/", requireAuth, requireAdmin, getAllOrdersAdmin);
router.get("/:id", requireAuth, getOrderById); // hoặc requireAuth, requireAdmin, getOrderById
router.patch("/:id/status", requireAuth, requireAdmin, updateOrderStatusAdmin);

export default router;