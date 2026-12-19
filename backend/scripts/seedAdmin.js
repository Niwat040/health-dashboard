// Seed Script: สร้างบัญชี Admin สำหรับฐานข้อมูลทดสอบเท่านั้น
//
// วิธีใช้ (ต้องมี Environment Variables ครบ มิฉะนั้นสคริปต์จะหยุดก่อนเชื่อมต่อฐานข้อมูล)
//   ADMIN_EMAIL=... ADMIN_PASSWORD=... ADMIN_NAME=... npm run seed:admin
//
// ความปลอดภัย:
// - ใช้ได้เฉพาะฐานข้อมูลชื่อ phd_seed_admin_test (กันการเผลอรันกับฐานข้อมูลจริง)
// - ไม่มี Default Password และไม่พิมพ์ Password ลง Log
// - ไม่แก้ไขหรือลบบัญชีเดิม: ถ้า email ซ้ำและเป็น admin จะข้าม, ถ้าไม่ใช่ admin จะหยุด

const path = require("path");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

dotenv.config({
  path: path.resolve(__dirname, "../.env")
});

// DNS เดียวกับ backend/config/db.js เพื่อให้ต่อ MongoDB Atlas ได้เหมือนกัน
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const User = require("../models/User");

const REQUIRED_DB_NAME = "phd_seed_admin_test";
const BCRYPT_COST = 10; // ให้ตรงกับ authController.register

const fail = (message) => {
  console.error(`SEED FAILED: ${message}`);
  process.exitCode = 1;
};

const getDbNameFromUri = (uri) => {
  try {
    const parsed = new URL(uri);
    return decodeURIComponent(parsed.pathname.replace(/^\//, "").trim());
  } catch {
    return "";
  }
};

const readConfig = () => {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = (process.env.ADMIN_NAME || "").trim();

  const missing = [];
  if (!email) missing.push("ADMIN_EMAIL");
  if (!password) missing.push("ADMIN_PASSWORD");
  if (!name) missing.push("ADMIN_NAME");

  if (missing.length > 0) {
    return {
      error: `missing environment variable(s): ${missing.join(", ")}`
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { error: "ADMIN_EMAIL is not a valid email address" };
  }

  if (password.length < 6 || password.length > 128) {
    return {
      error: "ADMIN_PASSWORD must be between 6 and 128 characters"
    };
  }

  if (name.length > 100) {
    return { error: "ADMIN_NAME is too long (max 100 characters)" };
  }

  const mongoUri = (process.env.MONGO_URI || "").trim();

  if (!mongoUri) {
    return { error: "missing environment variable: MONGO_URI" };
  }

  const dbName = getDbNameFromUri(mongoUri);

  if (!dbName) {
    return {
      error:
        `MONGO_URI does not specify a database name; this script only runs on "${REQUIRED_DB_NAME}"`
    };
  }

  if (dbName !== REQUIRED_DB_NAME) {
    return {
      error:
        `refusing to run on database "${dbName}"; this script only runs on "${REQUIRED_DB_NAME}"`
    };
  }

  return { email, password, name, mongoUri };
};

const run = async () => {
  const config = readConfig();

  if (config.error) {
    fail(config.error);
    return;
  }

  let connection;

  try {
    connection = await mongoose.connect(config.mongoUri);
  } catch (error) {
    fail(`unable to connect to MongoDB: ${error.message}`);
    return;
  }

  // ตรวจชื่อฐานข้อมูลซ้ำหลังเชื่อมต่อ เผื่อ URI ที่ parse ไม่ตรงกับที่เชื่อมจริง
  const connectedDbName = connection.connection.name;

  if (connectedDbName !== REQUIRED_DB_NAME) {
    await mongoose.disconnect();
    fail(
      `connected database is "${connectedDbName}"; this script only runs on "${REQUIRED_DB_NAME}"`
    );
    return;
  }

  console.log(`Connected: ${connection.connection.host} / ${connectedDbName}`);

  try {
    const existing = await User.findOne({ email: config.email });

    if (existing) {
      if (existing.role === "admin") {
        console.log(
          `Admin already exists: ${existing.email} (role=${existing.role}) — no changes made`
        );
        return;
      }

      fail(
        `email ${existing.email} already belongs to a non-admin account (role=${existing.role}); role was not changed`
      );
      return;
    }

    const hashedPassword = await bcrypt.hash(config.password, BCRYPT_COST);

    const admin = await User.create({
      name: config.name,
      email: config.email,
      password: hashedPassword,
      role: "admin"
    });

    console.log(`Admin created: ${admin.email} (${admin.name}), role=${admin.role}`);
    console.log(`Password was stored as a bcrypt hash (cost ${BCRYPT_COST}) and is not logged.`);
  } catch (error) {
    if (error.code === 11000) {
      console.log(
        `Admin already exists: ${config.email} — duplicate email was created concurrently, no changes made`
      );
      return;
    }

    fail(`unable to seed admin: ${error.message}`);
  } finally {
    await mongoose.disconnect();
  }
};

run().catch(async (error) => {
  fail(error.message);
  try {
    await mongoose.disconnect();
  } catch {
    // ไม่ต้องทำอะไรเพิ่ม: การตัดการเชื่อมต่อล้มเหลวไม่กระทบผลลัพธ์
  }
});
