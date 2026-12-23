import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import * as userController from "../controllers/user.controller.js";

const router = Router();

function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Chỉ quản trị viên mới có quyền truy cập" });
  }
  return next();
}

router.get("/", requireAuth, requireAdmin, userController.listUsers);
router.patch("/:id", requireAuth, requireAdmin, userController.updateUserRole);

export default router;