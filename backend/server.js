const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");

const result = dotenv.config({
  path: path.resolve(__dirname, ".env")
});

console.log("dotenv error:", result.error);
console.log(
  "dotenv parsed keys:",
  Object.keys(result.parsed || {})
);
console.log(
  "JWT_SECRET loaded:",
  !!process.env.JWT_SECRET
);

const connectDB = require("./config/db");
const healthRoutes = require("./routes/healthRoutes");
const medicationRoutes = require("./routes/medicationRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const medicalHistoryRoutes = require("./routes/medicalHistoryRoutes");
const mentalHealthRoutes = require("./routes/mentalHealthRoutes");
const authRoutes = require("./routes/authRoutes");


const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/health", healthRoutes);
app.use("/api/medications", medicationRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/medical-history", medicalHistoryRoutes);
app.use("/api/mental-health", mentalHealthRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Personal Health Dashboard API is running"
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

// สำคัญ ต้องมีบรรทัดนี้
startServer();