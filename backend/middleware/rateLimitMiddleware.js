const rateLimit = require("express-rate-limit");

// จำกัดการพยายามล็อกอิน: นับเฉพาะคำขอที่ล้มเหลว
// 5 ครั้ง / 15 นาที ต่อ IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    message: "Too many login attempts. Please try again in 15 minutes."
  }
});

module.exports = {
  loginLimiter
};
