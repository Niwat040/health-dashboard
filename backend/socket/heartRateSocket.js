const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const DoctorPatientAssignment = require("../models/DoctorPatientAssignment");

// พักค่าชีพจรล่าสุดในหน่วยความจำ (In-memory buffer — ไม่เขียนลง MongoDB ทุกวินาที)
const latestHeartRateByUser = new Map();

function initHeartRateSocket(httpServer, allowedOrigins) {
  const io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
      },
      methods: ["GET", "POST"]
    }
  });

  // ตรวจสอบ JWT ทุกการเชื่อมต่อ Socket.IO (ใช้มาตรฐานเดียวกับ REST API)
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error("Not authorized, no token"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("_id name role doctorStatus");
      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user;
      return next();
    } catch {
      return next(new Error("Not authorized, token failed"));
    }
  });

  io.on("connection", (socket) => {
    const userId = String(socket.user._id);
    const role = socket.user.role;

    if (role === "user") {
      socket.join(`user:${userId}`);
      const cached = latestHeartRateByUser.get(userId);
      if (cached) {
        socket.emit("heart-rate:live", cached);
      }
    } else if (role === "doctor" && socket.user.doctorStatus === "approved") {
      socket.join(`doctor:${userId}`);
    }

    // รับค่าชีพจรเรียลไทม์จาก Mobile App (เฉพาะเจ้าของบัญชี role="user")
    socket.on("heart-rate:update", async (payload) => {
      if (role !== "user") return;

      const bpm = Number(payload?.bpm);
      if (!Number.isFinite(bpm) || bpm < 30 || bpm > 240) return;

      const reading = {
        patientId: userId,
        bpm: Math.round(bpm),
        source: String(payload?.source || "smartwatch").slice(0, 40),
        timestamp: payload?.timestamp || new Date().toISOString()
      };

      latestHeartRateByUser.set(userId, reading);

      // 1. ส่งให้ Web Dashboard ของผู้ป่วยเอง
      io.to(`user:${userId}`).emit("heart-rate:live", reading);

      // 2. ส่งให้แพทย์ที่ได้รับมอบหมาย (active assignment) เท่านั้น
      try {
        const assignment = await DoctorPatientAssignment.findOne({
          patient: socket.user._id,
          status: "active"
        }).select("doctor");

        if (assignment?.doctor) {
          io.to(`doctor:${String(assignment.doctor)}`).emit(
            "heart-rate:live",
            reading
          );
        }
      } catch (err) {
        console.error("Socket assignment lookup error:", err.message);
      }
    });
  });

  return io;
}

module.exports = { initHeartRateSocket };
