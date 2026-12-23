import bcrypt from "bcryptjs";
import * as User from "../models/user.model.js";
import { signToken } from "../utils/token.js";
import { HttpError } from "../utils/HttpError.js";

const SALT_ROUNDS = 10;

export async function register(req, res) {
  const { fullName, email, password } = req.valid.body;
  if (await User.findByEmail(email)) {
    throw new HttpError(409, "Email đã được đăng ký");
  }

  // Băm mật khẩu trước khi lưu vào MySQL để không lộ mật khẩu gốc
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ fullName, email, passwordHash });

  res.status(201).json({ user, token: signToken(user) });
}

export async function login(req, res) {
  const { email, password } = req.valid.body;
  const found = await User.findByEmail(email);

  // Dùng chung thông báo lỗi cho sai email hoặc sai mật khẩu để tránh lộ tài khoản tồn tại
  const ok = found && (await bcrypt.compare(password, found.passwordHash));
  if (!ok) {
    throw new HttpError(401, "Email hoặc mật khẩu không đúng");
  }

  const { passwordHash: _omit, ...user } = found;
  res.json({ user, token: signToken(user) });
}

export async function me(req, res) {
  res.json(req.user);
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.valid?.body ?? req.body ?? {};

  if (!currentPassword || !newPassword) {
    throw new HttpError(400, "Vui lòng nhập đầy đủ mật khẩu cũ và mật khẩu mới");
  }

  if (String(newPassword).length < 6) {
    throw new HttpError(400, "Mật khẩu mới phải có ít nhất 6 ký tự");
  }

  if (currentPassword === newPassword) {
    throw new HttpError(400, "Mật khẩu mới phải khác mật khẩu hiện tại");
  }

  const userId = req.user?.id ?? req.user?.userId;
  const found =
    (userId && (await User.findByIdWithPassword?.(userId))) ||
    (req.user?.email && (await User.findByEmail(req.user.email)));

  if (!found) {
    throw new HttpError(404, "Không tìm thấy người dùng");
  }

  const ok = await bcrypt.compare(currentPassword, found.passwordHash);
  if (!ok) {
    throw new HttpError(400, "Mật khẩu cũ không đúng");
  }

  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

  if (typeof User.updatePassword === "function") {
    await User.updatePassword(found.id, passwordHash);
  } else if (typeof User.updatePasswordHashById === "function") {
    await User.updatePasswordHashById(found.id, passwordHash);
  } else if (typeof User.updateById === "function") {
    await User.updateById(found.id, { passwordHash });
  } else {
    throw new HttpError(
      500,
      "Model User chưa định nghĩa hàm cập nhật mật khẩu (updatePassword)"
    );
  }

  res.json({ message: "Đổi mật khẩu thành công" });
}