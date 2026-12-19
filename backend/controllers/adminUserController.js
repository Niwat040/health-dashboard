const User = require("../models/User");

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

// role ที่อนุญาตให้ค้นหาได้ (admin ไม่ต้องค้นหาผ่าน endpoint นี้)
const ALLOWED_ROLES = ["user", "doctor"];

const parseLimit = (value) => {
  let limit = Number(value || DEFAULT_LIMIT);

  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    limit = DEFAULT_LIMIT;
  }

  return limit;
};

// GET: ผู้ดูแลระบบค้นหารายชื่อผู้ใช้/แพทย์ เพื่อใช้เลือกในหน้ามอบหมายงาน
// ส่งกลับเฉพาะ _id, name, email, role — ไม่มี password หรือข้อมูลสุขภาพ
const listUsers = async (req, res) => {
  try {
    const role = typeof req.query.role === "string"
      ? req.query.role.trim()
      : "";

    if (!role) {
      return res.status(400).json({
        message: "role query is required (allowed: user, doctor)"
      });
    }

    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        message: "Invalid role filter (allowed: user, doctor)"
      });
    }

    const users = await User.find({ role })
      .select("name email role")
      .sort({ name: 1, _id: 1 })
      .limit(parseLimit(req.query.limit))
      .lean();

    return res.status(200).json({
      count: users.length,
      users
    });
  } catch (error) {
    console.error("List admin users failed:", error.message);
    console.error("List admin users stack:", error.stack);
    return res.status(500).json({
      message: "Unable to list users"
    });
  }
};

module.exports = { listUsers };
