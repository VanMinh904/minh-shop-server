import * as User from "../models/user.model.js";
import { HttpError } from "../utils/HttpError.js";

export async function listUsers(req, res) {
  const users = await User.findAll();
  res.json({ users });
}

export async function updateUserRole(req, res) {
  const targetId = Number(req.params.id);
  if (!Number.isInteger(targetId) || targetId <= 0) {
    throw new HttpError(400, "ID tài khoản không hợp lệ");
  }

  const currentUserId = Number(req.user?.id ?? req.user?.userId);
  if (currentUserId && currentUserId === targetId) {
    throw new HttpError(
      400,
      "Không thể tự thay đổi quyền của tài khoản đang đăng nhập"
    );
  }

  const { role } = req.body ?? {};
  if (role !== "admin" && role !== "customer") {
    throw new HttpError(400, "Quyền không hợp lệ (chỉ hỗ trợ admin hoặc customer)");
  }

  const existing = await User.findById(targetId);
  if (!existing) {
    throw new HttpError(404, "Không tìm thấy tài khoản");
  }

  const updated = await User.updateRoleById(targetId, role);
  res.json({ message: "Cập nhật quyền thành công", user: updated });
}