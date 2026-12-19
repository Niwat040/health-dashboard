const express = require("express");

const { listUsers } = require("../controllers/adminUserController");

const { protect } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/rbacMiddleware");

// ผู้ดูแลระบบ: ค้นหารายชื่อผู้ใช้/แพทย์ (เฉพาะ admin)
const adminRouter = express.Router();

adminRouter.use(protect, requireRole("admin"));

adminRouter.get("/", listUsers);

module.exports = { adminRouter };
