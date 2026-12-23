import { z } from "zod";
import pool from "../config/db.js";

const ALLOWED_STATUSES = [
  "pending",
  "confirmed",
  "shipping",
  "done",
  "cancelled",
];

const updateStatusSchema = z.object({
  status: z.enum(ALLOWED_STATUSES, {
    message:
      "Trạng thái không hợp lệ. Chỉ chấp nhận: pending, confirmed, shipping, done, cancelled",
  }),
});

// Luồng chuyển trạng thái ENUM hợp lệ
const NEXT_ALLOWED_MAP = {
  pending: ["pending", "confirmed", "shipping", "done", "cancelled"],
  confirmed: ["pending", "confirmed", "shipping", "done", "cancelled"],
  shipping: ["confirmed", "shipping", "done", "cancelled"],
  done: ["done"],
  cancelled: ["cancelled"],
};

// GET /api/orders/my (người dùng đã đăng nhập)
export async function getMyOrders(req, res) {
  try {
    const userId = Number(req.user?.id ?? req.user?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({ message: "Chưa xác thực người dùng" });
    }

    const statusFilter =
      typeof req.query.status === "string" ? req.query.status.trim() : "";

    let sql = `
      SELECT *
      FROM orders
      WHERE user_id = ?
    `;
    const params = [userId];

    if (statusFilter && ALLOWED_STATUSES.includes(statusFilter)) {
      sql += " AND status = ?";
      params.push(statusFilter);
    }

    sql += " ORDER BY id DESC";

    const [rows] = await pool.query(sql, params);
    return res.json({ orders: rows });
  } catch (err) {
    console.error("getMyOrders error:", err);
    return res
      .status(500)
      .json({ message: "Lỗi máy chủ khi tải đơn hàng của bạn" });
  }
}

// GET /api/orders (chỉ admin)
export async function getAllOrdersAdmin(req, res) {
  try {
    const statusFilter =
      typeof req.query.status === "string" ? req.query.status.trim() : "";

    let sql = `
      SELECT
        o.*,
        u.email AS user_email
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
    `;
    const params = [];

    if (statusFilter && ALLOWED_STATUSES.includes(statusFilter)) {
      sql += " WHERE o.status = ?";
      params.push(statusFilter);
    }

    sql += " ORDER BY o.id DESC";

    const [rows] = await pool.query(sql, params);
    return res.json({ orders: rows });
  } catch (err) {
    console.error("getAllOrdersAdmin error:", err);
    return res
      .status(500)
      .json({ message: "Lỗi máy chủ khi tải danh sách đơn hàng" });
  }
}

// GET /api/orders/:id (admin xem mọi đơn, user chỉ xem đơn của mình)
export async function getOrderById(req, res) {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ message: "Mã đơn hàng không hợp lệ" });
    }

    const userId = Number(req.user?.id ?? req.user?.userId);
    const isAdmin = req.user?.role === "admin";

    const [orderRows] = await pool.query(
      `
      SELECT
        o.*,
        u.email AS user_email,
        u.full_name AS user_full_name
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      WHERE o.id = ?
      LIMIT 1
      `,
      [orderId]
    );

    const orderList = Array.isArray(orderRows) ? orderRows : [];
    if (orderList.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }

    const order = orderList[0];
    if (!isAdmin && Number(order.user_id) !== userId) {
      return res
        .status(403)
        .json({ message: "Bạn không có quyền xem đơn hàng này" });
    }

    // Nếu có bảng order_items trong MySQL, mở comment dưới đây để trả kèm danh sách sản phẩm:
    // const [itemRows] = await pool.query(
    //   `
    //   SELECT
    //     oi.*,
    //     p.name AS product_name,
    //     p.image_url AS product_image
    //   FROM order_items oi
    //   LEFT JOIN products p ON p.id = oi.product_id
    //   WHERE oi.order_id = ?
    //   `,
    //   [orderId]
    // );
    // const items = Array.isArray(itemRows) ? itemRows : [];

    return res.json({
      order,
      items: [],
    });
  } catch (err) {
    console.error("getOrderById error:", err);
    return res
      .status(500)
      .json({ message: "Lỗi máy chủ khi tải chi tiết đơn hàng" });
  }
}

// PATCH /api/orders/:id/status (chỉ admin)
export async function updateOrderStatusAdmin(req, res) {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ message: "Mã đơn hàng không hợp lệ" });
    }

    const parsed = updateStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message:
          parsed.error.issues[0]?.message || "Dữ liệu trạng thái không hợp lệ",
        errors: parsed.error.issues,
      });
    }

    const nextStatus = parsed.data.status;

    const [existingRows] = await pool.query(
      "SELECT id, status FROM orders WHERE id = ? LIMIT 1",
      [orderId]
    );
    const list = Array.isArray(existingRows) ? existingRows : [];
    if (list.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }

    const currentStatus = list[0].status;
    const allowedNext = NEXT_ALLOWED_MAP[currentStatus] || ALLOWED_STATUSES;
    if (!allowedNext.includes(nextStatus)) {
      return res.status(400).json({
        message: `Không thể chuyển trạng thái từ "${currentStatus}" sang "${nextStatus}"`,
      });
    }

    await pool.query("UPDATE orders SET status = ? WHERE id = ?", [
      nextStatus,
      orderId,
    ]);

    const [updatedRows] = await pool.query(
      "SELECT * FROM orders WHERE id = ? LIMIT 1",
      [orderId]
    );

    const updatedOrder = Array.isArray(updatedRows) ? updatedRows[0] : null;
    return res.json({
      message: "Cập nhật trạng thái đơn hàng thành công",
      order: updatedOrder,
    });
  } catch (err) {
    console.error("updateOrderStatusAdmin error:", err);
    return res
      .status(500)
      .json({ message: "Lỗi máy chủ khi cập nhật trạng thái đơn" });
  }
}