const http = require("http");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");
const dotenv = require("dotenv");
const { initHeartRateSocket } = require("./socket/heartRateSocket");

dotenv.config({
  path: path.resolve(__dirname, ".env")
});

// ตรวจสอบ JWT_SECRET ก่อนเริ่ม Server
if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
  console.error(
    "FATAL ERROR: JWT_SECRET is not configured. Check backend/.env"
  );
  process.exit(1);
}

const connectDB = require("./config/db");
const healthRoutes = require("./routes/healthRoutes");
const medicationRoutes = require("./routes/medicationRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const medicalHistoryRoutes = require("./routes/medicalHistoryRoutes");
const mentalHealthRoutes = require("./routes/mentalHealthRoutes");
const authRoutes = require("./routes/authRoutes");
const {
  router: doctorApplicationRoutes,
  adminRouter: adminDoctorApplicationRoutes
} = require("./routes/doctorApplicationRoutes");
const {
  adminRouter: adminAssignmentRoutes,
  doctorRouter: doctorAssignmentRoutes
} = require("./routes/assignmentRoutes");
const {
  doctorClinicRouter,
  myRouter
} = require("./routes/clinicRoutes");
const {
  adminRouter: adminUserRoutes
} = require("./routes/adminUserRoutes");

const app = express();

app.use(helmet());

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173"
];

app.use(cors({
  origin: (origin, callback) => {
    // อนุญาตคำขอที่ไม่มี Origin เช่น การเรียก API จากเครื่องมือทดสอบ
    // หมายเหตุ: คำขอที่ไม่มี Origin ยังผ่านได้ — ยอมรับไว้ (ดู PROJECT.md §3.3)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    const corsError = new Error("Not allowed by CORS");
    corsError.status = 403;
    return callback(corsError);
  }
}));

app.use(express.json());

app.use("/api/health", healthRoutes);
app.use("/api/medications", medicationRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/medical-history", medicalHistoryRoutes);
app.use("/api/mental-health", mentalHealthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/doctor-application", doctorApplicationRoutes);
app.use("/api/admin/doctor-applications", adminDoctorApplicationRoutes);
app.use("/api/admin/assignments", adminAssignmentRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/doctor", doctorAssignmentRoutes);
app.use("/api/doctor", doctorClinicRouter);
app.use("/api/my", myRouter);

app.get("/", (req, res) => {
  res.json({
    message: "Personal Health Dashboard API is running"
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: "Not found"
  });
});

// Global error handler — log รายละเอียดฝั่งเซิร์ฟเวอร์ แต่ไม่ส่ง stack ให้ client
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.stack || err);

  if (res.headersSent) {
    return next(err);
  }

  const status = err.status || err.statusCode || 500;

  return res.status(status).json({
    message: status >= 500 ? "Internal server error" : err.message
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  const httpServer = http.createServer(app);
  initHeartRateSocket(httpServer, allowedOrigins);

  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});