# PROJECT.md — Personal Health Dashboard

> **เอกสารหลักของโปรเจกต์ (ไฟล์เดียว)** — อ่านก่อนเริ่มงานทุก Session และอัปเดตทุกครั้งที่จบงาน
> **อัปเดตล่าสุด:** 2026-12-26 (SEAST) — User U1/U2, Bento UI, Dark Mode, Doctor Register Flow, Admin UI, Mobile App (`mobile/`) & Real-time Heart Rate Socket.IO · **Branch:** `feat/rbac-doctor-dashboard` (branched from `portfolio` `d27a4fd`)
> **แทนที่:** `PROJECT_CONTEXT.md`, `PROJECT_PROGRESS.md`, `CHANGELOG.md` — **ลบเอกสารเดิมทั้ง 3 ไฟล์แล้ว 2026-12-07** หลังตรวจว่า `.bak` มีอยู่และเปิดอ่านได้ (ดู §3.5, §5.4)
> **ที่มาของข้อมูล:** ตรวจสอบโค้ดจริงใน repository และผลทดสอบที่รันจริงในแต่ละ Session — ไม่มีข้อมูลลับในไฟล์นี้
> **หลักการบันทึก (กันข้อมูลซ้ำซ้อน):** §4 = สถานะปัจจุบัน · §5 = อะไรเปลี่ยน/ทำไม/ไฟล์ไหน · §7 = ตัวเลขและหลักฐานการทดสอบ (อ้างด้วยรหัส `V1`–`V18`) — ผลทดสอบไม่ถูกเขียนซ้ำในที่อื่นนอกจาก §7

**สัญลักษณ์สถานะ:** ✅ Completed (ทำเสร็จและตรวจสอบแล้ว) · 🟡 In Progress · ⬜ Pending (ยังไม่เริ่ม) · ⛔ Blocked (ติดขัด)

| § | หัวข้อ |
|---|---|
| 1 | Project Overview |
| 2 | Tech Stack & Architecture |
| 3 | Project Context (ข้อตกลงและแนวทางพัฒนา) |
| 4 | Current Progress |
| 5 | Changelog |
| 6 | Pending Tasks |
| 7 | Verification Log |

---

## 1. Project Overview

### 1.1 ข้อมูลโปรเจกต์

| รายการ | รายละเอียด |
|---|---|
| ชื่อโปรเจกต์ | Health Dashboard (Personal Health Dashboard) |
| ชื่อใน `package.json` | `vite-health-dashboard` (frontend) / `backend` (API) |
| วัตถุประสงค์ | ระบบติดตามสุขภาพกายและสุขภาพจิตผ่านเว็บแอปพลิเคชัน โดยประยุกต์แนวคิด **ปิงปองจราจรชีวิต 7 สี** (กองสุขศึกษา กรมสนับสนุนบริการสุขภาพ) |
| ลักษณะงาน | โปรเจกต์ capstone ระดับปริญญาตรี (Computer Science) |
| เจ้าของ | Niwat — Suan Sunandha Rajabhat University |
| ภาษา UI | ไทยเป็นหลัก มีระบบสลับภาษา (`LanguageContext` + `src/locales/{th,en}.js`) |
| จำนวน commit ในสาขา | 3 (`c8e12b4` Initial commit, `927cdcf` Clean portfolio code comments, `d27a4fd` Add portfolio README) |
| วันที่ฐานโค้ด | 2026-09-17 — ไม่มี tag/release และไม่มีการทดสอบอัตโนมัติในฐานโค้ดนี้ |

### 1.2 ขอบเขตและความสามารถของระบบ

- ติดตามสุขภาพกาย: น้ำหนัก, BMI, ความดันโลหิต, น้ำตาลในเลือด, อัตราการเต้นหัวใจ
- ติดตามสุขภาพจิต: PHQ-9 (0–27), ST-5 (0–15), Mood Log และแนวโน้มย้อนหลัง
- วิเคราะห์แนวโน้ม/สรุปผลด้วยกฎที่มีอยู่ (`pingpongRule`, `overallHealthRule`, `mentalHealthRule`)
- จัดการยา นัดหมาย ประวัติการแพทย์ และผู้ช่วย AI (ฟีเจอร์ทดลอง)
- ผู้ใช้แต่ละคนเห็นเฉพาะข้อมูลของตนเอง (controller กรองด้วย `req.user._id`)
- ระบบบัญชี: สมัคร/เข้าสู่ระบบด้วย JWT, ธีม dark/light, สลับภาษาไทย/อังกฤษ

### 1.3 เป้าหมายที่กำลังพัฒนาเพิ่ม — RBAC 3 บทบาท

ยกระบบจาก "ผู้ใช้ทั่วไปคนเดียวต่อข้อมูล" เป็นระบบที่มีบทบาท `patient / doctor / admin` พร้อม workflow อนุมัติแพทย์ การมอบหมายแพทย์–ผู้ป่วย และฟีเจอร์ฝั่งแพทย์

| บทบาทในระบบ | ความหมาย |
|---|---|
| `user` (= Patient) | เจ้าของข้อมูลสุขภาพ เข้าถึง Dashboard และ API สุขภาพของตนเอง |
| `doctor` | แพทย์ที่ผ่านการอนุมัติ (`doctorStatus="approved"`) — ใช้ API ผู้ป่วยไม่ได้ ต้องใช้ฟีเจอร์แพทย์ (Phase 5) |
| `admin` | ผู้ดูแลระบบ — อนุมัติใบสมัครแพทย์, มอบหมายแพทย์–ผู้ป่วย (Phase 5) |

สถานะ: **Phase 3 (backend RBAC) และ Phase 4 (frontend role gating) เสร็จแล้ว**, **Phase 5.1 (workflow สมัคร/อนุมัติแพทย์) เสร็จทั้ง backend + UI (E2E 37/37)**, **Phase 5.2 (assignment) และ 5.3 (Assessment/Recommendation/FollowUp) เสร็จฝั่ง backend (E2E 32/32)**, **Phase 5.4 เสร็จครบ S3–S11** (Seed Admin, Admin Users API, Doctor UI, Admin UI, Routing/Sidebar, ทดสอบ 3 roles บนเบราว์เซอร์จริง, security review, README) — เหลือ Phase 6 (ดู §4, §5.1b, §5.1c, §6)

---

## 2. Tech Stack & Architecture

### 2.1 Frontend (`/package.json` — ตรวจจากไฟล์จริง)

| หมวด | รายการ |
|---|---|
| UI Framework | React `^19.2.8` + React DOM |
| Build tool | Vite `^8.2.0`, `@vitejs/plugin-react` `^6.0.4` |
| Styling | Tailwind CSS `^4.3.3` ผ่าน `@tailwindcss/vite`, `autoprefixer`, `postcss` |
| Routing | `react-router-dom` `^7.18.2` |
| State | React Context API — **8 provider**: `Auth`/`Theme`/`Language` (global) + ข้อมูลสุขภาพ 5 ตัว (`Health`/`Medical`/`Medication`/`Appointment`/`MentalHealth`) ที่ถูกย้ายไปเฉพาะ subtree ของผู้ป่วย; ดู §2.4/§4.2.6 |
| HTTP | `axios` `^1.19.0` |
| Charts | `recharts` `^3.10.1` |
| Icons | `lucide-react` `^1.28.0` |
| Lint | ESLint `^10.8.0` + `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` |
| Scripts | `dev` (vite), `build` (vite build), `lint` (eslint .), `preview` — **ไม่มี test script** |
| Dev server | `vite.config.js` ล็อก `server: { port: 5173, strictPort: true }` (2026-12-06) |

### 2.2 Backend (`/backend/package.json` — ตรวจจากไฟล์จริง)

| หมวด | รายการ |
|---|---|
| Runtime | Node.js — บันทึกว่าทดสอบบน v25.8.1 ณ 2026-12-01; เครื่องที่ตรวจซ้ำ 2026-12-07 ใช้ v24.23.0 (ตัวเลขเดิมเป็น snapshot), module system = CommonJS |
| Web | `express` `^5.2.1` |
| DB/ODM | `mongoose` `^9.9.2` |
| Auth | `jsonwebtoken` `^9.0.3`, `bcryptjs` `^3.0.3` |
| Security (เพิ่ม 2026-12-01) | `helmet` `8.3.0`, `express-rate-limit` `8.7.5` |
| อื่น ๆ | `cors` `^2.8.6`, `dotenv` `^17.4.2` |
| Dev | `nodemon` `^3.1.14` |
| Scripts | `start` (node server.js), `dev` (nodemon server.js) — **ไม่มี test script / ไม่มี supertest** |

### 2.3 สถาปัตยกรรมและสภาพแวดล้อมรัน

```text
React + Vite (http://localhost:5173, strictPort)
        │  REST / axios (JWT Bearer จาก localStorage)
        ▼
Node.js + Express (http://localhost:5000)  ── helmet, CORS 2 origin, rate limit login, 404 + error handler
        │  Mongoose
        ▼
MongoDB Atlas (database: personal_health_dashboard)
```

| รายการ | ค่า |
|---|---|
| Backend port | `5000` |
| Frontend port | `5173` (ล็อกด้วย `strictPort` — กัน Vite หนีไปพอร์ตอื่นจน CORS บล็อก) |
| CORS ที่อนุญาต | `http://localhost:5173`, `http://127.0.0.1:5173` (ใน `backend/server.js`) — origin อื่นได้ `403` |
| API base ฝั่ง frontend | ฮาร์ดโค้ด `http://localhost:5000` ใน context/service หลายไฟล์ (ไม่มี env) — ปัญหา #5 |

### 2.4 โครงสร้างโปรเจกต์ (ตามไฟล์จริง รวมงานถึง 2026-12-07)

```text
vite-health-dashboard/
├── index.html
├── vite.config.js                  # + server.port 5173 / strictPort
├── eslint.config.js
├── package.json
├── README.md                       # tree + Roles & Permissions (อัปเดต 2026-12-10)
├── PROJECT.md                      ← เอกสารหลัก (ไฟล์นี้)
│
├── src/
│   ├── App.jsx                     # Language/Theme/Auth + BrowserRouter + ErrorBoundary + AppRoutes
│   ├── main.jsx
│   ├── components/                 # Navbar, Sidebar, ChatMessage, การ์ดสุขภาพ, กราฟ
│   │   ├── ErrorBoundary.jsx       # กันหน้าจอขาว (2026-12-06)
│   │   └── ui/                     # Badge, Button, Card, ConfirmModal, EmptyState, Input,
│   │                               # Loading, SectionTitle, StatCard, index.js (10 ไฟล์)
│   ├── context/                    # Auth, Theme, Language
│   │   └── PatientDataProviders.jsx# รวม provider ข้อมูลสุขภาพ (5 ตัว) เฉพาะ subtree ผู้ป่วย
│   ├── layouts/DashboardLayout.jsx # โครงหน้า + Sidebar/Navbar
│   ├── locales/                    # th.js, en.js
│   ├── pages/                      # Dashboard, HealthRecords, MentalHealth, Analytics,
│   │                               # MedicalHistory, Medications, Appointments,
│   │                               # AIAssistant, Profile, Settings, Login, Register,
│   │                               # RoleHome (หน้าแรกตาม role), Forbidden (403),
│   │                               # DoctorApplication (สมัครแพทย์)
│   │   └── admin/DoctorApplications.jsx  # อนุมัติใบสมัครแพทย์
│   ├── routes/                     # AppRoutes.jsx (role-based), ProtectedRoute.jsx
│   ├── services/                   # health, medication, appointment, medicalHistory,
│   │                               # mentalHealth, ai, doctorService
│   └── utils/                      # pingpongRule, overallHealthRule, mentalHealthRule,
│                                   # moodLabel, mockData*
│
└── backend/
    ├── server.js                   # entry point + mount 12 จุด (11 path; /api/doctor มี 2 router)
    ├── config/db.js                # mongoose.connect + DNS override + process.exit(1)
    ├── controllers/                # auth, health, medication, appointment,
    │                               # medicalHistory, mentalHealth, doctorApplication,
    │                               # assignment (admin), doctor, assessment,
    │                               # recommendation, followUp
    ├── middleware/
    │   ├── authMiddleware.js       # protect (JWT)
    │   ├── rbacMiddleware.js       # requireRole, requireApprovedDoctor
    │   ├── assignmentMiddleware.js # requireAssignedPatient (ใช้กับ route แพทย์ Phase 5.3)
    │   └── rateLimitMiddleware.js  # loginLimiter
    ├── models/                     # User, HealthRecord, Medication, Appointment,
    │                               # MedicalHistory, MentalHealth, DoctorPatientAssignment,
    │                               # Assessment, Recommendation, FollowUp
    ├── routes/                     # auth, health, medication, appointment,
    │                               # medicalHistory, mentalHealth, doctorApplication,
    │                               # assignment (admin + doctor), clinic (doctor + my)
    ├── services/                   # (ว่าง)
    ├── uploads/                    # (ว่าง)
    └── .env                        # PORT / MONGO_URI / JWT_SECRET (ห้าม commit)
```

> Phase 5.2–5.3 backend สร้างครบแล้ว (2026-12-10/11) — `requireAssignedPatient` ถูกผูกกับ route แพทย์ทั้ง 12 เส้น · Phase 5.4 (2026-12-11) เพิ่ม UI: `src/pages/doctor/`, `src/pages/admin/Assignments`, `src/services/adminService.js` (§5.1b, `V19`)

### 2.5 Database และ Collections

- **DB:** MongoDB Atlas, database name `personal_health_dashboard` (ยืนยันจาก log `Database Name:` ตอนเชื่อมต่อสำเร็จ)
- ทุก model ใช้ชื่อ collection แบบ default ของ Mongoose (พหูพจน์) และ `timestamps: true` ยกเว้นที่ระบุ

| Model | Collection | ฟิลด์สำคัญ |
|---|---|---|
| `User` | `users` | `name`, `email` (unique, lowercase, trim), `password` (hashed, minlength 6), `role` (enum `user`/`doctor`/`admin`, default `user`), timestamps |
| `HealthRecord` | `healthrecords` | `user` (ref User), `date`, `weight`, `bmi`, `bloodPressure`, `systolicBP`, `diastolicBP`, `bloodSugar`, `bloodSugarType` (enum `FBS`/`RBS`/`PPBS`/`HbA1c`), `heartRate` |
| `MentalHealth` | `mentalhealths` | `user` (ref User, index), `date` (String), `phq9` (0–27), `st5` (0–15), `mood` |
| `Medication` | `medications` | `user` (ref User), `name`, `dose`, `time`, `status` |
| `Appointment` | `appointments` | `user` (ref User), `doctor`, `date`, `time`, `place`, `status` (enum `Upcoming`/`Completed`/`Cancelled`) |
| `MedicalHistory` | `medicalhistories` | `user` (ref User), `date`, `disease`, `doctor`, `note` |
| `DoctorPatientAssignment` | `doctorpatientassignments` | `doctor`/`patient`/`assignedBy` (ref User), `status` (enum `active`/`ended`, default `active`), `assignedAt`, `endedAt`, `note` (≤500), timestamps; index `{patient:1,status:1}`, `{doctor:1,status:1}`, partial unique `{patient:1}` เมื่อ `status:"active"` |
| `Assessment` | `assessments` | `patient`/`doctor`/`assignment` (ref), `visitDate` (default now), `chiefComplaint` (required ≤500), `diagnosis` (required ≤1000), `plan` (≤2000), timestamps; index `{patient:1,visitDate:-1}`, `{doctor:1,visitDate:-1}` |
| `Recommendation` | `recommendations` | `patient`/`doctor` (ref), `assessment` (ref, optional), `title` (required ≤200), `detail` (required ≤2000), `category` (enum 6 ค่า, default `other`), `status` (enum `active`/`archived`, default `active`), timestamps; index `{patient:1,status:1,createdAt:-1}`, `{doctor:1,createdAt:-1}` |
| `FollowUp` | `followups` | `patient`/`doctor` (ref), `assessment` (ref, optional), `dueDate` (required), `note` (≤1000), `status` (enum `pending`/`completed`/`cancelled`, default `pending`), `completedAt`, timestamps; index `{patient:1,status:1,dueDate:1}`, `{doctor:1,dueDate:1}` |

**RBAC ที่มีใน `users` แล้ว (Phase 3):** `doctorStatus` (enum `none`/`pending`/`approved`/`rejected`, default `none`), `doctorApplication` (licenseNumber, specialty, hospital, note, submittedAt), `doctorReview` (reviewedBy, decision, note, reviewedAt) และ index `{role:1, doctorStatus:1}` (ไฟล์ `backend/models/User.js` บรรทัด 25–59)

**เพิ่มใน Phase 5.2–5.3:** collection `doctorpatientassignments` (5.2) และ `assessments`/`recommendations`/`followups` (5.3) — ทั้งหมดอ้าง `User` ด้วย ObjectId และไม่มี index unique ข้าม collection

### 2.6 Authentication & Authorization

| หัวข้อ | รายละเอียด |
|---|---|
| รูปแบบ | JWT (Bearer token) |
| ออก token | `generateToken(userId)` ใน `backend/controllers/authController.js:5-11` → payload `{ id }`, `expiresIn: "7d"`, secret จาก env |
| Hash รหัสผ่าน | `bcrypt.hash(password, 10)` ตอน register; `bcrypt.compare` ตอน login |
| Middleware | `protect` (`backend/middleware/authMiddleware.js`) — อ่าน `Authorization: Bearer <token>`, `jwt.verify`, `User.findById(decoded.id).select("-password")`, ตั้ง `req.user` (โหลด role จาก DB ทุก request — ไม่เชื่อ role จาก client) |
| RBAC | `requireRole(...allowedRoles)` (401 เมื่อไม่มี `req.user`, 403 เมื่อ role ไม่ผ่าน) และ `requireApprovedDoctor` (ใช้แล้วกับ `/api/doctor/*` — Phase 5.2–5.3) — `backend/middleware/rbacMiddleware.js` |
| รหัสตอบกลับ | `401` = ไม่มี token / token ใช้ไม่ได้ / ไม่พบ user; `403` = role ไม่ผ่าน (ใช้จริงแล้วโดย `patientOnly`/`requireRole`) |
| ฝั่ง Frontend | `src/context/AuthContext.jsx` เก็บ `token` + `user` ใน `localStorage`, ตรวจ token กับ `/api/auth/me` ตอนเริ่ม, `ProtectedRoute` กัน "ยังไม่ล็อกอิน" และตรวจ `user.role` ตาม `allowedRoles` (ไม่ผ่าน → หน้า `Forbidden` 403) |
| API base (frontend) | `http://localhost:5000/api/auth` (ฮาร์ดโค้ดใน `AuthContext.jsx:12`) |

**ข้อความ error มาตรฐาน (ตรวจจาก middleware จริง 2026-12-07):**

| สถานะ | แหล่งที่มา | ข้อความ |
|---|---|---|
| 401 | `protect` — ไม่มี token | `"Not authorized, no token"` |
| 401 | `protect` — token ใช้ไม่ได้/หมดอายุ | `"Not authorized, token failed"` |
| 401 | `protect` — ไม่พบ user ใน DB | `"User not found"` |
| 401 | `requireRole`/`requireApprovedDoctor` — ไม่มี `req.user` | `"Not authorized, no user context"` |
| 403 | `requireRole` — role ไม่ผ่าน | `"Forbidden: insufficient permissions"` |
| 403 | `requireApprovedDoctor` — ไม่ใช่ doctor ที่ approved | `"Forbidden: approved doctor account required"` |
| 403 | `requireAssignedPatient` — ผู้ป่วยไม่ได้มอบหมายให้แพทย์คนนี้ (หรือ assignment ปิดแล้ว) | `"Forbidden: patient not assigned to this doctor"` |
| 403 | CORS — origin ไม่อยู่ในรายการ | `"Not allowed by CORS"` |

### 2.7 API Endpoints ที่มีอยู่จริง

| Method | Path | Middleware | หมายเหตุ |
|---|---|---|---|
| POST | `/api/auth/register` | — | บังคับ `role: "user"` (ฮาร์ดโค้ด `:73`) |
| POST | `/api/auth/login` | `loginLimiter` | คืน `{ message, user{id,name,email,role}, token }`; 5 ครั้ง/15 นาที/IP (`skipSuccessfulRequests: true`) |
| GET | `/api/auth/me` | `protect` | คืน `{ user }` จาก DB |
| GET/POST | `/api/health` | `protect` + `patientOnly` | ตอบ 401 ถ้าไม่มี token (ไม่ใช่ health-check สาธารณะ); doctor/admin ได้ 403 |
| PUT/DELETE | `/api/health/:id` | `protect` + `patientOnly` | |
| GET/POST, PUT/DELETE | `/api/medications`, `/api/medications/:id` | `protect` + `patientOnly` | |
| GET/POST, PUT/DELETE | `/api/appointments`, `/api/appointments/:id` | `protect` + `patientOnly` | |
| GET/POST, PUT/DELETE | `/api/medical-history`, `/api/medical-history/:id` | `protect` + `patientOnly` | |
| GET/POST, PUT/DELETE | `/api/mental-health`, `/api/mental-health/:id` | `protect` + `patientOnly` | |
| POST | `/api/doctor-application` | `protect` + `requireRole("user")` | สมัครแพทย์ — กติกาละเอียดใน §4.2.7 |
| GET | `/api/admin/doctor-applications?status=` | `protect` + `requireRole("admin")` | `pending` (ค่าเริ่มต้น) / `approved` / `rejected` / `all` |
| PATCH | `/api/admin/doctor-applications/:userId` | `protect` + `requireRole("admin")` | body `{ decision, note }` |
| GET/POST | `/api/admin/assignments` | `protect` + `requireRole("admin")` | GET filter `status`/`doctorId`/`patientId`, `limit` 1–200 (default 50); POST body `{ doctorId, patientId, note? }` — มี active อยู่แล้ว `409` |
| PATCH | `/api/admin/assignments/:id/end` | `protect` + `requireRole("admin")` | ปิด assignment + `endedAt` (เก็บประวัติ) — ปิดซ้ำ `409`, id ผิด `404` |
| GET | `/api/doctor/patients` | `protect` + `requireApprovedDoctor` | คืนเฉพาะ `patientId`, `name`, `assignedAt` ของ assignment ที่ active |
| GET/POST | `/api/doctor/patients/:patientId/assessments` | `protect` + `requireApprovedDoctor` + `requireAssignedPatient` | list `limit` 1–100 (default 50); POST body `{ visitDate?, chiefComplaint, diagnosis, plan? }` |
| PATCH/DELETE | `/api/doctor/patients/:patientId/assessments/:id` | เดียวกัน | แก้/ลบได้เฉพาะ record ที่แพทย์คนนี้สร้าง · id ผิด `400` · ไม่ใช่ของตน `404` |
| GET/POST | `/api/doctor/patients/:patientId/recommendations` | เดียวกัน | filter `status` (`active`/`archived`/`all`); POST body `{ title, detail, category?, assessment? }` |
| PATCH/DELETE | `/api/doctor/patients/:patientId/recommendations/:id` | เดียวกัน | แก้ `title`/`detail`/`category`/`status`/`assessment` (null = เคลียร์) |
| GET/POST | `/api/doctor/patients/:patientId/follow-ups` | เดียวกัน | filter `status`; POST body `{ dueDate, note?, assessment? }` |
| PATCH/DELETE | `/api/doctor/patients/:patientId/follow-ups/:id` | เดียวกัน | PATCH `status=completed` เซ็ต `completedAt`, `cancelled`/`pending` เคลียร์ค่า |
| GET | `/api/my/recommendations` | `protect` + `requireRole("user")` | เฉพาะของผู้ป่วยเอง · default `status=active` · `status=all` หรือ `archived` ได้ · populate ชื่อแพทย์เท่านั้น |
| GET | `/api/my/follow-ups` | `protect` + `requireRole("user")` | เฉพาะของผู้ป่วยเอง · default `status=pending` · `status=all`/`completed`/`cancelled` ได้ |
| GET | `/` | — | `{"message":"Personal Health Dashboard API is running"}` |

> Phase 5.2 เพิ่ม 4 endpoint (admin 3 + doctor 1) — รายละเอียดกติกาใน §4.2.16
>
> Phase 5.3 เพิ่ม 14 endpoint (แพทย์ 12 + ผู้ป่วย 2) — รายละเอียดกติกาใน §4.2.17; ทั้ง 12 เส้นของแพทย์ใช้ `requireAssignedPatient` กัน IDOR
>
> API ข้อมูลสุขภาพส่วนตัวรวม **20 endpoint** (5 กลุ่ม × 4) ถูกจำกัดให้ `role="user"` ทั้งหมดแล้ว (`patientOnly = requireRole("user")` ใน route แต่ละไฟล์)
>
> กติกาธุรกิจ (validation/สถานะ/ข้อความตอบกลับ) ของ endpoint ใบสมัครแพทย์อยู่ใน §4.2.7 — ตารางนี้เป็นแหล่งเดียวของ method/path/middleware

### 2.8 Roles & Permissions สถานะที่บังคับใช้จริงวันนี้

| บทบาท | มีในระบบ | สิทธิ์ที่ถูกบังคับใช้จริง |
|---|---|---|
| `user` (= ผู้ป่วย) | ✅ enum ใน model | เข้าถึงข้อมูลของตนได้ (กรองด้วย `req.user._id`) + สมัครแพทย์ได้ + เข้าหน้า `/doctor-application` |
| `doctor` | ✅ enum ใน model | ถูกกันออกจาก API ผู้ป่วยทั้ง 20 endpoint ด้วย `403`; ใช้ `/api/doctor/patients` + route คลินิกของ **ผู้ป่วยที่ได้รับมอบหมายเท่านั้น** (Phase 5.2–5.3); UI `/doctor`, `/doctor/patients`, `/doctor/patients/:patientId` (5.4) |
| `admin` | ✅ enum ใน model | ถูกกันออกจาก API ผู้ป่วยด้วย `403`; อนุมัติ/ปฏิเสธใบสมัครแพทย์ได้ผ่าน UI `/admin/doctor-applications` |
| การตรวจ role จาก DB ต่อ request | ✅ | `protect` โหลด user จาก DB ทุก request แล้ว `requireRole`/`requireApprovedDoctor` ตรวจ `req.user` |
| Frontend role gating | ✅ | `ProtectedRoute` รับ `allowedRoles` → `Forbidden` (403), `AppRoutes` แยก `PatientArea`/`PatientOnlyArea`/`AdminArea`, `Sidebar` ซ่อนเมนูตาม role, `RoleHome` แสดงหน้าแรกตามบทบาท |

### 2.9 ฟีเจอร์สุขภาพเดิม (ไม่ถูกแก้ในงาน RBAC)

| ฟีเจอร์ | หน้า | กฎ/ยูทิลิตี้ที่เกี่ยวข้อง |
|---|---|---|
| Dashboard ภาพรวมสุขภาพ | `pages/Dashboard.jsx` | `utils/overallHealthRule.js`, `components/OverallHealthCard`, `RiskSummaryCard`, `TrafficColorCard` |
| บันทึกสุขภาพกาย | `pages/HealthRecords.jsx` | `utils/pingpongRule.js` (ปิงปองจราจรชีวิต 7 สี), `HealthChart`, `HealthColorChart` |
| สุขภาพจิต | `pages/MentalHealth.jsx` | `utils/mentalHealthRule.js` (PHQ-9, ST-5), `utils/moodLabel.js`, `MoodChart`, `MentalHealthTrendChart` |
| วิเคราะห์แนวโน้ม | `pages/Analytics.jsx` | Recharts |
| ประวัติการแพทย์ | `pages/MedicalHistory.jsx` | — |
| จัดการยา | `pages/Medications.jsx` | — |
| นัดหมาย | `pages/Appointments.jsx` | — |
| AI Assistant | `pages/AIAssistant.jsx` | `services/aiService.js` (ฟีเจอร์ทดลอง) |
| โปรไฟล์ / ตั้งค่า | `pages/Profile.jsx`, `pages/Settings.jsx` | `ThemeContext` (dark/light), `LanguageContext` (th/en) |
| Auth | `pages/Login.jsx`, `pages/Register.jsx` | `AuthContext`, `ProtectedRoute` |

ข้อมูลสุขภาพที่รองรับ: น้ำหนัก, BMI, ความดันโลหิต, น้ำตาลในเลือด, อัตราการเต้นหัวใจ, PHQ-9, ST-5, Mood Log

---

## 3. Project Context (ข้อตกลงและแนวทางพัฒนา)

### 3.1 ข้อตกลงในการพัฒนา (ถือปฏิบัติทุก Session)

1. ตรวจสอบโครงสร้างและโค้ดเดิมก่อนเริ่มแก้ไขทุกครั้ง
2. ห้ามเขียนระบบเดิมใหม่ทั้งหมดโดยไม่มีเหตุผล
3. ห้ามลบฟังก์ชันเดิมโดยไม่มีเหตุผลรองรับ
4. ห้ามเปลี่ยน UI เดิมโดยไม่จำเป็น
5. **สำรองไฟล์ก่อนแก้ไข** (รูปแบบที่ใช้: `<ชื่อไฟล์>.pre-<งาน>.bak`)
6. ตรวจสอบผลกระทบทุกครั้ง และแจ้งรายการไฟล์ที่จะเปลี่ยน + ผลกระทบก่อนลงมือ
7. ห้ามเปิดเผย/บันทึก `JWT_SECRET`, `MONGO_URI`, password หรือ token ใด ๆ
8. ห้ามแก้ไขหรือทดสอบกับข้อมูลจริงโดยไม่ได้รับอนุญาต
9. ห้าม Commit/Push โดยไม่ได้รับอนุญาต
10. ห้ามอ้างว่าทดสอบผ่านหากยังไม่ได้ทดสอบจริง

**แนวปฏิบัติที่ใช้จริงใน Session ล่าสุด (สืบเนื่องจากข้อ 1, 6, 9):** รายงานสถานะ/สิ่งที่ค้างก่อนลงมือ, ตรวจว่าโปรเซส/ไฟล์เป็นของโปรเจกต์นี้ก่อนปิดหรือแก้, ลบไฟล์ทดสอบชั่วคราวและคืนไฟล์ที่แก้ชั่วคราวทุกครั้ง, บันทึกข้อจำกัดของสิ่งที่ยังไม่ได้ทดสอบไว้ใน §7

### 3.2 ข้อตกลง/การตัดสินใจที่วางไว้ (D1–D5)

| # | ข้อตกลง | สถานะการนำไปใช้ (ตรวจจากโค้ด 2026-12-07) |
|---|---|---|
| D1 | คงค่า `role: "user"` = Patient (ไม่ migrate ข้อมูล) แต่แสดงผลเป็น "Patient" บน UI | ✅ ใช้แล้ว — `Sidebar` แสดงป้าย Patient/Doctor/Administrator |
| D2 | ผู้สมัครแพทย์เริ่มที่ `role: "user"` + `doctorStatus: "pending"`; เมื่อ Admin อนุมัติจึงเป็น `role: "doctor"` + `doctorStatus: "approved"`; ผู้รออนุมัติยังใช้ Dashboard ผู้ป่วยได้ | ✅ ใช้แล้วใน Phase 5.1 (backend + UI) และยืนยันด้วย E2E (`V8`) |
| D3 | ผู้ป่วยมีแพทย์ active 1 คนในเฟสแรก แต่เก็บประวัติการมอบหมายและออกแบบให้ขยายเป็นหลายคนได้ | ✅ ใช้แล้ว — partial unique index `one_active_assignment_per_patient` + เก็บแถว `ended` (Phase 5.2, `V17`) |
| D4 | แนวทางทดสอบ: `node:test` + `supertest` + ฐานข้อมูลทดสอบแยก (Auth / 403 / 404 / IDOR) | ⬜ ยังไม่เริ่ม — ยังไม่เลือกวิธี DB ทดสอบ/ยังไม่อนุมัติติดตั้ง `supertest` |
| D5 | หลักการ: ตรวจ role จาก DB ทุก request, ห้ามเชื่อ role จาก frontend, pending/rejected doctor เรียก doctor API ไม่ได้, แพทย์เห็นเฉพาะผู้ป่วยที่ได้รับมอบหมาย, กัน IDOR | ✅ ใช้แล้ว — `protect` + `requireApprovedDoctor` + `requireAssignedPatient` ครบทุก route แพทย์ (Phase 5.2–5.3; E2E `V17`/`V18`) |

### 3.3 ข้อจำกัดและข้อควรระวังทางเทคนิค

| หัวข้อ | รายละเอียด |
|---|---|
| การเชื่อมต่อ DB | `config/db.js` บังคับใช้ Google DNS (`8.8.8.8`, `8.8.4.4`) และ `process.exit(1)` เมื่อเชื่อมต่อไม่สำเร็จ → **เซิร์ฟเวอร์ไม่ขึ้นเลยถ้า DB ต่อไม่ได้** (ยอมรับตามพฤติกรรมเดิม) |
| IP Whitelist | MongoDB Atlas ต้อง whitelist IP เครื่องที่รัน — เคยเป็นสาเหตุของ login 500 (§5.20) |
| Bootstrap | `server.js` exit ถ้าไม่มี `JWT_SECRET`; mount **12 จุด (11 path)** — 8 เดิม + `/api/admin/assignments` + `/api/doctor` (2 router: assignment กับ clinic) + `/api/my`; มี `helmet()`, 404 handler และ global error handler |
| พอร์ต/CORS | Backend `5000`, Frontend `5173`; CORS อนุญาตเฉพาะ 2 origin นี้ — request ที่ไม่มี `Origin` ยังผ่านได้ (ไม่ได้แก้) |
| Error logging | `authController.js` (login) และ `doctorApplicationController.js` (ทั้ง 3 handler: `:114`, `:150`, `:228`) พิมพ์ `error.message` + `error.stack` — ที่ยังกลืน stack เหลือ `register` + controller สุขภาพ 5 ตัว (`health`/`medication`/`appointment`/`medicalHistory`/`mentalHealth`) → ปัญหา #3 |
| Frontend API URL | ฮาร์ดโค้ด `http://localhost:5000` หลายไฟล์ (ไม่มี env) — ปัญหา #5 |
| คุณภาพโค้ด | `npm run lint` ล้มเหลว **121 error / 0 warning** (วัด 2026-12-07; baseline เดิมบันทึก ~102) — ยังไม่แก้ |
| การทดสอบ | ยังไม่มี test framework ทั้งสองฝั่ง และไม่มี test script |
| ไฟล์สำรอง | มี `.bak`/`.backup` **75 ไฟล์ (988 KB)** ถูก ignore ด้วย `*.bak`/`*.backup` (`.gitignore:31–32`) — 74 เดิม + `.pre-phase5.3.bak` 1; รายละเอียด/ทางเลือกจัดการใน §7.13 และ §6.7 |
| ErrorBoundary | จับ error เฉพาะ render/lifecycle ใต้ `ThemeProvider`/`BrowserRouter` (รวม `AuthProvider` และทุก route) — ไม่จับ error ใน event handler/async และ `LanguageProvider`/`ThemeProvider` เองไม่ถูกจับ |

### 3.4 นโยบายเอกสารของโปรเจกต์ (ผลจากการรวมเอกสาร 2026-12-07)

- **`PROJECT.md` เป็นเอกสารหลักเพียงไฟล์เดียว** สำหรับบริบท, ความคืบหน้า, ประวัติการเปลี่ยนแปลง และหลักฐานการทดสอบ
- ทุก Session ต้อง **อ่าน §1–§3 และ §4/§6 ก่อนลงมือ** แล้วอัปเดต §4 (สถานะ), §5 (entry ใหม่บนสุด), §6 (งานค้าง) และ §7 (หลักฐาน) เมื่อจบงาน
- **ห้ามสร้างเอกสารสถานะไฟล์ใหม่แยก** (เช่น context/progress/changelog ย่อย) นอกจากจะได้รับอนุมัติ — ถ้าไฟล์ยาวเกินไปให้แยกเป็น `docs/` ตามหัวข้อ § ไม่ใช่แยกตามประเภทเอกสาร
- ผลทดสอบต้องมีตัวเลข/คำสั่งจริงและระบุข้อจำกัด; อ้างด้วยรหัส `V<n>`; ห้ามอ้างว่าผ่านถ้าไม่ได้รัน
- ข้อมูลขัดแย้งให้ตรวจหลักฐานก่อน แล้วบันทึกไว้ใน §7.19 (พร้อมระดับความไม่แน่ใจ) — ห้ามปรับให้ดูเรียบร้อยโดยไม่มีหลักฐาน

### 3.5 การยกเลิกเอกสารเดิม (ดำเนินการแล้ว 2026-12-07)

**ผลการตรวจก่อนลบ:**

| เอกสารเดิม | `.bak` ที่ใช้ยืนยัน | ขนาด/บรรทัด | ผลตรวจ |
|---|---|---|---|
| `PROJECT_CONTEXT.md` | `PROJECT_CONTEXT.md.pre-phase4-doc.bak` | 17,988 B / 234 บรรทัด | อ่านได้ ✓ แต่เป็นเวอร์ชันก่อนหน้า (ต้นฉบับ 239 บรรทัด) |
| `PROJECT_PROGRESS.md` | `*.pre-retro-doc.bak` (ล่าสุดใน 7 ไฟล์) | 65,005 B / 491 บรรทัด | อ่านได้ ✓ แต่เป็นเวอร์ชันก่อนหน้า (ต้นฉบับ 588 บรรทัด) |
| `CHANGELOG.md` | `*.pre-retro-doc.bak` (ล่าสุดใน 7 ไฟล์) | 30,337 B / 282 บรรทัด | อ่านได้ ✓ แต่เป็นเวอร์ชันก่อนหน้า (ต้นฉบับ 331 บรรทัด) |

> **ข้อควรทราบ:** ไม่มี `.bak` ใดที่ตรงกับต้นฉบับปัจจุบันทุกไบต์ — ความครบถ้วนของเนื้อหาอยู่ที่ `PROJECT.md` ซึ่งรวมเอกสารทั้ง 3 ไฟล์ไว้แล้ว (ตรวจใน V13/V14) การลบครั้งนี้จึงไม่ได้ทำสำเนาเวอร์ชันสุดท้ายเพิ่ม

**สิ่งที่ดำเนินการ:**
1. ตรวจ `PROJECT.md` ครบ 7 หัวข้อ — ไม่มีข้อมูลสูญหาย
2. ตรวจ `.bak` ของทั้ง 3 ไฟล์ — มีอยู่และเปิดอ่านได้ (ตารางข้างบน)
3. ลบเฉพาะต้นฉบับ 3 ไฟล์ (`rm`) — **ไม่ลบ/ไม่ย้าย backup 67 ไฟล์**
4. ตรวจ `README.md` — ไม่มีการอ้างเอกสารเดิม (ไม่ต้องแก้)
5. ค้นหาทั้งโปรเจกต์ — ไม่เหลือการอ้าง `PROJECT_CONTEXT.md`/`PROJECT_PROGRESS.md`/`CHANGELOG.md` ในไฟล์ที่ใช้งาน

**การย้อนกลับ:** คัดลอก `.bak` ล่าสุดกลับเป็นชื่อเดิม (เช่น `cp PROJECT_PROGRESS.md.pre-retro-doc.bak PROJECT_PROGRESS.md`) — เนื้อหาจะเป็นเวอร์ชันก่อนการปรับปรุงเอกสารครั้งสุดท้าย ไม่ใช่เวอร์ชันที่ถูกลบ

---

## 4. Current Progress

### 4.1 สรุปสถานะภาพรวม

| Phase | ชื่อ Phase | สถานะ |
|---|---|---|
| Phase 1 | ตรวจสอบโครงสร้าง/โค้ดเดิม + Baseline | ✅ Completed |
| Phase 2 | วางแผน RBAC 3 บทบาท + ผลกระทบ + แผนสำรองไฟล์ | ✅ Completed — เจ้าของยืนยันให้ยึดขอบเขตสิทธิ์เดิม |
| Phase 3 | ลงมือแก้โค้ด RBAC (7 ไฟล์) | ✅ Completed (2026-12-06) — backend; ทดสอบ middleware/wiring แล้ว (ไม่ผ่าน DB จริงในรอบนั้น) |
| Phase 4 | Frontend role-based routing/layout | ✅ Completed (2026-12-06) — build ผ่าน; ยังไม่คลิกทดสอบบนเบราว์เซอร์ |
| Phase 5 | ฟีเจอร์ฝั่งแพทย์ (ประเมิน/แนะนำ/ติดตาม) | ✅ Completed — **5.1 ✅** (backend + UI + E2E API); **5.2 ✅ backend** (2026-12-10); **5.3 ✅ backend** (2026-12-11, E2E 32/32); **5.4 ✅ S3–S11** (Seed Admin, Admin Users API, Doctor/Admin UI, Routing, security review, README — ทดสอบเบราว์เซอร์ 33/33, API 27/27); **Doctor UI/UX Redesign ✅ D1–D4** (2026-12-11 — ตรวจเบราว์เซอร์จริง 24/24) |
| Phase 6 | ชุดทดสอบอัตโนมัติ (Auth/403/404/IDOR) | ⬜ Pending |
| — | **U1 & U2: User Portal Redesign + Responsibility Separation** (Bento UI, Heart Rate Ring, Doctor-style Charts, `MyRecommendations`/`MyFollowUps` Read-only, Sidebar Cleanup, `Profile`/`HealthRecords`/`MentalHealth`/`Analytics`, Plus Jakarta Sans + IBM Plex Sans Thai, Deep Obsidian-Slate Dark Mode, TH/EN) | ✅ Completed (2026-12-20) — `npm run build` & `eslint` ผ่าน |
| — | **Doctor Register Flow & Admin Dashboard UI** (`/register` แยกแท็บ Patient/Doctor, `RoleHome` redirect pending/rejected, `AdminDashboard` Bento UI, Auth/Login polish) | ✅ Completed (2026-12-26) — `npm run build` & `eslint` ผ่าน |
| — | **Mobile App (`mobile/` — React Native Expo Android) + Real-time Heart Rate Socket.IO** (Phase M1–M4: Login/Register, 4 Tabs, 7-Color Pingpong, PHQ-9/ST-5, Care/Follow-ups, JWT Socket.IO In-memory buffer, `LIVE` BPM บน Web User & Doctor) | ✅ Completed โครงสร้าง (2026-12-26) — รอต่อ Smartwatch BLE จริงเมื่อมีอุปกรณ์ |
| — | แก้ปัญหา Login 500 | ✅ Completed (root cause = MongoDB Atlas IP whitelist) |
| — | เพิ่ม stack trace log ใน login | ✅ Completed |
| — | ชุดความปลอดภัยพื้นฐาน (helmet, rate limit, 404/error handler, `.gitignore`, `.env.example`) | ✅ Completed (2026-12-01) |
| — | ErrorBoundary กันหน้าจอขาว | ✅ Completed (2026-12-06) |
| — | บั๊ก mood label `t is not a function` | ✅ Completed (2026-12-06) |
| — | Vite ล็อกพอร์ต 5173 + `strictPort` | ✅ Completed (2026-12-06) |
| — | รวมเอกสารเป็น `PROJECT.md` ไฟล์เดียว | ✅ Completed (2026-12-07) — ลบเอกสารเดิม 3 ไฟล์แล้ว (§3.5, §6.8) |
| — | Read-only Audit + แก้ Comment C1–C3 / README R1–R3 | ✅ Completed (2026-12-10) — §4.2.15 |
| — | ทำความสะอาด nodemon ชุดซ้ำ | ✅ Completed (2026-12-06) |

### 4.2 ✅ Completed — รายละเอียดสถานะปัจจุบัน

#### 4.2.1 Phase 1 — Inspection & Baseline
- ตรวจโครงสร้าง frontend/backend, models, routes, controllers, middleware, context, pages
- Baseline ที่วัดจริง ณ ตอนนั้น: `npm run build` **ผ่าน**; `npm run lint` **ล้มเหลว ~102 error** (มีอยู่ก่อนแล้ว — วัดซ้ำ 2026-12-07 ได้ 121 error, ดู `V14`); ไม่มี test framework ทั้งสองฝั่ง
- จุดเสี่ยงที่พบ: ไม่มี 404/error handler, ไม่มี role middleware

#### 4.2.2 วินิจฉัย Login 500 (root cause: IP whitelist ของ Atlas)
- ก่อน whitelist: ไม่มี listener ที่ `:5000`, `curl` ได้ `code=000`; สตาร์ท backend แล้ว log แสดง `MongoDB Connection Error: ... IP whitelist` → `[nodemon] app crashed`
- หลังเจ้าของเพิ่ม IP: `MongoDB Connected: ...`, `Database Name: personal_health_dashboard`, `Server running on port 5000`
- กลไก: `config/db.js:9` connect ล้มเหลว → `:15` `process.exit(1)` → `startServer` (`server.js:94`) ไม่ไปถึง `app.listen` (`:97`)
- ส่วน 500 เดิม (ตอนเซิร์ฟเวอร์ยังอยู่แต่ DB ขาด) เกิดจาก query ค้างจน buffering timeout แล้วถูก catch ที่ `authController.js:162` — **อนุมานได้สูง แต่ไม่ใช่ข้อสรุป 100%** เพราะ log ของครั้งนั้นไม่ได้ถูกเก็บ
- ไม่มีการเขียน/แก้ข้อมูลใน MongoDB ตลอดการทดสอบ

#### 4.2.3 Stack trace log ของ login
- `backend/controllers/authController.js` เพิ่ม 1 บรรทัดที่ `:163`: `console.error("Login error stack:", error.stack || error);`
- ไม่เปลี่ยน logic; login ยังตอบ `401` ถูกต้อง (ไม่มี regression)

#### 4.2.4 ชุดความปลอดภัยพื้นฐาน (2026-12-01)

| ไฟล์ | การเปลี่ยนแปลง |
|---|---|
| `.gitignore` | เพิ่ม `*.bak`, `*.backup` → ไฟล์สำรองหลุดจาก `git status` |
| `backend/.env.example` *(ใหม่)* | template env มีแต่ค่าปลอม (`PORT`, `MONGO_URI`, `JWT_SECRET`); ยืนยันว่าไม่ถูก ignore |
| `backend/middleware/rateLimitMiddleware.js` *(ใหม่)* | `loginLimiter` = 5 ครั้ง/15 นาที/IP, `skipSuccessfulRequests: true` |
| `backend/routes/authRoutes.js` | `router.post("/login", loginLimiter, login)` — endpoint อื่นไม่แตะ |
| `backend/server.js` | เพิ่ม `helmet()`; CORS error มี `status = 403`; 404 handler และ global error handler (log ฝั่งเซิร์ฟเวอร์, client ได้แค่ `Internal server error`) |
| `backend/package.json`, `package-lock.json` | `helmet@8.3.0`, `express-rate-limit@8.7.5` |

- **ไม่แตะ:** CORS ที่อนุญาต request ไม่มี `Origin`, RBAC, การย้าย JWT ออกจาก `localStorage`

#### 4.2.5 Phase 3 — Backend RBAC (2026-12-06)

| ไฟล์ | การเปลี่ยนแปลง |
|---|---|
| `backend/models/User.js` | เพิ่ม `doctorStatus` (enum 4 ค่า, default `none`), `doctorApplication` (5 ฟิลด์), `doctorReview` (4 ฟิลด์), index `{role:1, doctorStatus:1}` — ฟิลด์เดิมไม่แตะ |
| `backend/middleware/rbacMiddleware.js` *(ใหม่)* | `requireRole(...allowedRoles)` + `requireApprovedDoctor` |
| `backend/routes/healthRoutes.js`, `medicationRoutes.js`, `appointmentRoutes.js`, `medicalHistoryRoutes.js`, `mentalHealthRoutes.js` | `protect → patientOnly → handler` ครบ 20 endpoint (mentalHealth คงรูปแบบ `router.route()`) |

- **ผลข้างเคียงที่ตั้งใจ:** บัญชี `doctor`/`admin` เรียก API สุขภาพส่วนตัวไม่ได้ทันที (403)
- **`requireApprovedDoctor`:** export ไว้แต่ยังไม่ผูก route ใด (เตรียม Phase 5) — ไม่มีผลต่อพฤติกรรมปัจจุบัน

#### 4.2.6 Phase 4 — Frontend Role Gating (2026-12-06)
`ProtectedRoute` กรองด้วย `allowedRoles`, `AppRoutes` แยก `PatientArea` และ `RoleHome` ตามบทบาท, `Sidebar` ซ่อนเมนูตาม role, provider ข้อมูลสุขภาพจำกัดเฉพาะผู้ป่วย

| ไฟล์ | การเปลี่ยนแปลง |
|---|---|
| `src/routes/ProtectedRoute.jsx` | รับ `allowedRoles`; ไม่มีสิทธิ์ → `<Forbidden />` (ไม่ redirect, เลี่ยง loop); ยัง redirect ไป `/login` เมื่อ `!user` |
| `src/routes/AppRoutes.jsx` | `PatientArea` = `ProtectedRoute allowedRoles={["user"]}` + `PatientDataProviders` ครอบ 8 route ผู้ป่วย (`/records`, `/mental-health`, `/analytics`, `/history`, `/medications`, `/appointments`, `/assistant`, `/profile`); `/settings` เปิดทุก role; `/` → `RoleHome` |
| `src/pages/RoleHome.jsx` *(ใหม่)* | `user` → Dashboard เดิม, `doctor`/`admin` → การ์ด placeholder, role ไม่รู้จัก → `Forbidden` |
| `src/pages/Forbidden.jsx` *(ใหม่)* | หน้า 403 + ปุ่มกลับหน้าหลัก/ออกจากระบบ (ใช้ `ThemeContext`, `AuthContext`) |
| `src/context/PatientDataProviders.jsx` *(ใหม่)* | รวม Health/Medical/Medication/Appointment/MentalHealth provider ไว้ที่เดียว |
| `src/App.jsx` | ถอด 5 provider สุขภาพออกจาก global เหลือ `Language`/`Theme`/`Auth` (3 provider) ภายใต้ `BrowserRouter` |
| `src/components/Sidebar.jsx` | เมนูมี `roles` ต่อรายการ + กรองด้วย `user.role`; ป้าย Patient/Doctor/Administrator |

- **ช่องว่างที่เหลือ ณ ตอนนั้น (บางส่วนปิดแล้วใน Phase 5.1 — §4.2.8/§4.2.9):** URL ที่ไม่รู้จัก redirect ไป `/` แทนหน้า 404; ยังไม่ทดสอบบนเบราว์เซอร์

#### 4.2.7 Phase 5.1 — Backend Doctor Application Workflow (2026-12-06)

| ไฟล์ | การเปลี่ยนแปลง |
|---|---|
| `backend/controllers/doctorApplicationController.js` *(ใหม่)* | `submitDoctorApplication`, `listDoctorApplications`, `reviewDoctorApplication` + validation + log stack |
| `backend/routes/doctorApplicationRoutes.js` *(ใหม่)* | export `{ router, adminRouter }` — ผู้ป่วย 1 endpoint, admin 2 endpoint |
| `backend/server.js` | mount `/api/doctor-application` และ `/api/admin/doctor-applications` (+6 บรรทัด, คง CRLF เดิม) |

| Method | Path | Middleware | กติกา |
|---|---|---|---|
| POST | `/api/doctor-application` | ตาม §2.7 | `licenseNumber` บังคับ; ความยาวสูงสุด 50/100/200/1000; ตั้ง `doctorStatus="pending"` + `submittedAt`; 409 ถ้า pending/approved; สมัครซ้ำหลัง `rejected` ได้และล้าง `doctorReview` เดิม |
| GET | `/api/admin/doctor-applications` | ตาม §2.7 | query `status` = `pending` (ค่าเริ่มต้น) / `approved` / `rejected` / `all`; sort `submittedAt` น้อย→มาก; limit 200; แสดงเฉพาะบัญชีที่เคยส่งใบสมัคร |
| PATCH | `/api/admin/doctor-applications/:userId` | ตาม §2.7 | `{ decision, note }`; อนุมัติ → `role="doctor"` + `approved`; ปฏิเสธ → คง role `user`; ห้ามรีวิวตัวเอง (400), ไม่มีใบสมัคร pending (409), id ผิด/ไม่พบ user (404) |

- middleware/สิทธิ์ของทั้ง 3 endpoint ดูที่ §2.7 (ตารางนี้เก็บเฉพาะกติกาธุรกิจ เพื่อไม่ให้ข้อมูลซ้ำและหลุดจากกัน)
- ในรอบนั้นยังไม่มี UI/service/route ฝั่ง frontend

#### 4.2.8 Phase 5.1 — UI Workflow สมัคร/อนุมัติแพทย์ (2026-12-06; E2E API ผ่านภายหลังใน §4.2.9)

| ไฟล์ | การเปลี่ยนแปลง |
|---|---|
| `src/services/doctorService.js` *(ใหม่)* | `getMyAccount`, `submitDoctorApplication`, `getDoctorApplications(status)`, `reviewDoctorApplication(userId, data)` — axios + JWT จาก `localStorage` ตามรูปแบบ service เดิม (ฮาร์ดโค้ด API base — ปัญหา #5) |
| `src/pages/DoctorApplication.jsx` *(ใหม่)* | ฟอร์มสมัครแพทย์: แสดงสถานะ `none`/`pending`/`approved`/`rejected` จาก `doctorStatus`, ฟิลด์ `licenseNumber` (บังคับ) + `specialty`/`hospital`/`note` + ตัวนับความยาว, แสดงหมายเหตุการปฏิเสธ, ยื่นใหม่ได้หลังถูกปฏิเสธ (`reloadKey`) |
| `src/pages/admin/DoctorApplications.jsx` *(ใหม่)* | หน้าอนุมัติ: ตัวกรอง 4 สถานะ, รีเฟรช, ช่องหมายเหตุ, ปุ่มอนุมัติ/ปฏิเสธ, สรุปจำนวน |
| `src/routes/AppRoutes.jsx` | lazy import 2 หน้า, `PatientOnlyArea` (`allowedRoles={["user"]}` **ไม่** ครอบ `PatientDataProviders` — หน้าสมัครแพทย์ไม่ยิง API สุขภาพ), `AdminArea` (`allowedRoles={["admin"]}`); route `/doctor-application`, `/admin/doctor-applications` |
| `src/components/Sidebar.jsx` | เมนู "Doctor Application" (user) และ "Doctor Applications" (admin) + ไอคอน `Stethoscope`/`ShieldCheck` |
| `src/pages/RoleHome.jsx` | ปรับข้อความการ์ดของแอดมินให้ชี้ไปหน้าอนุมัติแพทย์ |

- ใช้ design system เดิม (`Card`, `Input`, `Button`, `Badge`, `SectionTitle`, `useTheme`) ทั้งหมด เป็น UI ภาษาไทย ไม่ใช้ `dark:` variants
- **ข้อจำกัดที่ยังมีผล:** UI ยังไม่ถูกคลิกทดสอบด้วยมือ (ปัญหา #16) — ยืนยันได้แค่ lint + build + wiring และ E2E ระดับ API

#### 4.2.9 E2E — สมัครแพทย์ → อนุมัติ → login เป็น doctor (2026-12-06)
- ทดสอบกับ MongoDB จริงและ API ที่รันอยู่ (`:5000`) — **37 passed, 0 failed** (`V8`)
- ครอบคลุม: สมัคร 201, ซ้ำ 409, list 200, patient token 403, อนุมัติ → `role=doctor`, doctor เรียก `/api/health` 403, ปฏิเสธ + ยื่นใหม่ได้, cleanup
- ใช้บัญชีทดสอบ `@example.test` 3 บัญชีที่สร้างเอง (ไม่แตะบัญชีจริง 6 รายการ) และลบทิ้งทั้งหมด
- **การเตรียมสิทธิ์:** ไม่มี admin ใน DB (ปัญหา #17) จึงเปลี่ยน `role` ของ **บัญชีทดสอบที่สร้างเอง** เป็น `admin` ใน DB ระหว่างทดสอบ
- ไม่มีการแก้โค้ดโปรเจกต์เพื่อให้ผลทดสอบผ่าน

#### 4.2.10 ErrorBoundary — กันหน้าจอขาว (2026-12-06)

| ไฟล์ | การเปลี่ยนแปลง |
|---|---|
| `src/components/ErrorBoundary.jsx` *(ใหม่, 3,744 B)* | class component + `getDerivedStateFromError` / `componentDidCatch`; fallback เป็น function component ที่ใช้ `useTheme()` สไตล์เดียวกับ `Forbidden.jsx` |
| `src/App.jsx` | ครอบ `<AuthProvider><AppRoutes /></AuthProvider>` ด้วย `<ErrorBoundary>` ภายใน `ThemeProvider` (+3 บรรทัด) |

- fallback: `AlertTriangle`, “เกิดข้อผิดพลาดในการแสดงผล”, คำอธิบาย, ปุ่ม “ลองอีกครั้ง” (reset state), “กลับหน้าหลัก” (`window.location.assign("/")`), `<details>` “รายละเอียดทางเทคนิค” แสดง `error.message`
- `componentDidCatch` log `error` + `componentStack` ทาง console (ไม่มีข้อมูลลับ)
- ไม่เพิ่ม dependency ใหม่ (เขียนเองแทน `react-error-boundary`)
- **ข้อจำกัด:** ไม่จับ error ใน event handler/promise/`setTimeout`; ถ้า `LanguageProvider`/`ThemeProvider` เองพังจะไม่ถูกจับ; หลังเกิด error แล้วเปลี่ยน route state ยังค้าง ต้องกด “ลองอีกครั้ง” (ยังไม่ผูก `useLocation`); ยังไม่ยืนยันว่า `<details>` แสดง `error.message` (ปิดอยู่จึงไม่ปรากฏใน `innerText`)

#### 4.2.11 แก้บั๊ก `t is not a function` (mood label, 2026-12-06)
- **Root cause:** `getMoodLabel(mood, t)` ใน `src/utils/moodLabel.js` เรียก `t(key)` เสมอ แต่ call site ทั้ง 5 จุดไม่ได้ส่ง `t` → exception ตอน render
- **แก้ที่จุดเรียก (4 ไฟล์, 5 call site):** `src/components/MentalHealthCard.jsx`, `MentalHealthSummaryCard.jsx`, `MoodSummaryCard.jsx` (2 จุด), `src/pages/MentalHealth.jsx` — เพิ่ม `const { t } = useLanguage()` และส่ง `t`
- ไม่เปลี่ยน signature/พฤติกรรมของ util

#### 4.2.12 Vite dev server — พอร์ต 5173 + `strictPort` (2026-12-06)
- ปัญหาเดิม: Vite ซ้ำ 2 โปรเซส (PID 23272, 41396) และถ้า Vite ไปพอร์ตอื่น CORS (อนุญาตเฉพาะ 5173) จะบล็อก
- แก้: `vite.config.js` เพิ่ม `server: { port: 5173, strictPort: true }`; ยืนยันตัวตนโปรเซสก่อนปิด (command line + `/package.json` = `vite-health-dashboard`) แล้วเปิดใหม่เหลือ PID 35864 ตัวเดียว
- ไม่ได้แก้ backend

#### 4.2.13 ทำความสะอาด nodemon ชุดซ้ำ (2026-12-06)
- พบ nodemon PID 28556 (parent cmd 2684) + ลูก 9428 ที่ **ไม่ได้ listen `:5000`** แต่ต่อ Mongo ค้าง 3 connections → ปิดหลังยืนยันตัวตนแล้ว; เหลือ nodemon 46572 → server 45788; Mongo connections เหลือ 8 ทั้งหมดของ 45788
- ตรวจหลังปิด: `:5000/` → 200, `/api/auth/me` → 401, `:5173` → 200

#### 4.2.14 รวมเอกสารเป็น `PROJECT.md` (2026-12-07)
- สร้าง `PROJECT.md` จากข้อมูล 3 ไฟล์เดิม (239 + 588 + 331 = 1,158 บรรทัด) โดยไม่ตัดประวัติ/ผลทดสอบ และจัดใหม่เป็น 7 หัวข้อตามที่กำหนด
- **ในรอบนั้นไม่ได้ลบ/ย้ายไฟล์สำรอง และไม่ได้ลบเอกสารเดิม 3 ไฟล์** — ลบเอกสารเดิมภายหลังเมื่อ 2026-12-07 (§3.5, §5.4)
- ไม่แก้ source code, ไม่ commit/push

#### 4.2.15 แก้ Comment ล้าสมัย + ปรับ README ให้ตรงโค้ด (2026-12-10)
- `backend/middleware/rbacMiddleware.js:22` — เปลี่ยนข้อความอ้าง "Phase 3" เป็นสถานะจริง (ยังไม่ผูก route, จะใช้กับ route แพทย์ใน Phase 5.2)
- `backend/routes/mentalHealthRoutes.js:16` — ระบุ chain ครบว่า `protect` (JWT) + `patientOnly` (RBAC)
- `backend/server.js:42–43` — เพิ่มหมายเหตุว่าคำขอที่ไม่มี `Origin` ยังผ่านได้ (ยอมรับไว้) โดยไม่เปลี่ยนพฤติกรรม CORS
- `README.md` — ตัด `src/hooks/` ที่ว่างและไม่ถูก track; เพิ่ม feature + หัวข้อ **Roles & Permissions** (Patient/Doctor/Admin); ปรับ tree ให้ตรงจริง (`components/ui`, `locales`, `pages/admin`, `backend/.env.example`, `PROJECT.md`; ตัด `backend/services/` ที่ว่าง)
- **ไม่แตะ:** logic/API/Auth/RBAC
- **ต่อมาในรอบเดียวกัน:** ปรับข้อความ UI C4–C5 ใน `RoleHome.jsx` (§4.2.16, `V17`) ให้ตรงสถานะจริง (ไม่แตะ logic/route)
- **หลักฐาน:** §7.16 (`V16`)

#### 4.2.16 Phase 5.2 — Backend Doctor–Patient Assignment + ปรับข้อความ RoleHome (2026-12-10)
- **Model:** `DoctorPatientAssignment` (`doctor`/`patient`/`assignedBy` ref `User`; `status` enum `active`/`ended` default `active`; `assignedAt`; `endedAt`; `note` ≤500) + index `{patient:1,status:1}`, `{doctor:1,status:1}` และ partial unique `{patient:1}` เมื่อ `status:"active"` (1 active/ผู้ป่วย, เก็บประวัติที่ปิดแล้ว)
- **Admin API:** `GET /api/admin/assignments` (filter `status`/`doctorId`/`patientId`, `limit` 1–200 default 50) · `POST /api/admin/assignments` · `PATCH /api/admin/assignments/:id/end` — ใช้ `protect` + `requireRole("admin")`
- **Doctor API:** `GET /api/doctor/patients` — `protect` + `requireApprovedDoctor`, คืนเฉพาะ `patientId`, `name`, `assignedAt` ของ assignment ที่ active
- **Middleware:** `requireAssignedPatient` ตรวจ assignment active ของคู่ (แพทย์, `params.patientId`) — พร้อมใช้กับ route ข้อมูลผู้ป่วยใน Phase 5.3 (ยังไม่ผูก route ใด)
- **กติกาตอบกลับ:** แพทย์ไม่ approved **409** · ผู้ป่วย/แพทย์ไม่พบ **404** · ObjectId ผิด **400** (body) / **404** (params) · มี active อยู่แล้ว **409** (รวม E11000) · ปิดซ้ำ **409** · ไม่ได้รับมอบหมาย **403** · ไม่มี token **401**
- **ข้อจำกัด:** ยังไม่มี UI (Phase 5.4) และยังไม่มีบัญชี admin ในระบบ (ปัญหา #17) → เส้นทางสำเร็จของ admin ตรวจด้วยการเรียก controller + `req.user` จำลอง บน DB แยก; เส้นทาง 401/403 ตรวจผ่าน HTTP จริง
- **RoleHome (C4–C5):** ข้อความแพทย์เปลี่ยนจาก "จะเปิดใช้งานใน Phase 5" เป็น "อนุมัติแล้ว — ระบบดูแลผู้ป่วยอยู่ระหว่างพัฒนา, จัดการบัญชีที่ Settings"; ข้อความแอดมินตัดคำมั่นเรื่องเมนู Phase 5–6 เป็น "ระบบยังไม่มีเมนูจัดการผู้ใช้อื่น"
- **หลักฐาน:** §7.17 (`V17`)

#### 4.2.17 Phase 5.3 — Backend Clinic Features (Assessment / Recommendation / FollowUp) (2026-12-11)
- **Model ใหม่ 3 ตัว:** `Assessment` (บันทึกการประเมิน), `Recommendation` (คำแนะนำ), `FollowUp` (นัดติดตาม) — ผูก `patient`/`doctor` เป็น `User` และ `assignment`/`assessment` เป็น snapshot เชื่อมโยง (รายละเอียดฟิลด์/index ใน §2.5)
- **Doctor API 12 เส้น** ใต้ `/api/doctor/patients/:patientId/...` — chain `protect` → `requireApprovedDoctor` → `requireAssignedPatient` ทุกเส้น (ผูก middleware ที่สร้างใน 5.2 เป็นครั้งแรก)
- **Patient API 2 เส้น** ใต้ `/api/my/...` — `protect` + `requireRole("user")`, อ่านของตัวเองเท่านั้น; `recommendations` default `active`, `follow-ups` default `pending`; populate เฉพาะ `name` ของแพทย์ (ไม่ส่ง email)
- **กติกาสำคัญ:** แพทย์แก้/ลบได้เฉพาะ record ที่ตัวเองสร้าง (`doctor: req.user._id`) · record ของแพทย์อื่น/ไม่มี → **404** (ไม่เปิดเผยการมีอยู่) · `:patientId` ผิดรูป/ไม่ได้มอบหมาย → **404/403** จาก middleware · `:id` ผิดรูป → **400** · body ผิด/เกิน maxlength → **400** · `assessment` ที่อ้างต้องเป็นของผู้ป่วยรายนั้นและแพทย์คนนั้น ไม่งั้น **400**
- **ค่าเริ่มต้นที่ตกลง (2026-12-11):** แพทย์ **ไม่เห็น** `HealthRecord`/`MedicalHistory` ดิบใน 5.3 · hard delete เฉพาะ record ของตน (FollowUp ใช้ `cancelled` ได้) · ผู้ป่วยอ่านอย่างเดียว ปิด follow-up เองไม่ได้ · แพทย์เข้าถึงได้เฉพาะตอน assignment ยัง active
- **ไม่แตะ:** route admin, UI/frontend, `requireAssignedPatient` เดิม (ใช้ซ้ำ), ข้อมูลผู้ใช้จริง
- **หลักฐาน:** §7.18 (`V18`)

#### 4.2.18 Doctor UI/UX Redesign — D1–D4 (2026-12-11)

- **ข้อจำกัดที่ยึดตลอดงาน:** ไม่แก้ Backend/API/Database/RBAC · ไม่แสดง 7 สี/BMI/ความดัน/PHQ-9/ST-5 (แพทย์ไม่มี API เข้าถึง) · ไม่สร้างข้อมูลตัวอย่าง · ไม่ติดตั้ง package ใหม่ · แสดงธง "ข้อมูลบางส่วน" เมื่อข้อมูลไม่ครบ
- **D1 Design System:** `src/design/designTokens.js` (ใหม่ — คืน Tailwind class ตาม `darkMode` จาก ThemeContext เพราะโปรเจกต์ไม่ใช้ variant `dark:`) · `src/components/doctor/{DoctorPageHeader,PatientCard,StatePanel}.jsx` + `index.js` (ใหม่) · `src/utils/formatDate.js` (ใหม่ — แยก `formatThaiDate` ออกจาก component เพราะ `react-refresh/only-export-components`) · `Sidebar.jsx` เขียนใหม่ (4 กลุ่มเมนู, เพิ่ม `end` ให้ `/`, `/doctor`, `/admin` แก้ active state ที่ติดทุก subpath; ไม่เพิ่ม/ลบเส้นทาง)
- **D2 Dashboard + My Patients:** `DoctorDashboard.jsx`, `PatientList.jsx` เขียนใหม่ด้วย token/component กลาง · Dashboard มีการ์ดสรุป 3 ใบ (ตัวเลขผู้ป่วยนับจาก API จริงเท่านั้น) + แผง **"ข้อมูลบางส่วน"** ระบุว่ายังไม่มีข้อมูลสรุปการประเมิน/ผลแล็บ/แนวโน้ม · ทุกสถานะใช้ `StatePanel` (loading/empty/error/forbidden) · PatientList ค้นหาด้วย `useMemo` + ปุ่มล้างคำค้นหา
- **D3 Patient Workspace:** ย้าย `AssessmentPanel`/`RecommendationPanel`/`FollowUpPanel` จาก `src/pages/doctor/` ไปเป็น `src/components/doctor/{AssessmentSection,RecommendationSection,FollowUpSection}.jsx` + เพิ่ม `SectionCard`, `StatusBanner` (ใหม่) · `PatientDetail.jsx` ใช้ `DoctorPageHeader` + meta 3 รายการ + tabs แบบ `role="tablist"`/`aria-selected` · **ลบไฟล์ panel เดิม 3 ไฟล์** (ไม่มี import ค้าง) · ตรรกะ CRUD/validation/ConfirmModal/403 เดิมครบทั้งหมด
- **D4 Doctor Profile + Final Checks:** `src/pages/doctor/DoctorProfile.jsx` (ใหม่ — อ่านอย่างเดียวจาก `GET /api/auth/me`, แสดงชื่อ/อีเมล/Role/Doctor Status) · `AppRoutes.jsx` เพิ่ม lazy route `/doctor/profile` ใต้ `DoctorArea` · `Sidebar.jsx` เพิ่มเมนู "Doctor Profile" เฉพาะ role doctor (ได้รับอนุมัติจากเจ้าของให้เพิ่ม route/เมนูนี้ตามแผน D4)
- **ปรับจากผลตรวจภาพจริง:** กริดการ์ดสรุป 4→3 คอลัมน์ (เดิมเว้นช่องว่าง) · ค่าที่ไม่ใช่ตัวเลขลดจาก `text-2xl` เป็น `text-lg` · เส้นคั่นโปรไฟล์เปลี่ยนจาก `divide-y` (สี currentColor) เป็น `border-t` ตาม token · `text.subtle`/`sectionLabel` ใน dark mode ปรับจาก `slate-500` เป็น `slate-400` เพื่อความอ่านง่าย
- **สำรองก่อนแก้:** `src/components/Sidebar.jsx.pre-d1.bak`, `src/components/Sidebar.jsx.pre-d4.bak`, `src/routes/AppRoutes.jsx.pre-d4.bak` (ถูก ignore)
- **ไม่แตะ:** `backend/` ทั้งโฟลเดอร์ (ตรวจ mtime = 0 ไฟล์หลังเริ่ม D4), `package.json`/`package-lock.json` ทั้งสองฝั่ง
- **หลักฐาน:** §7.24 (`V22`)

#### 4.2.19 Doctor UI/UX Structural Redesign — STEP 1–5 (2026-12-12)

- **เป้าหมาย:** ปรับ **โครงสร้าง** หน้าจอแพทย์ให้ใกล้ Hospital Dashboard ในภาพ Reference (Sidebar → Topbar → Welcome → KPI 4 ใบ → Main content 2 คอลัมน์) โดยใช้ข้อมูล/สิทธิ์จริงเท่านั้น · ขอบเขต 4 หน้าแพทย์ (`/doctor`, `/doctor/patients`, `/doctor/patients/:id`, `/doctor/profile`)
- **STEP 1 Audit (ไม่แก้ไฟล์):** ตรวจ `DashboardLayout`, `Sidebar`, `Navbar`, `AppRoutes`, หน้าแพทย์ 4 หน้า, `doctorService`, `designTokens`, `ThemeContext` และ controller ของ backend → สรุปว่า API ให้ได้แค่ `patients` (patientId/name/assignedAt) และรายการ assessments/recommendations/follow-ups **รายผู้ป่วย**; ไม่มี endpoint รวม · เสนอ 4 จุดตัดสินใจ (ได้อนุมัติครบทั้ง 4 ข้อ)
- **STEP 2 Backup:** 7 ไฟล์ → `.pre-redesign.bak` (ตรวจ `cmp` identical) · หลังพยายามเริ่ม STEP 3 ก่อนได้รับอนุมัติ เจ้าของสั่งย้อนกลับ → คืน 3 ไฟล์ (`designTokens.js`, `DoctorDashboard.jsx`, `components/doctor/index.js`) ด้วย MD5 ตรงกันทุกไบต์ + ลบไฟล์ใหม่ 8 ไฟล์ แล้วจด baseline ใหม่: HEAD `d27a4fd`, modified 64, untracked 41, `eslint src` = 20
- **STEP 3 Implementation:**
  - **Topbar แยกเฉพาะแพทย์:** `src/components/doctor/Topbar.jsx` (ใหม่) — ค้นหาผู้ป่วย (ส่ง `?q=` ไปหน้า `/doctor/patients` ซึ่งกรองด้วย `useMemo` เดิม), ปุ่ม theme จาก ThemeContext เดิม, ชื่อ+อวตารแพทย์ลิงก์ไป `/doctor/profile` · `Navbar.jsx` **ไม่ถูกแก้** (ยอมรับว่ามีแถบบน 2 ชั้นตามที่อนุมัติ)
  - **Layout:** `DoctorLayout.jsx` (ใหม่) ครอบ route แพทย์ 4 เส้นด้วย `children` (ไม่ใช้ layout route ซ้อน) + `container` (max 1400px) ใน token
  - **Dashboard:** `DoctorDashboard.jsx` เขียนใหม่ — Welcome + ชื่อแพทย์จาก `/api/auth/me` ผ่าน AuthContext, KPI 4 ใบ (`KpiCard`), แถบ Partial Data, grid `lg:grid-cols-3` (ซ้าย 2 คอลัมน์: Patient Overview + การประเมินล่าสุด / ขวา: การติดตามที่ค้างอยู่ + กิจกรรมล่าสุด + ทางลัด)
  - **การรวมข้อมูล:** `src/hooks/useDoctorOverview.js` (ใหม่) — 1 request `getMyPatients` + ผู้ป่วย **20 รายแรก** × 3 list (`limit=100`) ด้วย `Promise.allSettled`; คำขอที่ล้มเหลวทำให้ตัวเลขนั้นเป็น `—` (ไม่ใช่ 0) และขึ้นธง "ข้อมูลบางส่วน"; ถ้ามีผู้ป่วย > 20 แสดงข้อความ "นับจาก 20 รายแรก จากทั้งหมด N ราย"
  - **My Patients:** `PatientList.jsx` — การ์ดนับจำนวน + toolbar (search/refresh), `PatientTable` (ตาราง desktop / การ์ด mobile), อ่านค่าเริ่มต้นจาก `?q=`
  - **Patient Workspace:** เพิ่มแท็บ **Overview** (`OverviewSection.jsx`, ใหม่ — นับจาก 3 API ของผู้ป่วยรายนั้น + แจ้ง "Patient health information is not currently available to doctors.") เป็นแท็บแรก; คง 3 แท็บเดิมและ CRUD/validation/ConfirmModal เดิมทั้งหมด
  - **Doctor Profile:** ไม่แก้ (`DoctorProfile.jsx` เดิม)
  - `components/doctor/index.js` เพิ่ม export 7 ตัว · `designTokens.js` เพิ่ม `container`, `topbar`, `sectionTitle`, `kpiValue`, `panel` (ไม่ลบของเดิม)
- **ไม่แตะ:** `Sidebar.jsx`, `Navbar.jsx`, `DashboardLayout.jsx`, หน้า Patient/Admin, `backend/` (ตรวจ mtime = 0 ไฟล์), `package.json`/`package-lock.json` · ไม่มีข้อมูลสุขภาพ 7 สี/BMI/ความดัน/PHQ-9/ST-5 และไม่มี Mock Data
- **หลักฐาน:** §7.25 (`V23`)

#### 4.2.20 Doctor Sidebar แบบ Nolito — Icon Rail + Main Panel (2026-12-12)

- **เป้าหมาย:** ปรับ **Sidebar เฉพาะ role doctor** ให้ใกล้ Nolito Dashboard — Expanded / Collapsed / Icon Rail / Main Panel / Mobile Drawer · ไม่แตะ Sidebar ของ patient/admin
- **แนวทาง C (อนุมัติแล้ว):** `Sidebar.jsx` เพิ่ม early return เมื่อ `user?.role === "doctor"` → `<DoctorSidebar onClose={onClose} />`; JSX เดิมของ patient/admin ไม่ถูกแก้แม้แต่บรรทัดเดียว
- **ไฟล์ใหม่ (2):**
  - `src/components/doctor/DoctorSidebar.jsx` (10,229 B) — `<aside>` = Icon Rail (`hidden md:flex w-16`, 4 ไอคอน + tooltip) + Main Panel (`w-64`, header/ค้นหา/กลุ่มเมนู/ชิปโปรไฟล์) + backdrop มือถือ
  - `src/components/doctor/doctorNav.js` (1,918 B) — `doctorMenuSections` (4 เมนู: `/doctor`, `/doctor/patients`, `/doctor/profile`, `/settings`), `doctorMenuItems`, `isDoctorMenuItemActive`, `filterDoctorMenu` (ไอคอนเก็บเป็น component ไม่ใช่ JSX)
- **ไฟล์แก้ (3):** `Sidebar.jsx` (import + early return เท่านั้น), `designTokens.js` (+6 token ท้ายไฟล์: `doctorShell`, `doctorRail`, `doctorPanel`, `doctorNav`, `doctorRailIndicator`, `doctorTooltip` — `nav`/`field`/`focusRing` เดิมไม่แตะ), `components/doctor/index.js` (+1 export)
- **พฤติกรรม:**
  - **ยุบ/ขยาย:** ปุ่ม `«`/`»` — panel `w-64` → `md:w-0 md:opacity-0 md:pointer-events-none`, จำสถานะด้วย `localStorage["doctorSidebarCollapsed"]` (คีย์ของแพทย์เท่านั้น ไม่กระทบ role อื่น)
  - **Active state:** helper ของเราเอง + `<Link>` (ไม่ใช้ `NavLink`) — `/doctor` ตรงเป๊ะ, `/doctor/patients` active ต่อใน `/doctor/patients/:id`; active ทั้ง rail และ panel (`aria-current="page"`), สีพื้นฟ้าอ่อนผ่าน `doctorNav` (ไม่เปลี่ยน `nav.active` เดิมที่ใช้ร่วม patient/admin)
  - **ค้นหา:** `#doctor-menu-search` กรองเฉพาะ **ชื่อเมนูแพทย์** (ไม่ค้นเนื้อหาหน้า) · ไม่พบ → "ไม่พบเมนูที่ค้นหา" · rail ยังคง 4 ไอคอน
  - **Tooltip:** CSS `group-hover`/`group-focus-visible` (ไม่เพิ่มไลบรารี) และแสดง **เฉพาะตอนยุบ** (ตอนขยายมีชื่อเมนูในแผงแล้ว)
  - **Mobile Drawer:** panel แสดงเต็มที่ `<768` (ไม่ขึ้นกับสถานะยุบ) + ปุ่ม X และ backdrop คลิกเพื่อปิด; backdrop อยู่ในตัวห่อ `fixed` ของ `DashboardLayout` จึงเลื่อนออกจอไปพร้อม drawer
- **ไม่แตะ:** `Navbar.jsx`, `DashboardLayout.jsx`, `AppRoutes.jsx`, Sidebar/หน้า Patient/Admin, `backend/`, `package.json`, `package-lock.json` · ไม่มี URL หรือ route ใหม่
- **ทดสอบ (STEP 4):** matrix 30 เคส (5 path × 375/768/1440 × light/dark) = ไม่มี horizontal overflow, rail 4 ไอคอนทุกขนาด, ธีมตรง · collapsed 256 → 0 px และคงอยู่หลัง reload · drawer left −257 → 0, backdrop เป็น element บนสุด, คลิกนอก/X ปิดได้ · active state ถูกทั้ง 5 path · patient (256 px, 11 ลิงก์) และ admin (256 px, 4 ลิงก์) ไม่เปลี่ยน · console error 0
- **ข้อจำกัดที่ยังเปิดอยู่:** ที่ 768 px rail+panel กิน 321 px ของจอ ทำให้เนื้อหาหลักเหลือ ~447 px (ไม่ overflow แต่แน่น) · backdrop เริ่มที่ y = 64 px (ใต้ Navbar) เพราะอยู่ในตัวห่อ `top-16` — ถ้าต้องการคลุมทั้งจอต้องแก้ `DashboardLayout.jsx` (ยังไม่อนุมัติ) · ยังไม่ทดสอบบนอุปกรณ์จริง/คลิกด้วยมือ
- **แก้ตามคำสั่งเจ้าของ (2026-12-12, หลัง STEP 5):** ลบชิปโปรไฟล์ (อวตาร + ชื่อแพทย์ + ลิงก์ `/doctor/profile`) ที่อยู่ด้านขวาของช่องค้นหาใน `components/doctor/Topbar.jsx` — แถบบนแพทย์เหลือเฉพาะช่องค้นหา (เข้าดูโปรไฟล์ได้ทางเมนู Sidebar) · สำรอง `Topbar.jsx.pre-noprofile.bak` (MD5 `a53568cbbe4a869cde1408f715ceb8a6`) · lint ไฟล์ = 0, build ผ่าน (668 ms) · **ตรวจด้วยภาพหน้าจอแล้ว (2026-12-12, login บัญชี `s8.doctor` จริงไว้ `phd_phase54_test`):** แถบบนแพทย์มีเฉพาะช่องค้นหา ไม่มีชิปโปรไฟล์ · หน้า `/doctor`, `/doctor/patients`, `/doctor/patients/:id`, `/doctor/profile` เรนเดอร์ได้ ข้อมูลมาจาก DB จริง · ด้านขวาของแถบบนสุดยังเป็น Navbar เดิมของแอป (Welcome + Logout) ซึ่งอยู่นอก `components/doctor/Topbar.jsx` · ไม่มี horizontal overflow ที่ 1440/375 · console error = 0 · ไม่มีบัญชี patient เข้าพื้นที่แพทย์ได้ (เด้งไป `/login`)
- **หลักฐาน:** §7.26 (`V24`)

#### 4.2.21 Login & Register — Modern Healthcare SaaS UI, Split Screen (2026-12-12)

- **เป้าหมาย:** ออกแบบหน้า Login/Register ใหม่แบบ Split Screen (แบรนด์ซ้าย + ฟอร์มขวา) ให้เข้ากับ Dashboard เดิม โดย **ไม่แตะ Authentication, API, DB, Role System**
- **STEP 1 Audit (ไม่แก้ไฟล์):** พบว่า `Login.jsx`/`Register.jsx` เป็นฟอร์มเดี่ยว `Card` ข้อความ hardcode อังกฤษ · `AuthContext.login()` คืน `true/false` เท่านั้น (กลืนข้อความ error จาก backend) · `Register.jsx` ยิง `axios.post` ตรงไป `/api/auth/register` และไม่ใช้ token ที่ตอบกลับ · backend บังคับ `role: "user"` เองอยู่แล้ว · **i18n ไม่มีคีย์ auth เลย** · หน้า public ไม่มีตัวสลับภาษา/ธีม (มีเฉพาะ `Settings`/`Navbar`) · ไม่มี `remember me` และไม่มี API ลืมรหัสผ่าน
- **แนวทางที่อนุมัติ:** Split Screen + ภาพประกอบ SVG เขียนเอง (ไม่เพิ่ม dependency) + เพิ่มคีย์ `auth.*` ใน i18n เดิม · ตัด Remember me / Forgot password / Google-Apple ออกเพราะระบบไม่รองรับ
- **สำรอง:** 4 ไฟล์ `.pre-authui.bak` (`Login.jsx` 3,125 B, `Register.jsx` 3,184 B, `locales/en.js` 4,297 B, `locales/th.js` 7,384 B) — `cmp` identical
- **ไฟล์ใหม่ (5):** `src/components/auth/{AuthLayout,BrandPanel,AuthField,HealthcareIllustration}.jsx` + `index.js`
  - `AuthLayout` — Desktop ≥1024: แบรนด์ซ้าย 46% + ฟอร์มขวา; <1024: แนวตั้ง มีแบรนด์ย่อบนสุด · ปุ่มสลับภาษา TH/EN และปุ่มธีมมุมขวาบน ใช้ `LanguageContext`/`ThemeContext` เดิม
  - `BrandPanel` — โลโก้ 🏥 + ชื่อ "Personal Health Dashboard" (เหมือน Navbar), headline, คำอธิบาย, จุดเด่น 3 ข้อ, ภาพประกอบ
  - `AuthField` — label + ไอคอนนำหน้า + ปุ่มแสดง/ซ่อนรหัสผ่าน (`aria-pressed`, `aria-label`) + hint; **ไม่แก้ `components/ui/Input.jsx`** (ใช้ร่วมหลายหน้า)
  - `HealthcareIllustration` — SVG เขียนเอง (`role="presentation"`), ไม่มีภาพ/ฟอนต์ภายนอก
- **ไฟล์แก้ (4):** `src/pages/Login.jsx`, `src/pages/Register.jsx` (เขียนใหม่ทั้งคู่), `src/locales/en.js`, `src/locales/th.js` (+คีย์ `auth.*` ~50 คีย์ทั้งสองภาษา)
- **สิ่งที่คงเดิม 100%:** `AuthContext`, `ThemeContext`, `LanguageContext`, `axios` endpoint และ payload เดิม, การเก็บ token ใน `localStorage`, `navigate("/")` หลัง login, การแสดง loading/error, ข้อความ validation เดิม (แปลงเป็น i18n), ไม่ส่ง `role` จากหน้าจอ
- **เพิ่มใหม่ (UI เท่านั้น):** ช่อง **Confirm Password** (ตรวจฝั่งหน้าจอ 2 กรณี: ไม่ตรงกัน / ฟิลด์ว่าง) · hint "อย่างน้อย 6 ตัวอักษร" · **แสดงข้อความสมัครสำเร็จในหน้าแทน `alert()`** (เจ้าของอนุมัติ) แล้วพาไป `/login` หลัง 1.6 วินาที พร้อมแบนเนอร์ "บัญชีพร้อมแล้ว" ที่หน้า Login
- **ผลทดสอบ UI (headless Chrome + CDP):** 1440/768/375 × light/dark × TH/EN — แบรนด์ซ้ายกว้าง 720 px ที่ 1440, ฟอร์ม 374 px, ไม่มี horizontal overflow ทุกขนาด (`scrollWidth - innerWidth = 0`), input/ปุ่มสูง 44 px บนมือถือ, ธีมสลับจริง (`dark` class + bg `rgb(9,9,11)`), ภาษาเปลี่ยนจริงทั้งหน้าและ `html.lang`, ปุ่มตาของ password เปลี่ยน `type` เป็น `text` และกลับได้, client-side validation แสดงถูก, สถานะ error (บล็อกเครือข่าย) แสดงกล่องแดง + ปุ่มกลับมาใช้งานได้, **0 console error**
- **ข้อจำกัดที่ยังเหลือ:** ❗ **ทดสอบ API จริงยังไม่ได้** — backend (`:5000`) เชื่อม MongoDB Atlas ไม่ได้ ("IP ที่ใช้อยู่ไม่อยู่ใน whitelist") → login จริง, สมัครสมาชิกใหม่, อีเมลซ้ำ, และ role ของบัญชีใหม่ ยังไม่ได้ยืนยัน · ไม่ได้ทดสอบ Safari/Firefox, screen reader, keyboard-only · ที่ 768 px หน้าเป็นแนวตั้ง (ไม่ split) ตาม breakpoint `lg` (1024)
- **หมายเหตุสภาพแวดล้อม:** ระหว่างทดสอบ backend ของผู้ใช้หยุดทำงานหลังพยายามเชื่อม DB (nodemon "app crashed") — ต้อง whitelist IP ปัจจุบันใน Atlas แล้วสตาร์ท backend ใหม่ · ไม่มีการเขียน/ลบข้อมูลใดใน DB

#### 4.2.22 D1 — Doctor Health API (แพทย์อ่านข้อมูลสุขภาพผู้ป่วย) (2026-12-12)

- **เป้าหมาย:** ให้แพทย์อ่านน้ำหนัก BMI ความดัน น้ำตาล ชีพจร และ PHQ-9/ST-5/Mood ของผู้ป่วยที่ได้รับมอบหมาย โดย **ไม่แตะ Schema, Auth, JWT และ Role System**
- **API ใหม่ 2 รายการ (อ่านเท่านั้น):**
  - `GET /api/doctor/patients/:patientId/health-records?limit=100` → `{ patientId, count, limit, records[] }` เรียง `date` ขึ้น
  - `GET /api/doctor/patients/:patientId/mental-health?limit=100` → `{ patientId, count, limit, records[] }` เรียง `date` ลง
  - `limit` รับ 1–500 (ค่าเริ่มต้น 100) · `select` เฉพาะฟิลด์ที่แพทย์ต้องใช้ ไม่ส่ง `user`, `__v`
- **Middleware เดิมทุกตัว:** `protect` + `requireApprovedDoctor` + `requireAssignedPatient` (ตรวจ assignment `status:"active"` ทุกคำขอ) — ประกาศที่ `doctorClinicRouter` ใน `clinicRoutes.js` ตามแบบ endpoint เดิมของ 5.3
- **ไฟล์แก้ (3 backend):** `controllers/healthController.js` (+`getPatientHealthRecords`), `controllers/mentalHealthController.js` (+`getPatientMentalHealthRecords`), `routes/clinicRoutes.js` (+2 GET) — ฟังก์ชันเดิมของผู้ป่วยไม่ถูกแก้
- **ไฟล์แก้ (4 frontend) + ใหม่ (1):** `services/doctorService.js` (+`getPatientHealthRecords`, `getPatientMentalHealth`), `components/doctor/HealthVitalsSection.jsx` (ใหม่: การ์ดข้อมูลสุขภาพล่าสุด 5 ค่า + ประวัติ 5 รายการ + การ์ดสุขภาพจิต), `components/doctor/OverviewSection.jsx` (แทนการ์ด "Patient health information is not currently available to doctors."), `components/doctor/index.js` (+1 export), `pages/doctor/PatientDetail.jsx` (ชิป "ข้อมูลสุขภาพผู้ป่วย — อ่านเท่านั้น" + คำบรรยาย)
- **ไม่ทำ:** ไม่มี endpoint เขียน/แก้ข้อมูลสุขภาพแทนผู้ป่วย · ไม่แก้ Model/Index/DB Schema · ไม่แก้ `healthRoutes.js`/`mentalHealthRoutes.js` (ยังล็อก `requireRole("user")`) · ไม่เพิ่ม dependency · ไม่ commit/push
- **ทดสอบ API จริง (2026-12-12):** 200 สำหรับแพทย์ · 401 ไม่มี token · 403 ผู้ป่วยเรียกเส้นทางแพทย์ · 403 แพทย์กับผู้ป่วยที่ไม่ได้รับมอบหมาย · 404 id ผิดรูป · **ended → 403, restore → 200** · จำนวนข้อมูลตรงกับที่ผู้ป่วยเห็น (3 สุขภาพ / 2 สุขภาพจิต)
- **ทดสอบ Frontend จริง:** `/doctor/patients/:id` แสดงข้อมูลจริงจาก DB, `overflowX = 0` ที่ 1440/768/375, **0 console error**
- **ข้อจำกัด:** ที่ 375 px มีแถบเทาของ backdrop Sidebar ทับพื้นที่ด้านซ้าย (วัดได้ครอบ 0–118 px) — เป็นพฤติกรรมเดิมของ Sidebar ไม่ใช่ของ D1 และอยู่ในขอบเขต D5

#### 4.2.23 D2 — KPI แดชบอร์ดแพทย์นับถูกต้อง (Aggregation ฝั่งเซิร์ฟเวอร์) (2026-12-12)

- **ปัญหาเดิม:** `useDoctorOverview` ยิงคำขอ 3 ตัว × ผู้ป่วยสูงสุด 20 ราย (สูงสุด 60 คำขอ) แล้วเอา "ความยาวของรายการที่โหลดได้" มาเป็น KPI → ตัวเลขขาดเมื่อผู้ป่วยเกิน 20 ราย หรือเกิน 100 แถวต่อผู้ป่วย
- **API ใหม่ 1 ตัว:** `GET /api/doctor/overview` (`controllers/doctorOverviewController.js` + mount ใน `assignmentRoutes.js` `doctorRouter`)
  - `protect` + `requireApprovedDoctor` เดิม · ไม่มี param ผู้ป่วย จึงไม่มี IDOR
  - คืน `counts: { patients, assessments, pendingFollowUps, activeRecommendations }` จากการนับของ MongoDB
  - คืนรายการสำหรับแสดงผลเท่านั้น: `recentAssessments` (5) · `pendingFollowUps` (5, เรียง `dueDate` ขึ้น) · `recentFollowUps` (10, เรียง `updatedAt` ลง) — ทุกรายการมี `patientId`/`patientName`
- **นิยาม KPI (อนุมัติแล้ว):** ทุกตัวนับเฉพาะคู่ (แพทย์คนนี้, ผู้ป่วยที่ assignment `active` และบัญชีผู้ป่วยยังมีอยู่)
  - ผู้ป่วยของฉัน = `DoctorPatientAssignment{doctor,status:"active"}` ที่ `User` ยังอยู่
  - การประเมินของฉัน = `Assessment{doctor, patient ∈ ขอบเขต}`
  - การติดตามที่ค้าง = `FollowUp{doctor,status:"pending", patient ∈ ขอบเขต}`
  - คำแนะนำที่ใช้งานอยู่ = `Recommendation{doctor,status:"active", patient ∈ ขอบเขต}`
- **Frontend:** `useDoctorOverview` เรียก 2 คำขอแบบขนาน (`getMyPatients` + `getDoctorOverview`) · คงชื่อตัวแปรเดิม (`patients/assessments/followUps`) เพิ่ม `activities` และ `counts` · `DoctorDashboard` ใช้ `counts` เป็นค่า KPI และลบหมายเหตุ "นับจากผู้ป่วย 20 รายแรก"
- **ไฟล์ใหม่:** `backend/controllers/doctorOverviewController.js` · **ไฟล์แก้ (5):** `assignmentRoutes.js`, `services/doctorService.js`, `hooks/useDoctorOverview.js`, `pages/doctor/DoctorDashboard.jsx`, `PROJECT.md`
- **ไม่ทำ:** ไม่แก้ Model/Schema/Index, ไม่แตะ endpoint เดิม, ไม่เพิ่ม dependency, ไม่เปลี่ยน UI layout
- **ผลทดสอบ:** API ตรงกับ DB ทุกช่อง (1/2/1/2) · ended → 0 ทุกช่อง, restore → กลับมา · 401/403 ถูกต้อง · UI 1440/375/dark แสดง 1/2/1/2 ไม่มีข้อความ "รายแรก" · 0 console error · คำขอต่อการโหลดลดจาก 61 → 2

### 4.3 🟡 In Progress

| งาน | สถานะปัจจุบัน | สิ่งที่เหลือ |
|---|---|---|
| Phase 5 — ฟีเจอร์แพทย์ | 5.1 เสร็จครบ; 5.2–5.3 backend เสร็จ (E2E 32/32 ทั้งสองรอบ บน DB แยก); 5.4 เสร็จครบ S3–S11 + Doctor UI/UX Redesign D1–D4 (V22) + Structural Redesign STEP 1–5 (ทดสอบเบราว์เซอร์ 24/24, V23) | ไม่มี — เหลือ Phase 6 และปัญหา #3/#5/#6/#7/#10/#12/#13/#15 |
| การทดสอบ UI ตามบทบาทด้วยมือ | ✅ ทดสอบ 3 roles ด้วย headless Chrome บน DB แยก (V19 33/33; V22 24/24 + role checks) | ยังไม่ได้ทดสอบด้วยบัญชีจริงของผู้ใช้ |
| E2E ของ API สุขภาพ 20 endpoint | ยังไม่ทดสอบ (มีเฉพาะ `/api/health` ใน E2E เดิม) | ต้องได้วิธี DB ทดสอบก่อน |
| เอกสาร | `PROJECT.md` เป็นแหล่งข้อมูลหลักไฟล์เดียวแล้ว | ไม่มี — ลบเอกสารเดิม 3 ไฟล์แล้ว 2026-12-07 (§3.5) |

### 4.4 ⬜/⛔ ที่ยังไม่เสร็จ
สรุปสั้น: Phase 5.4 ✅ เสร็จครบ (S3–S11 + Doctor UI/UX D1–D4), Phase 6 (⛔ ติดการเลือกวิธี DB + `supertest`), ปัญหา #3/#5/#6/#7/#10/#12/#13/#15 (⬜) — รายละเอียดครบใน §6

### 4.5 สถานะ Git / Working tree (ตรวจจริง 2026-12-12)

| รายการ | ค่า |
|---|---|
| Branch / HEAD | `portfolio` / `d27a4fd "Add portfolio README"` |
| จำนวน commit | 3 (ไม่มี tag/release) |
| Tracked modified | **64 ไฟล์** (63 เดิม + `README.md` จากการแก้ R1–R3) |
| Untracked (ไม่รวม `.bak`/`.backup`) | **42 รายการ** — 38 เดิม + `src/hooks/` (งาน Structural Redesign 2026-12-12; ไฟล์ใน `src/components/doctor/` เพิ่มแต่ยังเป็นรายการเดิม) |
| Commit / Push | **ไม่มี** — รออนุญาตตามข้อตกลงข้อ 9 |
| ไฟล์สำรอง | **82 ไฟล์ ≈ 1.2 MB** (นับด้วย `find . -name '*.bak'`) — รวม `.pre-d1.bak` 1 และ `.pre-d4.bak` 2 จากงานนี้; ถูก ignore ทั้งหมด |

**ลักษณะงานที่ยังไม่ commit (สะสมจากงานก่อนหน้า + Phase 3–5.3 + งานเอกสาร 2026-12-07/10/11) — ตรวจนับจาก `git status` 2026-12-11 รวม 64 ไฟล์:**
- Root: `.gitignore`, `README.md`, `vite.config.js` (3)
- Backend: `controllers/` 6, `models/` 5, `routes/` 6, `server.js`, `package.json`, `package-lock.json` (20)
- Frontend: `App.jsx`, `components/` 12 + `ui/` 3, `context/` 7, `pages/` 10, `routes/` 2, `services/` 3, `utils/` 3 (41)
- Untracked (30): `PROJECT.md`, `Videos.lnk`, `backend/.env.example`, `backend/controllers/assignmentController.js`, `backend/controllers/doctorController.js`, `backend/controllers/doctorApplicationController.js`, `backend/middleware/assignmentMiddleware.js`, `backend/middleware/rateLimitMiddleware.js`, `backend/middleware/rbacMiddleware.js`, `backend/models/DoctorPatientAssignment.js`, `backend/routes/assignmentRoutes.js`, `backend/routes/doctorApplicationRoutes.js`, `src/components/ErrorBoundary.jsx`, `src/components/ui/ConfirmModal.jsx`, `src/context/LanguageContext.jsx`, `src/context/PatientDataProviders.jsx`, `src/locales/`, `src/pages/DoctorApplication.jsx`, `src/pages/Forbidden.jsx`, `src/pages/RoleHome.jsx`, `src/pages/admin/`, `src/services/doctorService.js`, `src/utils/moodLabel.js`, `backend/controllers/assessmentController.js`, `backend/controllers/followUpController.js`, `backend/controllers/recommendationController.js`, `backend/models/Assessment.js`, `backend/models/FollowUp.js`, `backend/models/Recommendation.js`, `backend/routes/clinicRoutes.js`

### 4.6 ไฟล์ที่สร้างใหม่ (inventory)

| ไฟล์ | วัตถุประสงค์ | Session |
|---|---|---|
| `PROJECT_CONTEXT.md` | บริบทถาวร (เดิม) — **ลบแล้ว 2026-12-07** (เหลือ `.bak`) | 2026-11-26 |
| `PROJECT_PROGRESS.md` | สถานะความคืบหน้า (เดิม) — **ลบแล้ว 2026-12-07** (เหลือ `.bak`) | 2026-11-26 |
| `CHANGELOG.md` | ประวัติการเปลี่ยนแปลง (เดิม) — **ลบแล้ว 2026-12-07** (เหลือ `.bak`) | 2026-11-26 |
| `backend/.env.example` | template ค่า env (ค่าปลอมเท่านั้น) | 2026-12-01 |
| `backend/middleware/rateLimitMiddleware.js` | `loginLimiter` สำหรับ login | 2026-12-01 |
| `backend/middleware/rbacMiddleware.js` | `requireRole`, `requireApprovedDoctor` | 2026-12-06 |
| `src/context/PatientDataProviders.jsx` | รวม provider ข้อมูลสุขภาพเฉพาะพื้นที่ผู้ป่วย | 2026-12-06 |
| `src/pages/RoleHome.jsx` | หน้าแรกแยกตามบทบาท | 2026-12-06 |
| `src/pages/Forbidden.jsx` | หน้า 403 | 2026-12-06 |
| `backend/controllers/doctorApplicationController.js` | workflow สมัคร/อนุมัติแพทย์ | 2026-12-06 |
| `backend/routes/doctorApplicationRoutes.js` | route ผู้ป่วย + แอดมินของใบสมัครแพทย์ | 2026-12-06 |
| `src/services/doctorService.js` | เรียก API ใบสมัครแพทย์ (ผู้ป่วย + แอดมิน) | 2026-12-06 |
| `src/pages/DoctorApplication.jsx` | หน้าสมัครแพทย์ของผู้ป่วย | 2026-12-06 |
| `src/pages/admin/DoctorApplications.jsx` | หน้าอนุมัติใบสมัครแพทย์ของแอดมิน | 2026-12-06 |
| `backend/models/DoctorPatientAssignment.js` | assignment แพทย์–ผู้ป่วย (active 1 คน/ผู้ป่วย + ประวัติ) | 2026-12-10 |
| `backend/controllers/assignmentController.js` | admin list/assign/end | 2026-12-10 |
| `backend/controllers/doctorController.js` | `GET /api/doctor/patients` (เฉพาะ id/name/assignedAt) | 2026-12-10 |
| `backend/middleware/assignmentMiddleware.js` | `requireAssignedPatient` (กัน IDOR, ยังไม่ผูก route) | 2026-12-10 |
| `backend/routes/assignmentRoutes.js` | router admin + doctor | 2026-12-10 |
| `backend/models/Assessment.js` | บันทึกการประเมินของผู้ป่วย | 2026-12-11 |
| `backend/models/Recommendation.js` | คำแนะนำจากแพทย์ | 2026-12-11 |
| `backend/models/FollowUp.js` | นัดติดตาม | 2026-12-11 |
| `backend/controllers/assessmentController.js` | CRUD assessment ฝั่งแพทย์ | 2026-12-11 |
| `backend/controllers/recommendationController.js` | CRUD recommendation + อ่านของผู้ป่วย | 2026-12-11 |
| `backend/controllers/followUpController.js` | CRUD follow-up + อ่านของผู้ป่วย | 2026-12-11 |
| `backend/routes/clinicRoutes.js` | router doctor (clinic) + `/api/my` | 2026-12-11 |
| `src/components/ErrorBoundary.jsx` | กันหน้าจอขาว + fallback UI ภาษาไทย | 2026-12-06 |
| `PROJECT.md` | เอกสารหลักไฟล์เดียว (แทน 3 ไฟล์เดิม) | 2026-12-07 |
| `src/design/designTokens.js` | design tokens กลางตาม `darkMode` (surface/text/accent/field/tab/nav ฯลฯ) | 2026-12-11 (D1) |
| `src/components/doctor/DoctorPageHeader.jsx` | header กลางของหน้าแพทย์ + แถบสิทธิ์การเข้าถึง | 2026-12-11 (D1) |
| `src/components/doctor/PatientCard.jsx` | การ์ดผู้ป่วย (ชื่อ + วันที่มอบหมาย เท่านั้น) | 2026-12-11 (D1) |
| `src/components/doctor/StatePanel.jsx` | สถานะ loading/empty/error/forbidden/info | 2026-12-11 (D1) |
| `src/components/doctor/SectionCard.jsx` | เปลือก section ของการประเมิน/คำแนะนำ/การติดตาม | 2026-12-11 (D3) |
| `src/components/doctor/StatusBanner.jsx` | แถบข้อความสำเร็จ/ผิดพลาด | 2026-12-11 (D3) |
| `src/components/doctor/AssessmentSection.jsx` | CRUD การประเมิน (ย้ายจาก `pages/doctor/AssessmentPanel.jsx`) | 2026-12-11 (D3) |
| `src/components/doctor/RecommendationSection.jsx` | CRUD คำแนะนำ + ตัวกรองสถานะ (ย้ายจาก `pages/doctor/RecommendationPanel.jsx`) | 2026-12-11 (D3) |
| `src/components/doctor/FollowUpSection.jsx` | CRUD/เปลี่ยนสถานะการติดตาม (ย้ายจาก `pages/doctor/FollowUpPanel.jsx`) | 2026-12-11 (D3) |
| `src/pages/doctor/DoctorProfile.jsx` | โปรไฟล์แพทย์อ่านอย่างเดียวจาก `/api/auth/me` | 2026-12-11 (D4) |
| `src/utils/formatDate.js` | `formatThaiDate` ใช้ร่วมกันในหน้าแพทย์ | 2026-12-11 (D1) |
| `src/components/doctor/Topbar.jsx` | แถบบนเฉพาะแพทย์: ค้นหาผู้ป่วย + theme + ชื่อ/อวตาร | 2026-12-12 |
| `src/components/doctor/DoctorLayout.jsx` | ครอบ route แพทย์: Topbar + container 1400px | 2026-12-12 |
| `src/components/doctor/KpiCard.jsx` | การ์ด KPI 4 ใบ (loading/error ≠ 0) | 2026-12-12 |
| `src/components/doctor/PanelCard.jsx` | การ์ด panel หัวข้อ + action + เนื้อหา | 2026-12-12 |
| `src/components/doctor/ActivityList.jsx` | รายการประเมิน/ติดตาม/กิจกรรมแบบแถว | 2026-12-12 |
| `src/components/doctor/PatientTable.jsx` | ตารางผู้ป่วย desktop + การ์ด mobile | 2026-12-12 |
| `src/components/doctor/OverviewSection.jsx` | แท็บ Overview ของเวิร์กสเปซผู้ป่วย | 2026-12-12 |
| `src/hooks/useDoctorOverview.js` | รวมข้อมูลแพทย์ 20 รายแรกด้วย `Promise.allSettled` | 2026-12-12 |

> ไฟล์ใหม่อื่นที่มาก่อน Session 2026-11-26 (เช่น `src/components/ui/ConfirmModal.jsx`, `src/context/LanguageContext.jsx`, `src/locales/`, `src/utils/moodLabel.js`) ปรากฏในรายการ untracked §4.5

---

### 4.7 Database Configuration — สถานะปัจจุบัน (2026-12-12)

| รายการ | สถานะ |
|---|---|
| `backend/.env` (ใช้งานอยู่) | ชี้ DB **`phd_phase54_test`** — ยัง**ไม่**คืนค่า (เจ้าของยังไม่อนุมัติ) |
| `backend/.env.pre-view.bak` (292 B) | เก็บไว้เป็นตัวคืนค่า ชี้ DB `personal_health_dashboard` — **ห้ามแก้/ลบ** |
| ความต่างของสองไฟล์ | ต่างกันเฉพาะชื่อ DB ท้าย `MONGO_URI` ( `PORT`/`JWT_SECRET` เหมือนกัน) — ตรวจแบบปิดค่า credential |
| DB หลัก | `personal_health_dashboard` (ไม่มี admin/doctor จริงในนั้น) |
| การ migrate / ลบข้อมูล | **ไม่มี** — ไม่มีข้อมูลถูกย้ายหรือลบใน DB ใด |
| บัญชีที่สร้าง | **ไม่มี** — ไม่มี admin/doctor ใหม่ใน DB หลัก |

**ขั้นตอนคืนค่า (รออนุมัติ ยังไม่ทำ):** `cp backend/.env.pre-restore.bak` (สำรองของเดิม) → `cp backend/.env.pre-view.bak backend/.env` → `cmp` ต้อง identical (292 B) → restart backend → log ต้องขึ้น `Database Name: personal_health_dashboard` → login บัญชีทดสอบ `s8.*` ต้องได้ **401**

**ผลกระทบถ้าคืนค่า:** บัญชีทดสอบ `s8.doctor`/`s8.patient`/`s8.admin` ใช้ไม่ได้อีก (อยู่เฉพาะ DB ทดสอบ) → ทดสอบหน้าแพทย์ต่อต้องใช้บัญชีจริงของผู้ใช้ หรือได้อนุมัติสร้างบัญชีใหม่ใน DB จริง (แยกคำสั่ง)

---

## 5. Changelog

> รูปแบบเวลา: **SEAST (GMT+7)** · ใหม่สุดอยู่บนสุด · ทุก entry: ไม่มี commit/push เว้นแต่ระบุ
> ตัวเลขผลทดสอบอยู่ใน §7 (อ้างรหัส `V<n>`) — ที่นี่บันทึกว่า **เปลี่ยนอะไร ทำไม ไฟล์ไหน และสำรองอะไร**

### 5.1l [2026-12-19] D5 All-in-One Doctor Dashboard, D6 Doctor Profile & UI/UX Polish
- **D5 — Complete Doctor Dashboard (7 Sections):**
  - **Backend (additive, read-only, ไม่แก้ Schema):** ขยาย `GET /api/doctor/overview` เพิ่ม `completedFollowUps`, `followUpStats` (`total`/`completed`/`pending`/`cancelled`/`overdue`), `assessmentTrend` (6 เดือน), `latestHealthByPatient` และเพิ่ม `GET /api/doctor/follow-ups?month=YYYY-MM` (`backend/controllers/doctorOverviewController.js`, `backend/routes/assignmentRoutes.js`)
  - **Frontend ใหม่ (6):** `PatientHealthStatusChart.jsx` (Donut with center text + ปิงปอง 7 สีจาก `pingpongRule.js`), `PhysicalHealthAnalytics.jsx` (Biaxial `ComposedChart` Weight/BMI, Gradient `AreaChart` ความดัน SBP/DBP และน้ำตาลแยกชนิด), `MentalHealthAnalytics.jsx` (Gradient `AreaChart` แยก PHQ-9 / ST-5), `ClinicalWorkflowAnalytics.jsx`, `FollowUpCalendar.jsx` (ปฏิทินรายเดือน + agenda แผงขวา), `useSelectedPatientTrends.js` + `doctorDemoData.js` (ปุ่ม Demo Preview แบบ opt-in)
- **D6 — Doctor Profile UI Redesign:** ปรับ `src/pages/doctor/DoctorProfile.jsx` เป็น Modern Medical Card (Profile Header + Personal Info + Account/Verification Info เฉพาะฟิลด์จริงจาก `GET /api/auth/me`) + รองรับ TH/EN เต็มรูปแบบ
- **UI/UX & Navigation Polish:**
  - เพิ่ม Uiverse.io components พร้อมเครดิต MIT: `ThemeSwitch` (Navbar/AuthLayout), `ToggleSwitch` (Settings), Wave `Loading` (`Loading.jsx`/`StatePanel.jsx`)
  - ย้ายปุ่ม `Logout` จาก Header (`Navbar.jsx`) ไปไว้ในการ์ดโปรไฟล์ใน `Sidebar.jsx` และ `DoctorSidebar.jsx` + เพิ่มปุ่มสลับภาษา `TH | EN` บน Header
  - เชื่อม `useLanguage()` ให้ `Navbar`, `Sidebar`, `DoctorSidebar`, `DoctorDashboard`, `DoctorProfile`
  - ปรับขนาดฟอนต์เป็นเลขคู่ทั้งระบบ, ซ่อน `Topbar` ช่องค้นหาใน `DoctorLayout.jsx`, และแก้ Sidebar กระตุกด้วย `ResponsiveContainer debounce={200}` + `transition-[width,opacity] duration-200`
- **Git & Cleanup:** เพิ่ม `Videos.lnk`, `reference/`, `.agents/`, `skills-lock.json` ใน `.gitignore` · แตก branch `feat/rbac-doctor-dashboard` และ commit checkpoint แล้ว · ลบไฟล์ `.bak`/`.backup` เก่าทั้งหมด (**คง `backend/.env.pre-view.bak` ไว้**)
- **ตรวจสอบ:** `node --check` ผ่าน · `eslint` ผ่าน 0 error ทุกไฟล์ที่สร้าง/แก้ · `npm run build` ผ่าน

### 5.1k [2026-12-12] D2 — KPI แดชบอร์ดแพทย์นับถูกต้อง
- **ทำไม:** KPI เดิมนับจากรายการที่โหลดได้ (ผู้ป่วย 20 รายแรก, 100 แถวต่อผู้ป่วย) ทำให้ตัวเลขขาด และยิงถึง 61 คำขอ
- **API ใหม่:** `GET /api/doctor/overview` — นับด้วย `countDocuments` ฝั่งเซิร์ฟเวอร์ + คืนรายการล่าสุดสำหรับแสดงผล
- **นิยาม KPI:** ดู §4.2.23 (นับเฉพาะแพทย์คนนี้ + ผู้ป่วย assignment `active`)
- **สำรอง:** 4 ไฟล์ `.pre-doctor-d2.bak`
- **ไฟล์ใหม่:** `backend/controllers/doctorOverviewController.js`
- **ไฟล์แก้:** `assignmentRoutes.js`, `doctorService.js`, `useDoctorOverview.js`, `DoctorDashboard.jsx`
- **ไม่ทำ:** ไม่แก้ Schema/Model, ไม่เปลี่ยน UI layout, ไม่เพิ่ม dependency, ไม่ commit/push
- **ทดสอบ:** ตัวเลข API = DB (1/2/1/2) · ended→0/restore→เดิม · 401/403 ผ่าน · UI 1440/375/dark ไม่มี overflow, 0 console error · `eslint src` = 20 (= baseline) · build ผ่าน
- **หลักฐาน:** `V27` (§7.29), §4.2.23

### 5.1j [2026-12-12] D1 — Doctor Health API (แพทย์อ่านข้อมูลสุขภาพผู้ป่วย)
- **ทำไม:** แพทย์เห็นเฉพาะบันทึกที่ตัวเองสร้าง หน้าภาพรวมเคยขึ้นข้อความ "ยังไม่มี API" ทั้งที่ผู้ป่วยมีข้อมูลสุขภาพ
- **API ใหม่ 2 ตัว (อ่านเท่านั้น):** `GET /api/doctor/patients/:patientId/health-records`, `GET /api/doctor/patients/:patientId/mental-health` · `limit` 1–500 (ค่าเริ่มต้น 100)
- **ความปลอดภัย:** ใช้ `protect` + `requireApprovedDoctor` + `requireAssignedPatient` เดิม ตรวจ assignment active ทุกคำขอ · ไม่มี endpoint เขียนข้อมูล
- **สำรอง:** 7 ไฟล์ `.pre-doctor-d1.bak`
- **ไฟล์แก้:** backend 3 (`healthController`, `mentalHealthController`, `clinicRoutes`) · frontend 4 (`doctorService`, `OverviewSection`, `doctor/index.js`, `PatientDetail`)
- **ไฟล์ใหม่:** `components/doctor/HealthVitalsSection.jsx`
- **ไม่ทำ:** ไม่แก้ Schema/Model/Index, ไม่แก้ route ผู้ป่วย, ไม่เพิ่ม dependency, ไม่ commit/push
- **ทดสอบ:** API 9 เคสผ่าน (200/401/403/404/IDOR/ended→403/limit) · UI 1440/768/375 ไม่มี overflow, 0 console error · `eslint src` = 20 (= baseline) · build ผ่าน
- **หลักฐาน:** `V26` (§7.28), §4.2.22

### 5.1i [2026-12-12] Login & Register Redesign — Split Screen (Healthcare SaaS)
- **ทำไม:** หน้า Login/Register เป็นฟอร์มเดี่ยว ข้อความอังกฤษล้วน ไม่มี show/hide password, ไม่รองรับ i18n/ธีม และไม่เข้ากับ Dashboard ที่ออกแบบใหม่
- **สำรอง:** 4 ไฟล์ `.pre-authui.bak` (`cmp` identical)
- **ไฟล์ใหม่ (5):** `components/auth/{AuthLayout,BrandPanel,AuthField,HealthcareIllustration}.jsx` + `index.js`
- **ไฟล์แก้ (4):** `pages/Login.jsx`, `pages/Register.jsx`, `locales/en.js`, `locales/th.js` (+`auth.*`)
- **พฤติกรรมที่เปลี่ยน (อนุมัติแล้ว):** `alert()` หลังสมัคร → ข้อความสำเร็จในหน้า + ไป `/login` หลัง 1.6 วินาที + แบนเนอร์ที่หน้า Login
- **ไม่ทำ:** ไม่แก้ `AuthContext`/API/DB/RBAC, ไม่เพิ่ม dependency, ไม่เพิ่มRemember me หรือ Forgot password (ระบบไม่รองรับ), ไม่ commit/push
- **ทดสอบ:** UI ผ่านครบ (3 ขนาด × 2 ธีม × 2 ภาษา, 0 console error, 0 overflow) · **API จริงยังไม่ได้ทดสอบเพราะ MongoDB Atlas ปฏิเสธ IP**
- **หลักฐาน:** `V25` (§7.27), §4.2.21

### 5.1h [2026-12-12] Doctor Sidebar แบบ Nolito (STEP 1–5, เฉพาะ role doctor)
- **ทำไม:** Sidebar ของแพทย์ยังเป็นเมนูแถวเดียวแบบเดิม ไม่มี Icon Rail/Main Panel/สถานะยุบเหมือน Nolito Dashboard ในภาพ Reference
- **แนวทาง:** C — early return ใน `Sidebar.jsx` เมื่อ role เป็น doctor → ไม่ต้องแก้ `DashboardLayout.jsx`/`AppRoutes.jsx` และ `/settings` ของแพทย์ใช้ sidebar ใหม่ทันที
- **สำรอง:** 4 ไฟล์ `.pre-nolito.bak` (`Sidebar.jsx` 7,336 B, `designTokens.js` 4,666 B, `components/doctor/index.js` 882 B, `PROJECT.md` 208,566 B) — `cmp` identical, ไม่ทับ backup เดิม (ถูก ignore ด้วย `*.bak`)
- **ไฟล์ใหม่ (2):** `components/doctor/DoctorSidebar.jsx`, `components/doctor/doctorNav.js`
- **ไฟล์แก้ (3):** `Sidebar.jsx` (import + early return), `designTokens.js` (+6 token ท้ายไฟล์), `components/doctor/index.js` (+1 export)
- **ไม่ทำ:** ไม่แก้ `Navbar.jsx`/`DashboardLayout.jsx`/`AppRoutes.jsx`, ไม่แตะ Sidebar ของ patient/admin, ไม่แก้ backend/API/RBAC/DB, ไม่เพิ่ม URL/route, ไม่ติดตั้ง package, ไม่ commit/push, ไม่ใช้ `git clean`/`reset --hard`
- **ทดสอบ:** STEP 4 = 30/30 เคส (5 path × 375/768/1440 × light/dark) + collapsed/refresh/tooltip/search/drawer/active 5 path + patient/admin ไม่เปลี่ยน — 0 console error, 0 horizontal overflow · STEP 5: build ผ่าน (1.16 s), `eslint src` = 20 (= baseline), ไฟล์ที่แก้/ใหม่ = 0 error, backend/package mtime ไม่มีของวันนี้
- **แก้ระหว่างทดสอบ:** tooltip แสดงเฉพาะตอนยุบ (เดิมโผล่ทับแผงตอนขยาย)
- **หลักฐาน:** `V24` (§7.26), §4.2.20

### 5.1g [2026-12-12] บันทึกสถานะ Database Configuration (ยังใช้ DB ทดสอบ)
- **ทำไม:** หลังตรวจ STEP 6 เจ้าของยังไม่อนุมัติคืนค่า จึงบันทึกสถานะไว้กันความเข้าใจผิด
- **ไม่ทำอะไรกับข้อมูล:** `.env` ยังชี้ `phd_phase54_test` · `.env.pre-view.bak` คงไว้ · ไม่เปลี่ยน DB · ไม่ migrate/ลบข้อมูล · ไม่สร้าง admin/doctor ใน DB หลัก
- **เอกสาร:** เพิ่ม §4.7 (สถานะ + ขั้นตอนคืนค่ารออนุมัติ), §6.3 #18
- **หลักฐาน:** §4.7

### 5.1f [2026-12-12] Doctor UI/UX Structural Redesign (STEP 1–5)
- **ทำไม:** หน้าแพทย์ยังเป็นคอลัมน์เดียว ไม่มี Topbar/Welcome/KPI 4 ใบ และไม่มี panel คู่ จึงยังไม่ใกล้ Medical Dashboard ในภาพ Reference
- **สำรอง:** 7 ไฟล์ `.pre-redesign.bak` (`DoctorDashboard.jsx`, `PatientList.jsx`, `PatientDetail.jsx`, `AppRoutes.jsx`, `designTokens.js`, `components/doctor/index.js`, `PROJECT.md`) — `cmp` identical
- **ไฟล์ใหม่ (8):** `components/doctor/{Topbar,DoctorLayout,KpiCard,PanelCard,ActivityList,PatientTable,OverviewSection}.jsx`, `src/hooks/useDoctorOverview.js`
- **ไฟล์แก้ (5):** `DoctorDashboard.jsx` (เขียนใหม่), `PatientList.jsx` (ตาราง+จำนวน), `PatientDetail.jsx` (แท็บ Overview เป็นค่าเริ่มต้น), `AppRoutes.jsx` (ครอบ route แพทย์ด้วย `DoctorLayout`), `designTokens.js` (+5 token), `components/doctor/index.js` (+7 export)
- **ข้อมูล:** ใช้ API เดิมทั้งหมด; ตัวเลข KPI มาจากผู้ป่วย 20 รายแรก + `Promise.allSettled`; ล้มเหลว = `—` + ธง Partial Data (ไม่นับเป็น 0)
- **ทดสอบ:** 24/24 (4 หน้า × 375/768/1440 × light/dark) — 0 console error, 0 horizontal overflow, ธีมตรง, tabs 4 แท็บทำงาน, patient/admin = 403 ที่ `/doctor`; lint ไฟล์ที่แก้ = 0, `eslint src` = 20 (= baseline), build ผ่าน (657 ms)
- **หลักฐาน:** `V23`

### 5.1e [2026-12-11] Doctor UI/UX Redesign D1–D4 (+ Doctor Profile)
- **ทำไม:** หน้าแพทย์ชุด Phase 5.4 ใช้สไตล์กระจัดกระจาย (class ซ้ำในแต่ละหน้า, เมนูแบน, active state ผิด) และไม่มีหน้าโปรไฟล์แพทย์
- **D1 Design System:** ใหม่ `src/design/designTokens.js`, `src/components/doctor/{DoctorPageHeader,PatientCard,StatePanel}.jsx` + `index.js`, `src/utils/formatDate.js`; แก้ `Sidebar.jsx` (4 กลุ่มเมนูสุขภาพ/แพทย์/แอดมิน/ทั่วไป, `end` สำหรับ `/`, `/doctor`, `/admin`, ใช้ tokens) — ไม่เพิ่ม/ลบเส้นทาง
- **D2:** เขียนใหม่ `DoctorDashboard.jsx` + `PatientList.jsx` — ใช้ tokens/component กลาง, การ์ดสรุป 3 ใบ, แผง "ข้อมูลบางส่วน", ทุกสถานะใช้ `StatePanel`, ค้นหาผู้ป่วยด้วย `useMemo` + ปุ่มล้างคำค้นหา; คงคำขอ API เดิม (`getMyPatients`)
- **D3:** ย้าย panel 3 ตัวไป `src/components/doctor/{AssessmentSection,RecommendationSection,FollowUpSection}.jsx` พร้อม `SectionCard`/`StatusBanner`; เขียนใหม่ `PatientDetail.jsx` (header, meta, tabs ARIA); **ลบ** `src/pages/doctor/{AssessmentPanel,RecommendationPanel,FollowUpPanel}.jsx`; ตรรกะ CRUD/validation/สิทธิ์เดิมไม่เปลี่ยน
- **D4:** เพิ่ม `DoctorProfile.jsx` (อ่านอย่างเดียว: ชื่อ/อีเมล/Role/Doctor Status จาก `GET /api/auth/me`) + route `/doctor/profile` ใต้ `DoctorArea` + เมนู Sidebar เฉพาะแพทย์ (อนุมัติโดยเจ้าของแล้ว)
- **แก้หลังตรวจภาพจริง:** กริด 3 คอลัมน์, ลดขนาดค่าที่ไม่ใช่ตัวเลข, เปลี่ยน `divide-y` เป็น `border-t` ตาม token, เพิ่ม contrast ของข้อความรองใน dark mode (`slate-500` → `slate-400`)
- **ทดสอบจริง (headless Chrome/CDP, production build, DB `phd_phase54_test`):** 4 หน้า × 3 ความกว้าง (375/768/1440) × 2 ธีม = **24/24** — ไม่มี console error, ไม่มี horizontal overflow, theme ตรงทุกหน้า, ไม่พบข้อความต่ำกว่า WCAG AA ตามเกณฑ์ที่วัด · tabs 2 แท็บสลับถูกต้อง · role: doctor เข้าได้, patient/admin ได้ 403 ทั้ง `/doctor` และ `/doctor/profile` · build ผ่าน · `eslint src` = 20 = baseline
- **ไม่ทำ:** ไม่แก้ backend/API/RBAC/DB, ไม่ติดตั้ง package, ไม่ commit/push · สำรอง `Sidebar.jsx.pre-d1.bak`, `Sidebar.jsx.pre-d4.bak`, `AppRoutes.jsx.pre-d4.bak`
- **หลักฐาน:** `V22`

### 5.1b [2026-12-11] Phase 5.4 S3–S8 — Seed Admin + Admin Users API + Doctor/Admin UI + Routing (ทดสอบ 3 roles บนเบราว์เซอร์)
- **หมายเหตุเลขหัวข้อ:** ใช้ `5.1b` เพื่อไม่ต้อง renumber §5.x เดิม (การอ้างอิง `§5.4` ฯลฯ ยังถูกต้อง)
- **S3 Seed Admin:** `backend/scripts/seedAdmin.js` (ใหม่), `backend/package.json` (+`seed:admin`), `backend/.env.example` (+`ADMIN_EMAIL`/`ADMIN_PASSWORD`/`ADMIN_NAME` เป็น placeholder) — ตรวจ env ก่อนเชื่อมต่อ, บังคับ DB `phd_seed_admin_test` (ตรวจทั้งก่อนและหลัง connect), bcrypt cost 10, idempotent (admin ซ้ำ → ข้าม), email ที่ไม่ใช่ admin → หยุดไม่แก้ role, ไม่มี default password, ไม่ log password
- **S4 Admin Users API:** `backend/controllers/adminUserController.js` + `backend/routes/adminUserRoutes.js` (ใหม่), `backend/server.js` (+4 บรรทัด) — `protect` + `requireRole("admin")` เดิม, `?role=user|doctor` เท่านั้น (อื่น ๆ **400**), คืน `{count, users:[{_id,name,email,role}]}` (select 3 ฟิลด์), `?limit` default 50 / max 200
- **S5 Doctor UI:** `src/pages/doctor/` 6 ไฟล์ (`DoctorDashboard`, `PatientList`, `PatientDetail`, `AssessmentPanel`, `RecommendationPanel`, `FollowUpPanel`) + ต่อท้าย `src/services/doctorService.js` 11 ฟังก์ชัน — ใช้ API 5.2/5.3 จริง, ไม่มี mock, Loading/Error/Empty + 403, `ConfirmModal` ก่อนลบ
- **S6 Admin UI:** `src/services/adminService.js` (`getAdminUsers`, `getAssignments`, `createAssignment`, `endAssignment`), `AdminDashboard` (สรุปจาก API จริง 6 ตัวเลข), `Assignments` (dropdown จาก Admin Users API, มอบหมาย, สิ้นสุดพร้อม ConfirmModal)
- **S7 Routing/Sidebar:** `DoctorArea` (`allowedRoles=["doctor"]`), route `/doctor`, `/doctor/patients`, `/doctor/patients/:patientId`, admin routes `/admin` + `/admin/assignments`, เมนู Sidebar ตาม role, `RoleHome` redirect doctor→`/doctor`, admin→`/admin` (ลบ placeholder)
- **S8 ทดสอบ 3 roles:** DB แยก `phd_phase54_test` (สำรอง `.env` → เปลี่ยนเฉพาะชื่อ DB → คืนค่า + `cmp` identical 292 B) · บัญชีทดสอบ patient/patient2/doctor(approved)/admin + assignment · API **27/27** · UI headless Chrome **33/33** (login จริงผ่านฟอร์ม, เมนู, dashboard, patient detail 3 แท็บ, มอบหมาย/สิ้นสุด assignment จาก UI, 403 ทั้ง 3 roles)
- **สำรอง:** `backend/{package.json,.env.example,server.js}.pre-phase5.4.bak`, `src/services/doctorService.js.pre-phase5.4.bak`, `src/routes/AppRoutes.jsx.pre-phase5.4.bak`, `src/components/Sidebar.jsx.pre-phase5.4.bak`, `src/pages/RoleHome.jsx.pre-phase5.4.bak`, `PROJECT.md.pre-phase5.4-s8.bak`; `backend/.env.pre-phase5.4.bak` สร้างชั่วคราวแล้วลบหลังคืนค่า
- **ลบไฟล์ทดสอบชั่วคราวแล้ว:** `backend/s8-*.js`, `s8-ui-check.cjs`, `.s8-screens/`
- **ไม่ทำ:** ไม่แก้ backend business logic/API เดิม/JWT/RBAC/สูตรสุขภาพ, ไม่แตะข้อมูลจริง, ไม่ commit/push
- **หลักฐาน:** `V19`

### 5.1c [2026-12-11] Phase 5.4 S9–S11 — Security/Integration Review + README + รอบตรวจสุดท้าย
- **S9 Security & API integration review (อ่าน/ตรวจเท่านั้น — ไม่แก้โค้ด):** ไม่พบ `dangerouslySetInnerHTML`/`innerHTML`/`eval` · ไม่มี hardcoded credential · หน้า admin ไม่อ้างข้อมูลสุขภาพ (grep `phq|st-5|healthRecord|medicalHistory|medication|diagnosis` = 0) · component ไม่เรียก axios/fetch เอง (ผ่าน service ทั้งหมด) · `adminUserController` ใช้ `req.query.role` เฉพาะเป็นค่า filter จาก allowlist 2 ค่า + `parseLimit` · route ใหม่มี `protect` + `requireRole("admin")` หรือ `requireApprovedDoctor` + `requireAssignedPatient` ครบ · seed script กัน DB จริงทั้งก่อนและหลัง connect · UI โชว์ 403 5 จุด แต่ **401 ระหว่างใช้งาน** ยังแสดงเป็นข้อความ error (ไม่ redirect ไป login) — เป็นพฤติกรรมเดิมของโปรเจกต์ ไม่แก้ในรอบนี้
- **S10 README.md:** เพิ่ม Doctor Portal/Admin Console ใน Features · ปรับแถว Doctor/Admin ใน Roles · เพิ่มหัวข้อ **Frontend Routes by Role**, **Admin Users API (Phase 5.4)**, **API Overview** (9 กลุ่ม) และ **Admin Seed Script** · เพิ่ม `ADMIN_*` ใน env example พร้อมหมายเหตุ · ปรับหมายเหตุ section 5.3 ว่า UI ใช้ API ชุดนี้แล้ว · CRLF คงเดิม
- **S11 รอบสุดท้าย:** `npm run build` **ผ่าน** (597 ms) · `eslint src` = **20 errors เท่า baseline** (ทั้งหมดอยู่ในไฟล์เดิม) · lint ไฟล์ Phase 5.4 ทั้งหมด = **0 error** · `node --check` 4/4 · Git: branch `portfolio`, HEAD `d27a4fd`, tracked modified **64**, untracked **35** — ไม่ commit/push
- **ไฟล์ที่แตะในรอบนี้:** `README.md` (+171/-2 บรรทัด), `PROJECT.md` · **สำรอง:** `README.md.pre-phase5.4.bak` (14,301 B), `PROJECT.md.pre-phase5.4-s8.bak` (154,069 B)
- **S12 Git diff review (อ่านเท่านั้น):** ตรวจ diff รวมที่ยังไม่ commit — **64 tracked modified** (+3,746/−2,506) และ **35 untracked** · ไม่พบ secret ในบรรทัดที่เพิ่ม (มีเฉพาะ placeholder `ADMIN_PASSWORD=set_a_strong_password...`) · ไม่มี `console.log`/`TODO` เพิ่ม · `dist/` และ `.bak`/`.backup` 78 ไฟล์ถูก ignore ถูกต้อง · จุดที่ต้องตัดสินใจก่อน commit: `Videos.lnk` (717 B, shortcut ขยะ), `PROJECT.md`/`.env.example` ยัง untracked, และ 64 modified ไล่หลายเฟส → ควรแบ่ง commit ตามเฟส
- **หลักฐาน:** `V20`

### 5.1d [2026-12-11] S13 — ทดสอบ UI ครบวงจร: Edit/Delete + Responsive 3 Roles
- **ขอบเขต:** ทดสอบกับ DB แยก `phd_phase54_test` (สำรอง `.env` → เปลี่ยนเฉพาะชื่อ DB → คืนค่า `cmp` identical 292 B) · ลบบัญชี/ไฟล์ทดสอบหลังเสร็จ
- **Doctor CRUD ผ่าน UI จริง (26/26):** Assessment (สร้าง → แก้ → ลบ + ConfirmModal), Recommendation (สร้าง → แก้ → เก็บเข้าคลัง → ดูในตัวกรอง archived → ลบ), Follow-up (สร้าง → แก้ → ทำเสร็จ → เปิดใหม่ → ยกเลิกนัด → ดูตามตัวกรอง → ลบ)
- **Responsive (14/14):** mobile 375×812 — sidebar ซ่อนเริ่มต้น/เปิดได้ด้วยปุ่ม menu/ปิดได้, patient list, patient detail, admin assignments (ฟอร์มเต็มความกว้าง), patient dashboard, หน้า 403 — **ไม่พบ horizontal overflow ทุกหน้า** · tablet 768×1024 — sidebar แสดงถาวรและไม่ล้น
- **ข้อผิดพลาดของสคริปต์ทดสอบ (ไม่ใช่ของแอป):** (ก) อ่านรายการก่อน fetch รีเฟรชเสร็จ (ข) ตรวจ sidebar จากชื่อ class ซึ่งมี `-translate-x-full` ติดเสมอ → เปลี่ยนไปวัด `getBoundingClientRect()`
- **ผล:** **40/40 ผ่าน** · ภาพหน้าจอ 9 ภาพตรวจด้วยตา (sidebar มือถือ, patient detail, tablet dashboard, admin assignments)
- **ไฟล์ที่แตะ:** `PROJECT.md` เท่านั้น (source code ไม่เปลี่ยน) · ไฟล์ทดสอบชั่วคราว `s13-ui-check.cjs`/`.s13-screens/` ถูกลบแล้ว
- **หลักฐาน:** `V21`

### 5.1 [2026-12-11] Phase 5.3 — Backend Clinic Features (Assessment / Recommendation / FollowUp)
- **Phase:** 5.3 (backend เท่านั้น — ไม่มี UI)
- **ไฟล์ใหม่:** `backend/models/{Assessment,Recommendation,FollowUp}.js`, `backend/controllers/{assessment,recommendation,followUp}Controller.js`, `backend/routes/clinicRoutes.js`
- **ไฟล์แก้:** `backend/server.js` (+6 บรรทัด: require 4 + mount 2) และ `PROJECT.md`
- **Endpoint:** แพทย์ 12 เส้น (`GET/POST/PATCH/DELETE` ใต้ `/api/doctor/patients/:patientId/{assessments,recommendations,follow-ups}`) + ผู้ป่วย 2 เส้น (`GET /api/my/recommendations`, `GET /api/my/follow-ups`) — `requireAssignedPatient` ถูกผูกครบทุกเส้นแพทย์
- **กติกา:** แพทย์เห็น/แก้เฉพาะ record ของตน · ของแพทย์อื่นหรือไม่มี → **404** · ไม่ได้มอบหมาย/assignment ปิด → **403** · `:id` ผิดรูป **400** · `:patientId` ผิดรูป **404** · validation/maxlength **400** · `assessment` อ้างข้ามคน **400** · ผู้ป่วยอ่านของตนเท่านั้นและเห็นเฉพาะชื่อแพทย์
- **ค่าเริ่มต้นที่ตกลง:** แพทย์ไม่เห็น `HealthRecord`/`MedicalHistory` ดิบ · hard delete เฉพาะของตน · ผู้ป่วยปิด follow-up เองไม่ได้ · เข้าถึงได้เฉพาะตอน assignment active
- **สำรอง:** `backend/server.js.pre-phase5.3.bak` (3,510 B) → Backup รวม **75 ไฟล์ / 988 KB**
- **ทดสอบ:** `node --check` 8/8 · schema compile ครบ enum/index/required · stub/wiring **30/30** · E2E บน DB แยก `phd_phase53_test` **32/32** (ลบข้อมูลทดสอบ + `dropDatabase` แล้ว; ไม่มีบัญชี admin)
- **แก้ระหว่างทาง:** เปลี่ยน `new: true` → `returnDocument: "after"` 3 จุด ตามคำเตือน Mongoose 9 แล้วรัน stub/E2E ซ้ำ (30/30, 32/32)
- **README:** เพิ่มหัวข้อ **Doctor & Patient API (Phase 5.3)** — เงื่อนไขสิทธิ์, middleware chain, endpoint แพทย์ 12 + ผู้ป่วย 2, ฟิลด์ที่รับ, ตัวอย่าง `curl`, ตารางสถานะตอบกลับ; ปรับคำอธิบายสิทธิ์ Doctor ในตาราง Roles ให้ตรงกับ API จริง
- **ไม่ทำ:** ไม่ทำ UI (5.4), ไม่แตะ admin API/ข้อมูลจริง, ไม่สร้างบัญชี admin, ไม่ commit/push
- **หลักฐาน:** `V18`

### 5.2 [2026-12-10] Phase 5.2 — Backend Doctor–Patient Assignment
- **Phase:** 5.2 (backend เท่านั้น — ไม่มี UI)
- **ไฟล์ใหม่:** `backend/models/DoctorPatientAssignment.js`, `backend/controllers/assignmentController.js`, `backend/controllers/doctorController.js`, `backend/middleware/assignmentMiddleware.js`, `backend/routes/assignmentRoutes.js`
- **ไฟล์แก้:** `backend/server.js` (+6 บรรทัด: require 4 + mount 2 กลุ่ม), `src/pages/RoleHome.jsx` (ข้อความ C4–C5 ไม่แตะ logic), `PROJECT.md`
- **Endpoint:** `GET/POST /api/admin/assignments` · `PATCH /api/admin/assignments/:id/end` (admin) · `GET /api/doctor/patients` (แพทย์ approved) — `requireAssignedPatient` สร้างแล้วแต่ยังไม่ผูก route (5.3)
- **กติกา:** active 1 คน/ผู้ป่วย (partial unique index) · มี active แล้ว **409** · แพทย์ไม่ approved **409** · patient ไม่ใช่ `user` **400** · id ผิด **400** (body) / **404** (params) · ปิดซ้ำ **409** · ไม่ได้รับมอบหมาย **403** · แพทย์เห็นเฉพาะ `patientId`, `name`, `assignedAt`
- **สำรอง:** `PROJECT.md.pre-phase5.2.bak`, `src/pages/RoleHome.jsx.pre-phase5.2.bak`, `backend/server.js.pre-phase5.2.bak` (`cmp` identical) → Backup รวม **74 ไฟล์ / 984 KB**
- **ทดสอบ:** syntax ผ่านทุกไฟล์ · stub/wiring **26/26** · E2E บน DB แยก `phd_phase52_test` **32/32** (ลบข้อมูลทดสอบ + `dropDatabase` แล้ว; ไม่สร้างบัญชี admin)
- **ไม่ทำ:** ไม่ทำ UI, ไม่แตะข้อมูลผู้ใช้จริง, ไม่ commit/push
- **หลักฐาน:** `V17`

### 5.3 [2026-12-10] Read-only Audit + แก้ Comment C1–C3 และ README R1–R3
- **เหตุผล:** หลังรายงาน Audit แบบอ่านอย่างเดียว ผู้ใช้อนุมัติให้แก้เฉพาะ Comment ที่ล้าสมัย 3 จุด และ README 3 จุด — **ไม่เริ่ม Phase 5.2 ในรอบนั้น**
- **ไฟล์:** `backend/middleware/rbacMiddleware.js` (1 บรรทัด), `backend/routes/mentalHealthRoutes.js` (1), `backend/server.js` (+1 comment), `README.md` (4 จุด), `PROJECT.md`
- **C1:** `rbacMiddleware.js:22` — `// เตรียมไว้สำหรับ Phase 5 — ยังไม่ผูกกับ route ใดใน Phase 3` → `// ยังไม่ผูกกับ route ใด — จะใช้กับ route ของแพทย์ใน Phase 5.2`
- **C2:** `mentalHealthRoutes.js:16` — `// ทุก API ต้องผ่านการตรวจสอบ JWT ก่อน` → `// ทุก API ต้องผ่าน protect (JWT) + patientOnly (RBAC) ก่อน`
- **C3:** `server.js:42–43` — เพิ่ม `// หมายเหตุ: คำขอที่ไม่มี Origin ยังผ่านได้ — ยอมรับไว้ (ดู PROJECT.md §3.3)`; ไม่เปลี่ยนพฤติกรรม CORS
- **R1–R3 (README):** ตัด `hooks/` ออกจาก tree (โฟลเดอร์ว่าง ไม่ถูก track) · เพิ่ม feature + หัวข้อ **Roles & Permissions** (Patient/Doctor/Admin + `protect`/`requireRole`) · ปรับ tree ให้ตรงจริง (`components/ui`, `locales`, `pages/admin`, `backend/.env.example`, `PROJECT.md`; ตัด `backend/services/` ที่ว่าง)
- **สำรอง:** `*.pre-comment-audit.bak` 4 ไฟล์ (`cmp` identical ก่อนแก้) → Backup รวม 67 → **71 ไฟล์**
- **ตรวจ:** `node --check` 3/3 ผ่าน · `diff -u` เทียบ `.bak` แสดงเฉพาะบรรทัดที่ตั้งใจ · tracked modified 63 → **64** (`README.md`) · untracked 18 คงเดิม · HEAD `d27a4fd` ไม่เปลี่ยน
- **ไม่ทำ:** ไม่แก้ logic/API/Auth/RBAC, ไม่แตะ Comment อื่น, ไม่ลบ/ไม่ย้าย backup เดิม, ไม่ commit/push
- **หลักฐาน:** `V16`

### 5.4 [2026-12-07] สำรอง `PROJECT.md` และยกเลิกเอกสารเดิม 3 ไฟล์
- **สำรอง:** `PROJECT.md.pre-next-session.bak` — ขนาด **116,620 bytes** (คัดลอก 10:55)
  - **ผล `cmp`:** **identical** — ตรงกับ `PROJECT.md` ทุกไบต์
  - **จำนวน Backup รวม:** **67 ไฟล์ / 832 KB** (66 เดิม + ไฟล์นี้) — ไม่มีการลบ/ย้ายไฟล์ใด
  - **จุดประสงค์:** จุดย้อนกลับก่อนเริ่ม Session ถัดไป
- **ยกเลิกเอกสารเดิม:** ตรวจ `.bak` แล้ว — `PROJECT_CONTEXT.md` → `.pre-phase4-doc.bak` (234 บรรทัด), `PROJECT_PROGRESS.md` → `.pre-retro-doc.bak` (491 บรรทัด, ล่าสุดใน 7 ไฟล์), `CHANGELOG.md` → `.pre-retro-doc.bak` (282 บรรทัด, ล่าสุดใน 7 ไฟล์); ทั้ง 3 ไฟล์ **มีอยู่และเปิดอ่านได้** → ลบต้นฉบับทั้ง 3 ไฟล์
  - **ข้อควรทราบ:** `.bak` ทั้งหมดเป็นเวอร์ชันก่อนหน้า ไม่ตรงกับต้นฉบับที่ลบทุกไบต์ — เนื้อหาที่ครบถ้วนอยู่ใน `PROJECT.md` (§3.5)
- **ปรับการอ้างอิง:** `README.md` ไม่มีการอ้างเอกสารเดิม (ไม่ต้องแก้) · ปรับหัวเอกสาร, โครงสร้างไฟล์ (§2.4), §3.5, §4.1–§4.6, §6.7–§6.8 ใน `PROJECT.md`
- **ตรวจหลังลบ:** ไม่เหลือการอ้างชื่อเอกสารเดิมในไฟล์ที่ใช้งาน · untracked 21 → **18** · tracked modified ยัง **63** · HEAD `d27a4fd`
- **ไม่ทำ:** ไม่แก้ source code, ไม่ลบ/ไม่ย้าย backup, ไม่ commit/push
- **หลักฐาน:** `V15`

### 5.5 [2026-12-07] ตรวจทาน `PROJECT.md` ทีละหัวข้อ และแก้ 15 จุด
- **เหตุผล:** ตรวจความถูกต้องของเอกสารเทียบกับ Source Code/Git จริง พบข้อผิดพลาดเชิงข้อเท็จจึง 6 จุด + ข้อมูลที่ไม่มีหลักฐาน/คลาดเคลื่อน 9 จุด
- **ไฟล์:** `PROJECT.md` เท่านั้น — ไม่มี source code, backup หรือเอกสารเดิมถูกแก้
- **สิ่งที่แก้ (15 จุด):** จำนวน provider 7→8 (§2.1) · ข้อความ 401 ของ `protect` 3 แบบ ย้อนกลับ (§2.6) · รายการ `ui/` ครบ 10 ไฟล์ + เพิ่ม `ChatMessage` (§2.4) · Node version กำกับว่าเป็น snapshot (§2.2) · stack trace ของ `doctorApplicationController` 3 handler (§3.3, #3) · ESLint 102→**121** (§3.3, §4.2.1, #6, §6.6) · เลขบรรทัด `db.js:9`/`exit:15`/`server.js:97` (§4.2.2) · จำนวนไฟล์ต่อโฟลเดอร์ให้รวมได้ 63 (§4.5) · ผลบวก 54 vs 58 ของ snapshot เดิม (§5.21) · สถานะปัญหา #3 ให้ตรงกับโค้ด (§6.3) · ลดข้อมูลซ้ำของตาราง endpoint (§4.2.7 ชี้ §2.7) · `.gitignore:31–32` (§3.3, V13) · กำกับ snapshot ของ V1 #11 (§7.1) · เพิ่ม `V14` + เลขหัวข้อ 7.14–7.16 · เอกสารอ้างอิงภายในให้ตรง
- **ไม่ทำ:** ไม่ลบ/ไม่ย้าย backup 66 ไฟล์, ไม่ลบเอกสารเดิม 3 ไฟล์, ไม่ commit/push
- **หลักฐาน:** `V14`

### 5.6 [2026-12-07] รวมเอกสาร 3 ไฟล์เป็น `PROJECT.md` ไฟล์เดียว
- **เหตุผล:** ลดความซ้ำซ้อน (ข้อมูลเดียวกันกระจาย 3 ไฟล์), ทำให้ Session ถัดไปอ่าน/อัปเดตที่เดียว
- **ไฟล์:** `PROJECT.md` *(ใหม่)* — จัดเป็น 7 หัวข้อ (Overview / Tech Stack & Architecture / Context / Progress / Changelog / Pending / Verification Log)
- **วิธี:** อ่าน `PROJECT_CONTEXT.md` (239 บรรทัด), `PROJECT_PROGRESS.md` (588), `CHANGELOG.md` (331) ครบทั้งไฟล์ → รวมโดยไม่ตัดประวัติ/ผลทดสอบ → แยกส่วนที่ซ้ำ (ผลทดสอบ) ไปไว้ §7 และอ้างด้วยรหัส V
- **ไม่ทำ:** ไม่ลบ/ย้ายไฟล์สำรอง, ไม่แก้ source code, ไม่ commit/push — เอกสารเดิม 3 ไฟล์ลบภายหลังใน §5.4
- **หลักฐาน:** `V13`

### 5.7 [2026-12-06] ErrorBoundary กันหน้าจอขาว
- **Phase:** งานปรับปรุงคุณภาพ frontend (ไม่ใช่ฟีเจอร์ Phase 5) — frontend เท่านั้น
- **ไฟล์:** `src/components/ErrorBoundary.jsx` *(ใหม่)* · `src/App.jsx` (ครอบ `AuthProvider` + `AppRoutes` ภายใน `ThemeProvider`) · เอกสาร
- **รายละเอียด:** `getDerivedStateFromError` → fallback; `componentDidCatch` → log `error` + `componentStack`; ไม่เพิ่ม dependency; ไม่แตะ backend/context/`package*.json`
- **สำรอง:** `src/App.jsx.pre-error-boundary.bak`, `PROJECT_PROGRESS.md.pre-error-boundary-doc.bak`, `CHANGELOG.md.pre-error-boundary-doc.bak`
- **หลักฐาน:** `V11` (eslint, build 757ms, CDP 7/7)

### 5.8 [2026-12-06] Vite dev server ล็อกพอร์ต 5173 + `strictPort`
- **Phase:** งานปรับปรุงสภาพแวดล้อมพัฒนา
- **ไฟล์:** `vite.config.js` (`server: { port: 5173, strictPort: true }`) · เอกสาร
- **รายละเอียด:** ปิด Vite ซ้ำ 2 โปรเซสหลังยืนยันตัวตน (command line + `/package.json`) เหลือ PID 35864; `strictPort` กัน Vite หนีพอร์ตจน CORS บล็อก; ไม่แก้ backend
- **สำรอง:** `vite.config.js.pre-vite-port.bak`
- **หลักฐาน:** `V10`

### 5.9 [2026-12-06] แก้บั๊ก `t is not a function` ใน mood label
- **Phase:** bugfix frontend
- **ไฟล์:** `src/components/MentalHealthCard.jsx`, `MentalHealthSummaryCard.jsx`, `MoodSummaryCard.jsx` (2 call site), `src/pages/MentalHealth.jsx` · เอกสาร
- **รายละเอียด:** `getMoodLabel(mood, t)` เรียก `t(key)` เสมอ แต่ 5 call site ไม่ได้ส่ง `t` → แก้ที่จุดเรียกด้วย `const { t } = useLanguage()` โดยไม่เปลี่ยน util
- **สำรอง:** `*.pre-mood-label-fix.bak` ครบทั้ง 4 ไฟล์
- **หลักฐาน:** `V9`

### 5.10 [2026-12-06] E2E workflow สมัครแพทย์ → อนุมัติ → login เป็น doctor (37 checks)
- **Phase:** Phase 5.1 (ยืนยันผลด้วยการทดสอบจริง)
- **ไฟล์:** เฉพาะเอกสาร — ไม่มีโค้ดแอปเปลี่ยน
- **รายละเอียด:** ใช้บัญชีทดสอบ `@example.test` 3 บัญชี (สร้าง/ลบเอง), เปลี่ยน role บัญชีทดสอบเป็น `admin` ใน DB เพื่ออนุมัติ, ตรวจ RBAC หลังเป็น doctor, cleanup จน DB กลับมามี 6 users `role="user"`
- **หลักฐาน:** `V8` (37 passed, 0 failed)

### 5.11 [2026-12-06] Phase 5.1 — UI workflow สมัคร/อนุมัติแพทย์
- **Phase:** Phase 5.1 (frontend ต่อจาก backend)
- **ไฟล์:** `src/services/doctorService.js` *(ใหม่)*, `src/pages/DoctorApplication.jsx` *(ใหม่)*, `src/pages/admin/DoctorApplications.jsx` *(ใหม่)*, `src/routes/AppRoutes.jsx`, `src/components/Sidebar.jsx`, `src/pages/RoleHome.jsx`, เอกสาร
- **รายละเอียด:** ดู §4.2.8
- **สำรอง:** `AppRoutes.jsx.pre-phase5.1-ui.bak`, `Sidebar.jsx.pre-phase5.1-ui.bak`, `RoleHome.jsx.pre-phase5.1-ui.bak`, `PROJECT_PROGRESS.md.pre-phase5.1-ui-doc.bak`, `CHANGELOG.md.pre-phase5.1-ui-doc.bak`
- **หลักฐาน:** `V7` (eslint 0, build 753ms) — ข้อจำกัด: UI ยังไม่คลิกทดสอบ

### 5.12 [2026-12-06] Phase 5.1 — Backend Doctor Application Workflow
- **Phase:** Phase 5.1 (backend เท่านั้น)
- **ไฟล์:** `backend/controllers/doctorApplicationController.js` *(ใหม่)*, `backend/routes/doctorApplicationRoutes.js` *(ใหม่)*, `backend/server.js` (+6 บรรทัด), เอกสาร
- **รายละเอียด:** 3 endpoint + validation + RBAC ตาม §4.2.7
- **สำรอง:** `backend/server.js.pre-phase5.1.bak`, `PROJECT_PROGRESS.md.pre-phase5.1-doc.bak`, `CHANGELOG.md.pre-phase5.1-doc.bak`
- **หลักฐาน:** `V6` (node --check 3/3, 32/32 ด้วย stub — ไม่ต่อ DB)

### 5.13 [2026-12-06] Phase 4 — Frontend Role Gating
- **Phase:** Phase 4
- **ไฟล์:** `src/routes/ProtectedRoute.jsx`, `src/routes/AppRoutes.jsx`, `src/pages/RoleHome.jsx` *(ใหม่)*, `src/pages/Forbidden.jsx` *(ใหม่)*, `src/context/PatientDataProviders.jsx` *(ใหม่)*, `src/App.jsx`, `src/components/Sidebar.jsx`, เอกสาร
- **รายละเอียด:** ดู §4.2.6
- **สำรอง:** `AppRoutes.jsx.pre-role-gating.bak`, `ProtectedRoute.jsx.pre-role-gating.bak`, `Sidebar.jsx.pre-role-gating.bak`, `App.jsx.pre-role-gating.bak`, `*.pre-phase4-doc.bak`
- **หลักฐาน:** `V5` (build 722ms)

### 5.14 [2026-12-06] Phase 3 — Backend RBAC
- **Phase:** Phase 3 (Source Code)
- **ไฟล์:** `backend/models/User.js`, `backend/middleware/rbacMiddleware.js` *(ใหม่)*, route 5 ไฟล์ (20 endpoint), เอกสาร
- **รายละเอียด:** ดู §4.2.5; `requireApprovedDoctor` ยังไม่ผูก route
- **สำรอง:** `User.js.pre-rbac.bak`, `healthRoutes.js.pre-rbac.bak`, `medicationRoutes.js.pre-rbac.bak`, `appointmentRoutes.js.pre-rbac.bak`, `medicalHistoryRoutes.js.pre-rbac.bak`, `mentalHealthRoutes.js.pre-rbac.bak`, `*.pre-rbac-impl.bak`
- **หลักฐาน:** `V4` (node --check 7/7, middleware 9/9, wiring 20/20)

### 5.15 [2026-12-01] ชุดความปลอดภัยพื้นฐาน
- **ไฟล์:** `.gitignore`, `backend/.env.example` *(ใหม่)*, `backend/middleware/rateLimitMiddleware.js` *(ใหม่)*, `backend/routes/authRoutes.js`, `backend/server.js`, `backend/package*.json`
- **รายละเอียด:** ดู §4.2.4; ไม่ได้แก้ CORS ที่อนุญาต request ไม่มี `Origin`
- **สำรอง:** `.gitignore.pre-security.bak`, `authRoutes.js.pre-security.bak`, `server.js.pre-security.bak`
- **หลักฐาน:** `V2` (syntax, rate limit 401×5→429, 404, gitignore)

### 5.16 [2026-12-01] ยืนยันขอบเขตสิทธิ์ Phase 3 (งานตัดสินใจ ไม่มีโค้ดเปลี่ยน)
- เจ้าของโปรเจกต์ยืนยันให้คงแผนแยกบทบาท Patient/Doctor/Admin ตามเดิม; API สุขภาพ 5 กลุ่มสงวนให้ Patient
- ตรวจ codes/routes แล้วพบว่ายังไม่มีการบังคับใช้ RBAC → **Phase 3 ยังไม่เริ่มและรอคำสั่ง**
- รอบนั้นไม่มีการรันทดสอบแอปหรือเชื่อม DB (อ่านโค้ด/เอกสารเท่านั้น)
- **หลักฐาน:** `V3`

### 5.17 [2026-11-26 22:24] ตรวจสอบสถานะจริงและปรับเอกสารให้ตรงความจริง
- **ไฟล์:** `PROJECT_PROGRESS.md` (แก้ 4 จุด + เพิ่มหัวข้อ 12), `CHANGELOG.md`
- **รายละเอียด:** แก้ข้อมูลที่ไม่ตรงจริง 1 จุด — เดิมระบุ backend รันด้วย nodemon PID 23160 แต่ `tasklist` ไม่พบ PID นั้น ขณะที่พอร์ต 5000 ยังมี `LISTENING PID 6056` (child ที่ค้างหลัง background job ถูก cleanup); บันทึกว่าเอกสาร 3 ไฟล์ยังไม่ commit
- **หลักฐาน:** `V1`

### 5.18 [2026-11-26 22:17] สร้างระบบเอกสารความคืบหน้า 3 ไฟล์
- **ไฟล์:** `PROJECT_CONTEXT.md`, `PROJECT_PROGRESS.md`, `CHANGELOG.md` *(ใหม่ทั้งหมด)*
- **เหตุผล:** ให้ทำงานต่อได้หลังปิดโปรแกรม/เริ่ม Session ใหม่ โดยไม่ต้องไล่ตรวจโค้ดใหม่ทั้งหมด
- ตรวจความสอดคล้องกับโค้ดจริงด้วย `git status`/`git diff`/`grep`; ไม่มี Source Code ถูกแก้
- **หลักฐาน:** `V1`

### 5.19 [2026-11-26 22:0x] เพิ่ม Stack Trace Log ใน catch ของ login
- **ไฟล์:** `backend/controllers/authController.js` (+1 บรรทัด `:163`)
- **เหตุผล:** catch เดิมพิมพ์เฉพาะ `error.message` ทำให้หาสาเหตุ 500 ไม่ได้
- **สำรอง:** `authController.js.pre-logging.bak` (4,039 bytes, `diff` ต่าง 1 บรรทัด)
- **หลักฐาน:** `V1`

### 5.20 [2026-11-26 ~21:40–22:00] วินิจฉัยและแก้ปัญหา Login 500 (DB connection)
- **ไฟล์:** ไม่มี — อ่าน/ทดสอบเท่านั้น
- **รายละเอียด:** ไม่พบโปรเซสฟัง `:5000` → `curl` refused; สตาร์ท backend แล้วเห็น error IP whitelist → เจ้าของ whitelist IP → เชื่อมต่อได้; login กลับมาตอบ `401` ปกติ
- ไม่มีการเขียน/แก้ข้อมูลใน MongoDB ตลอดการทดสอบ
- **หลักฐาน:** `V1`

### 5.21 [2026-09-17] ฐานโปรเจกต์
- 3 commits: `c8e12b4`, `927cdcf`, `d27a4fd` — ไม่มี tag/release, ไม่มีการทดสอบอัตโนมัติ

### 5.22 [ก่อน Session 2026-11-26] งานสะสมใน working tree
- **สถานะ:** มีอยู่ก่อน Session นั้น — ไม่ได้ดำเนินการโดย Session และไม่ได้ commit
- จำนวน tracked modified ที่บันทึกไว้คือ **54 ไฟล์** แต่รายการย่อยในบันทึกเดิมรวมได้ 58 (backend 15 + frontend 43) — **ไม่ตรงกันและตรวจซ้ำไม่ได้** (ไม่มี snapshot ของ `git status` ณ วันนั้น); ยึดถือเฉพาะตัวเลข 63 ไฟล์ที่ตรวจได้จริงเมื่อ 2026-12-07 (§4.5, `V13`/`V14`)
- ไฟล์ใหม่: `src/components/ui/ConfirmModal.jsx`, `src/context/LanguageContext.jsx`, `src/locales/`, `src/utils/moodLabel.js`
- ไฟล์สำรอง `.bak`/`.backup` 27 ไฟล์ (งาน i18n/UI ก่อนหน้า)

### 5.23 บันทึกเพิ่มเติม (ประวัติโปรเซส 2026-11-26)
- ไม่มี commit/push ใด ๆ ใน Session นั้น
- nodemon ที่สตาร์ทเพื่อวินิจฉัยครั้งแรก (PID 9296) ถูกปิดอย่างถูกวิธี (`taskkill /T`)
- โปรเซสครั้งที่สอง: PID 23160 ตรวจไม่พบเมื่อ 22:24 แต่ child PID 6056 ยังฟัง `:5000` (ตอบ login 401) — ไม่ได้สั่งปิดในรอบนั้น (ต่อมาถูกแทนที่ด้วยชุดใหม่; ดู `V10`/§4.2.13)

---

## 6. Pending Tasks

### 6.1 Phase 5 ที่เหลือ

**5.2 การมอบหมายแพทย์–ผู้ป่วย** ✅ (backend 2026-12-10 — ดู §4.2.16)
- โมเดล `DoctorPatientAssignment` พร้อม index `{patient:1,status:1}`, `{doctor:1,status:1}` และ partial unique active 1 คน/ผู้ป่วย (ตาม D3)
- Admin: `GET/POST /api/admin/assignments`, `PATCH /api/admin/assignments/:id/end` · Doctor: `GET /api/doctor/patients`
- `requireAssignedPatient` สร้างและทดสอบกับ DB จริง (403/404) — **ผูกกับ route แพทย์แล้วใน 5.3** (§4.2.17)
- UI ฝั่งแอดมินทำเสร็จใน 5.4 (`/admin/assignments`) — ข้อจำกัดเดิมเรื่องยังไม่มีบัญชี admin แก้ด้วย `npm run seed:admin` (ปัญหา #17)

**5.3 ฟีเจอร์คลินิก** ✅ (backend 2026-12-11 — ดู §4.2.17)
- โมเดลใหม่ 3 ตัว: `Assessment`, `Recommendation`, `FollowUp` (§2.5)
- แพทย์: CRUD ใต้ `/api/doctor/patients/:patientId/{assessments,recommendations,follow-ups}` — 12 เส้น ผ่าน `requireAssignedPatient`
- ผู้ป่วย (อ่าน): `GET /api/my/recommendations`, `GET /api/my/follow-ups`
- **ข้อตกลง privacy:** แพทย์ไม่เห็นข้อมูลสุขภาพดิบของผู้ป่วยในเฟสนี้ (เห็นเฉพาะ record ที่ตัวเองสร้าง); หากต้องการ read-only summary ต้องอนุมัติเป็นงานใหม่
- **UI** อยู่ที่ `/doctor/patients/:patientId` (5.4) — เฉพาะแพทย์ที่ได้รับมอบหมาย

**5.4 Frontend** ✅ (S3–S11 เสร็จ 2026-12-11 — ดู §5.1b, §5.1c, `V19`, `V20`)
- ✅ `src/pages/doctor/` 6 ไฟล์: `DoctorDashboard`, `PatientList`, `PatientDetail`, `AssessmentPanel`, `RecommendationPanel`, `FollowUpPanel`
- ✅ `src/pages/admin/AdminDashboard.jsx`, `src/pages/admin/Assignments.jsx`, `src/services/adminService.js`
- ✅ `src/services/doctorService.js` ต่อท้าย 11 ฟังก์ชัน (patients/assessments/recommendations/follow-ups)
- ✅ route `DoctorArea`, เมนู Sidebar ตาม role, `RoleHome` redirect แทน placeholder
- ✅ Seed Admin (`npm run seed:admin`) + Admin Users API (`GET /api/admin/users?role=`)
- ✅ S9 security/API integration review, S10 README, S11 build/lint รอบสุดท้าย + Git status

**ตัดสินใจแล้วใน 5.3:** แพทย์เห็นเฉพาะ record ที่ตัวเองสร้าง (ไม่เห็นข้อมูลดิบ) · admin เท่านั้นที่มอบหมายได้ (5.2) · **ยังไม่ทำ** การแจ้งเตือนเมื่อมีคำแนะนำใหม่ — ถ้าต้องการให้เริ่มเป็นงานแยก
**ลำดับที่แนะนำ:** 5.2 ✅ → 5.3 ✅ → 5.4 UI ทีละส่วน (ตรวจด้วย `node --check` + `npm run build` โดยไม่ต้องรอ DB)

### 6.2 Phase 6 — ชุดทดสอบอัตโนมัติ (⛔ ยังไม่เริ่ม)
- ติดตั้ง `supertest`, เพิ่ม `test` script, เขียนชุดทดสอบ Auth/403/404/IDOR บน DB ทดสอบแยก (D4)
- **ยังไม่ตัดสินใจ:** วิธี DB ทดสอบ — A: Atlas db แยก (`..._test`) / B: `mongodb-memory-server` / C: MongoDB local
- **ยังไม่อนุมัติ:** การติดตั้ง dependency `supertest`

### 6.3 ปัญหาที่ยังไม่แก้ไข

| # | ปัญหา | ผลกระทบ | สถานะ |
|---|---|---|---|
| 1 | `role` ไม่ถูกบังคับใช้ฝั่ง frontend | UI ไม่สอดคล้องกับ `403` ของ backend | ✅ แก้แล้ว 2026-12-06 (§4.2.5–4.2.6) |
| 2 | `server.js` ไม่มี 404/global error handler | error หลุดทำให้ process ดับแบบไม่มีบริบท | ✅ แก้แล้ว 2026-12-01 (§4.2.4) |
| 3 | Controller ที่ยังกลืน stack trace (`error.message` เท่านั้น): `register` + `health`/`medication`/`appointment`/`medicalHistory`/`mentalHealth` | วินิจฉัยยาก | ⬜ Pending — `doctorApplicationController` พิมพ์ stack ครบทั้ง 3 handler แล้ว |
| 4 | `config/db.js` ใช้ `process.exit(1)` เมื่อ DB ต่อไม่ได้ | เซิร์ฟเวอร์ไม่ขึ้นเลย, debug ยาก | ยอมรับไว้ (พฤติกรรมเดิม) |
| 5 | Frontend ฮาร์ดโค้ด `http://localhost:5000` | ย้าย environment ไม่ได้ | ⬜ Pending (ไม่เร่งด่วน) |
| 6 | ESLint **121 error / 0 warning** (วัด 2026-12-07; baseline เดิม ~102) | ไม่ผ่าน CI ถ้าเปิดใช้ | ⬜ Pending |
| 7 | ไม่มี test อัตโนมัติ | ตรวจ regression ไม่ได้ | ⬜ Pending (Phase 6) |
| 8 | `.gitignore` ไม่มี `*.bak`/`*.backup` | ไฟล์สำรองรก `git status` | ✅ แก้แล้ว 2026-12-01 |
| 9 | `GET /api/health` ตอบ 401 ถ้าไม่มี token | ถ้าใช้เป็น infra health-check จะเข้าใจผิด | รับทราบ (พฤติกรรมเดิม) |
| 10 | `POST /api/auth/register` ไม่มี rate limit (มีเฉพาะ login) | สมัครซ้ำถี่/สแปมได้ | ⬜ Pending |
| 11 | `loginLimiter` เก็บสถานะใน memory | รีเซ็ตเมื่อรีสตาร์ท, ไม่แชร์ข้าม instance | ยอมรับไว้ (รัน instance เดียว) |
| 12 | JWT เก็บใน `localStorage` (`src/context/AuthContext.jsx`) | เสี่ยงถูกขโมยผ่าน XSS, ยังไม่มี CSP | ⬜ Pending |
| 13 | `npm audit` (backend) 7 ช่องโหว่ (3 moderate, 3 high, 1 critical) ใน dependency เดิม | DoS / `sanitizeFilter` ของ mongoose | ⬜ Pending (ยังไม่แก้) |
| 14 | Sidebar ไม่มีเมนูเฉพาะ doctor | ผู้ใช้บทบาท doctor เห็นเฉพาะ Settings (ยังไม่มีหน้าปลายทาง) | ✅ แก้แล้ว 2026-12-11 — Doctor Dashboard / My Patients (V19) + Doctor Profile (V22) |
| 15 | URL ที่ไม่รู้จัก redirect ไป `/` | ไม่มีหน้า 404 ของ frontend | ⬜ Pending (ไม่เร่งด่วน) |
| 16 | ยังไม่ทดสอบ frontend role gating บนเบราว์เซอร์จริง | ยืนยันได้แค่ build + อ่านโค้ด | 🟡 บางส่วน — ทดสอบ 3 roles + responsive 375/768/1440 + dark mode ด้วย headless Chrome (`V19` 33/33, `V22` 24/24); ยังไม่ได้ใช้บัญชีจริงของผู้ใช้ และไม่ได้ทดสอบ browser อื่น |
| 17 | ไม่มีช่องทางสร้าง/ตั้งค่า `admin` (ต้องแก้ DB) | endpoint admin ใช้ทดสอบจริงไม่ได้ถ้าไม่มี admin | 🟡 บางส่วน — มี `backend/scripts/seedAdmin.js` + `npm run seed:admin` แล้ว (2026-12-11) แต่ยังไม่เคยรันบน DB จริง (ต้องตั้ง `ADMIN_*` เอง) |
| 18 | Phase 5.1 ไม่มี UI | ส่งใบสมัคร/อนุมัติผ่านเว็บไม่ได้ | ✅ แก้แล้ว 2026-12-06 (§4.2.8); ระดับ API ผ่าน E2E 37/37 |
| 19 | `getMoodLabel` ถูกเรียกโดยไม่ส่ง `t` → `t is not a function` | component ไม่ render, หน้าว่าง | ✅ แก้แล้ว 2026-12-06 (§4.2.11) |
| 20 | Vite ซ้ำ 2 โปรเซส และไม่ล็อกพอร์ต 5173 | request ถูก CORS บล็อก, HMR สับสน | ✅ แก้แล้ว 2026-12-06 (§4.2.12) |
| 21 | nodemon ซ้ำ 2 ชุด (ชุดเก่าต่อ Mongo ค้างโดยไม่ฟังพอร์ต) | connection ซ้ำซ้อน, สับสนว่าโค้ดถูกรีสตาร์ทด้วยตัวไหน | ✅ ปิดแล้ว 2026-12-06 (§4.2.13) |
| 22 | `.env` ยังชี้ DB ทดสอบ `phd_phase54_test` | ถ้าใช้เว็บจริงตอนนี้ ข้อมูลจริงไม่ถูกแตะ แต่ข้อมูลทดสอบจะไม่ตรงกับของผู้ใช้ | 🟡 รออนุมัติคืนค่าตาม §4.7 (เจ้าของสั่งคงไว้ก่อน 2026-12-12) |

### 6.4 ⛔ Blocked

| รายการ | เหตุผลที่ติด | สิ่งที่ต้องได้ |
|---|---|---|
| Phase 6 (Tests) | ต้องเลือกวิธี DB ทดสอบ + ติดตั้ง `supertest` | คำอนุมัติแนวทาง + การติดตั้ง dependency |
| ยืนยัน login ด้วยบัญชีจริง | ต้องใช้ credential ของเจ้าของ (ห้ามเดา/บันทึก) | เจ้าของทดสอบเองแล้วรายงานผล |

> ปัญหา login 500 **ไม่ blocked แล้ว** — แก้ที่ Atlas whitelist และยืนยันผลแล้ว

### 6.5 ขั้นตอนถัดไป (ลำดับที่แนะนำ)

1. ~~**Phase 5.4 ที่เหลือ (S9–S11)**~~ ✅ เสร็จ 2026-12-11 (§5.1c, `V20`) · ~~**Doctor UI/UX Redesign D1–D4**~~ ✅ เสร็จ 2026-12-11 (§5.1e, `V22`) — ถัดไปคือ Phase 6
2. **ทดสอบ Phase 3–4 แบบ E2E** — ต้องได้วิธี DB ทดสอบก่อน: user จริง login แล้วเรียก API ทั้ง 20 endpoint, doctor/admin ได้ `403`, UI แสดง 403 ถูกต้อง
   - *ความคืบหน้า: E2E ของ Phase 5.1 เสร็จแล้ว 37/37 (`V8`); ยังเหลือ API สุขภาพ 20 endpoint และการคลิกทดสอบ UI แต่ละ role*
3. **ตกลงวิธี DB ทดสอบ (A/B/C) + ขออนุญาตติดตั้ง `supertest`** ก่อนเริ่ม Phase 6
4. ให้เจ้าของทดลอง login ด้วยบัญชีจริงบนหน้าเว็บ (ยืนยัน `bcrypt.compare` + `generateToken`) — ถ้าพังมี stack trace ใน log แล้ว
5. งานเล็ก: rate limit ที่ `register`, หน้า 404 frontend, dependency จาก `npm audit`, seed script สำหรับ admin (ปัญหา #17)

### 6.6 งานปรับปรุงเล็ก ๆ ที่ยังไม่ได้รับอนุมัติ
- เพิ่ม stack trace log ใน catch ของ `register` และ controller สุขภาพที่เหลือ (ปัญหา #3; `authController.js:162` เดิมกลืน stack)
- แก้ ESLint **121 error** ที่มีอยู่ (ปัญหา #6; baseline เดิม ~102)

### 6.7 ⬜ รออนุมัติ — การจัดการไฟล์สำรอง 75 ไฟล์
- **สถานะ:** ตรวจแล้วครบ **75 ไฟล์ (988 KB)** — 74 เดิม + `.pre-phase5.3.bak` 1; ทุกไฟล์ถูก ignore — **ยังไม่ลบ/ไม่ย้ายตามคำสั่ง**
- ทางเลือก: **A** ย้ายเข้า `_backups/<วันที่>/` · **B** บีบเป็น zip เดียว · **C** ลบหลัง commit checkpoint (ปลอดภัยที่สุด แต่ยัง commit ไม่ได้) · **D** เก็บเฉพาะชุดล่าสุด
- เงื่อนไข: ถ้าจะลบ ต้องมี git checkpoint ก่อน เพราะงาน 63 tracked modified + 20 untracked ยังไม่ถูก track → git กู้ไฟล์เดิมไม่ได้

### 6.8 ✅ ดำเนินการแล้ว — ยกเลิกเอกสารเดิม 3 ไฟล์ (2026-12-07)
- ลบ `PROJECT_CONTEXT.md`, `PROJECT_PROGRESS.md`, `CHANGELOG.md` แล้ว — หลังยืนยันว่า `.bak` ของทั้ง 3 ไฟล์มีอยู่และเปิดอ่านได้
- `README.md` ไม่มีการอ้างเอกสารเดิม จึงไม่ต้องแก้; ค้นหาทั้งโปรเจกต์แล้วไม่เหลือการอ้างชื่อไฟล์เดิม
- รายละเอียด/ตารางหลักฐาน: §3.5 · บันทึกใน Changelog: §5.4

---

## 7. Verification Log

### 7.0 วิธีอ่าน
- หัวข้อ **7.1–7.18 = V1–V18** (เรียงตามเวลา); 7.19 = ข้อยุติความขัดแย้ง; 7.20 = ข้อจำกัดรวม
- ทุกรายการคือ **คำสั่ง/การตรวจที่รันจริง** ใน Session ที่ระบุ — ไม่ใช่การคัดลอกผลรอบก่อน ยกเว้นจะเขียนว่า "บันทึกย้อนหลัง"
- "✅" = ผลตรงตามที่ออกแบบ · "⚠️" = ผลไม่ชัด/สรุปไม่ได้/พบความไม่ตรง · "🟡" = ผ่านบางส่วน
- ข้อจำกัดของแต่ละ Session อยู่ท้ายตาราง — **ห้ามตีความว่า "ทดสอบผ่าน" เกินกว่าที่ระบุ**

### 7.1 V1 — 2026-11-26: Login 500, stack log และตรวจเอกสาร

| # | คำสั่ง/การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | `curl POST /api/auth/login` ก่อน whitelist | `code=000`, `curl_exit=7` (connection refused) — ไม่มี listener `:5000` |
| 2 | สตาร์ท backend | log `MongoDB Connection Error: ... IP whitelist` → `[nodemon] app crashed` |
| 3 | หลัง whitelist IP + สตาร์ทใหม่ | `MongoDB Connected`, `Database Name: personal_health_dashboard`, `Server running on port 5000` |
| 4 | `curl POST /api/auth/login` (อีเมลไม่มีในระบบ) | `401` ใน ~0.098s / 0.258s; body `{"message":"Invalid email or password"}`; `GET /` → 200 |
| 5 | `diff authController.js.pre-logging.bak authController.js` | `162a163` → เพิ่ม 1 บรรทัด |
| 6 | `sed -n 160,166p backend/controllers/authController.js` | พบ `Login error:` (`:162`) และ `Login error stack:` (`:163`) |
| 7 | `node --check backend/controllers/authController.js` | `syntax_ok` |
| 8 | `netstat` แล้วกรอง `:5000` | `LISTENING PID 6056` (IPv4 + IPv6) |
| 9 | `tasklist /FI "PID eq 23160"` | ไม่พบโปรเซส → แก้เอกสารตามจริง (§5.17) |
| 10 | `curl POST /api/auth/login` (ตรวจซ้ำ 22:24) | `401` ใน 0.261s |
| 11 | `git status --porcelain` แล้วนับบรรทัด `^ M` | `54` — **snapshot ณ 2026-11-26** (ปัจจุบัน 63 ไฟล์ ดู V13/V14) |
| 12 | `git status` แล้วนับบรรทัดที่มี `.bak`/`.backup` | `28` (session นี้ 1 + เดิม 27) |
| 13 | `git status` แล้วนับบรรทัดเอกสาร 3 ไฟล์ (regex เดิม) | `3` |
| 14 | `ls -l` เอกสาร 3 ไฟล์ | 17,988 / 15,815 / 9,904 bytes (ณ ขณะนั้น) |

**ข้อจำกัด:** ยังไม่มี stack trace ของ 500 จริงให้ตรวจ (ไม่เกิดซ้ำหลัง whitelist) และไม่ได้ทดสอบ login ด้วยบัญชีจริง (ไม่มี credential)

### 7.2 V2 — 2026-12-01: ชุดความปลอดภัยพื้นฐาน

| # | คำสั่ง/การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | `node --check` บน `server.js`, `routes/authRoutes.js`, `middleware/rateLimitMiddleware.js` | `syntax_ok` |
| 2 | `node -e "require('helmet');require('express-rate-limit')"` (ใน `backend/`) | `deps_load_ok` |
| 3 | Express app ชั่วคราว (ไม่ต่อ DB) ยิง `POST /login` 6 ครั้ง | `401,401,401,401,401,429`; ครั้งที่ 6 `{"message":"Too many login attempts. Please try again in 15 minutes."}` |
| 4 | เรียก path ที่ไม่มี | `404` + `{"message":"Not found"}` |
| 5 | `git status --porcelain --ignored backend/.env` | `!! backend/.env` (ยังถูก ignore) |
| 6 | `git add --dry-run backend/.env.example backend/middleware/rateLimitMiddleware.js` | `add '...'` ทั้งสอง (track ได้) |
| 7 | `git check-ignore -v` ไฟล์ `.bak` 4 ไฟล์ | match `*.bak` (`.gitignore:31`) |
| 8 | `npm audit` (backend) | 7 ช่องโหว่: 3 moderate, 3 high, 1 critical (`body-parser`, `brace-expansion`, `minimatch`/`nodemon`, `mongoose`) — dependency เดิม ยังไม่แก้ |

**ข้อจำกัด:** ไม่ได้บูตเซิร์ฟเวอร์จริง (ต้องเชื่อม Atlas) → header ของ `helmet` และ error handler ยังไม่ถูกยืนยัน end-to-end; ไม่ได้ทดสอบบนเบราว์เซอร์

### 7.3 V3 — 2026-12-01: ยืนยันขอบเขต RBAC (อ่านโค้ด/เอกสารเท่านั้น)
- ตรวจ `git status --short --branch` → branch `portfolio` + งานเดิมที่ยังไม่ commit
- ตรวจ `User.js`, middleware, routes 5 กลุ่ม → ยังไม่มีตัวตรวจบทบาท, ไม่พบ `doctorStatus`/`requireApprovedDoctor`
- ทบทวนผลทดสอบเดิม (V1, V2) — **ไม่มีการรันชุดทดสอบ เปิดแอป หรือเชื่อม DB เพิ่ม**

### 7.4 V4 — 2026-12-06: Phase 3 RBAC

| # | คำสั่ง/การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | `node --check` 7 ไฟล์ (`User.js`, `rbacMiddleware.js`, routes 5) | PASS 7/7 |
| 2 | `node -e` require `models/User` (compile schema, ไม่ต่อ DB) | `doctorStatus` enum 4 ค่า default `none`; index `[{email:1},unique]` + `[{role:1,doctorStatus:1}]` |
| 3 | Express app ชั่วคราว (พอร์ตสุ่ม) ทดสอบ middleware 9 กรณี | PASS 9/9 — ไม่มี token 401; ไม่มี `req.user` 401; user 200; doctor 403; admin 403; user+pending 200; doctor+approved 200; doctor+pending 403; user ผ่าน `requireApprovedDoctor` 403 |
| 4 | ตรวจ `router.stack` จริงของ routes 5 ไฟล์ + เรียก middleware กลางด้วย `req` จำลอง | PASS 20/20 endpoint มี chain `[protect, patientOnly, handler]` |
| 5 | `cmp` ไฟล์สำรอง 6 ไฟล์กับต้นฉบับก่อนแก้ + `wc -c` | identical ทุกไฟล์, 504–654 bytes (> 0) |
| 6 | `git status --short` แล้วนับบรรทัดที่มี `pre-rbac` | `0` (ถูก ignore) |
| 7 | `git log --oneline -1` / `rev-list --count HEAD` | `d27a4fd "Add portfolio README"`, 3 commits |
| 8 | `ls -l` ไฟล์ห้ามแตะ (`authController.js`, `authMiddleware.js`, `server.js`, `package*.json`, `.gitignore`) | mtime เดิม (Aug 31 – Dec 1) |

**ปัญหาที่พบระหว่างทดสอบ (แก้ที่สคริปต์ ไม่ใช่โค้ดโปรเจกต์):** (1) สคริปต์รอบแรกนับ chain ของ `router.route()` เป็น 3 แทน 6 ทำให้ FAIL 2 รายการชั่วคราว (2) `_id: false` ใน nested path ของ `doctorApplication`/`doctorReview` ไม่มีผลกับ Mongoose (มีผลเฉพาะ subdocument Schema) และไม่ได้สร้าง subpath `_id` เกินมา — คงไว้ตามสเปก
**ข้อจำกัด:** ไม่ได้เชื่อม Atlas/สตาร์ทเซิร์ฟเวอร์จริง/ทดสอบ E2E หรือเบราว์เซอร์; middleware ทดสอบด้วย `req.user` จำลอง (ไม่ผ่าน DB lookup ของ `protect` จริง)

### 7.5 V5 — 2026-12-06: ตรวจ Phase 4

| # | คำสั่ง/การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | อ่าน `ProtectedRoute.jsx`, `AppRoutes.jsx`, `RoleHome.jsx`, `Forbidden.jsx`, `PatientDataProviders.jsx`, `App.jsx`, `Sidebar.jsx`, `DashboardLayout.jsx` | พบ role gating ครบตาม §4.2.6 |
| 2 | `npm run build` | `✓ built in 722ms`, exit 0 |
| 3 | `git status --porcelain` (เฉพาะ `src/`) | `M` = `App.jsx`, `Sidebar.jsx`, `routes/AppRoutes.jsx`, `routes/ProtectedRoute.jsx`; `??` = `pages/RoleHome.jsx`, `pages/Forbidden.jsx`, `context/PatientDataProviders.jsx` |
| 4 | `git status` แล้วนับบรรทัด `^ M` | `62` tracked modified; untracked (ไม่รวม `.bak`) 14 |
| 5 | ค้นคำ `assignment`, `Assignment`, `requireApprovedDoctor` ทั่ว `backend/` | `requireApprovedDoctor` มีแค่ใน `rbacMiddleware.js` (export, ไม่ผูก route); ไม่มี assignment model/controller/route |
| 6 | ตรวจ `User.js` | `doctorStatus` 4 ค่า, `doctorApplication` 5 ฟิลด์, `doctorReview` 4 ฟิลด์, index `{role:1,doctorStatus:1}` |

**ข้อจำกัด:** ไม่ได้เชื่อม DB/สตาร์ทแอป/เปิดเบราว์เซอร์

### 7.6 V6 — 2026-12-06: Phase 5.1 backend

| # | คำสั่ง/การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | `node --check` 3 ไฟล์ | ผ่าน 3/3 |
| 2 | ทดสอบ controller logic ด้วย stub `User` model | PASS 25/25 — 409 pending/approved/role doctor, 400 validation, 201 + trim + `submittedAt`, ล้าง `doctorReview` เมื่อสมัครใหม่, filter/sort/limit, 409 non-pending, approve → `role=doctor`, reject → คง `role=user`, ตรวจ `reviewedBy`/`reviewedAt` |
| 3 | ทดสอบ route wiring บน Express พอร์ตสุ่ม (stub `protect`) | PASS 7/7 — POST: ไม่มี token 401, doctor 403, user 201; GET admin: user 403, admin 200; PATCH: non-admin 403, admin 200 |
| 4 | รวมผล | **32 passed, 0 failed** (exit 0) |
| 5 | `diff -u server.js.pre-phase5.1.bak backend/server.js` | เพิ่มเฉพาะ 6 บรรทัด, CRLF เดิมคงอยู่; `cmp` backup identical ก่อนแก้ |
| 6 | ลบ `backend/tmp-phase51-check.js` | ไม่พบไฟล์ค้าง |
| 7 | `git status --porcelain` | tracked modified 62 (เท่าเดิม), untracked 16 |

**ข้อจำกัด:** ไม่ได้เชื่อม MongoDB — logic ทดสอบด้วย model จำลอง, wiring ใช้ `protect` จำลอง; ยังไม่มี E2E, ไม่มี UI, ไม่มีบัญชี admin

### 7.7 V7 — 2026-12-06: Phase 5.1 UI

| # | คำสั่ง/การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | อ่าน `AppRoutes.jsx`, `Sidebar.jsx`, UI ใหม่ 3 ไฟล์ | พบ lazy import 2 หน้า, `PatientOnlyArea`/`AdminArea`, 2 route, เมนูตาม role, service 4 ฟังก์ชัน |
| 2 | `npx eslint` 6 ไฟล์ | exit 0 — `0 problems` |
| 3 | `npm run build` | `✓ built in 753ms`, exit 0 — มี chunk `DoctorApplication`/`DoctorApplications`/`doctorService` |
| 4 | `git status --porcelain` (grep ไฟล์เกี่ยว) | `M` = `Sidebar.jsx`, `AppRoutes.jsx`; `??` = `DoctorApplication.jsx`, `RoleHome.jsx`, `doctorService.js`, `src/pages/admin/` |
| 5 | นับไฟล์ | 62 modified, 19 untracked |
| 6 | `ls -l` UI ใหม่ | `doctorService.js` 1,511 B, `DoctorApplication.jsx` 9,680 B, `admin/DoctorApplications.jsx` 11,547 B |

**ข้อจำกัด:** ไม่ได้เชื่อม DB/สตาร์ทแอป/เปิดเบราว์เซอร์ → flow สมัคร → อนุมัติ → login ใหม่ **ยังไม่ทดสอบ E2E ในรอบนั้น** (ปิดช่องว่างภายหลังด้วย V8 ระดับ API)

### 7.8 V8 — 2026-12-06: E2E workflow สมัครแพทย์

| # | คำสั่ง/การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | `POST /api/auth/register` 3 บัญชี `@example.test` | สำเร็จ 3/3 |
| 2 | `POST /api/doctor-application` ด้วย user token | `201`, `doctorStatus="pending"` + `submittedAt` |
| 3 | สมัครซ้ำขณะ `pending` | `409` |
| 4 | `GET /api/admin/doctor-applications` | `200` — เห็นใบสมัคร pending |
| 5 | endpoint admin ด้วย patient token | `403` |
| 6 | เลื่อน role บัญชีทดสอบเป็น `admin` ใน DB แล้ว `PATCH .../:userId` (`approved`) | สำเร็จ; `role="doctor"` + `doctorStatus="approved"` |
| 7 | login ใหม่ → `GET /api/health` | login สำเร็จ, `GET /api/health` → `403` |
| 8 | flow ปฏิเสธ (`rejected`) แล้วยื่นใหม่ | `doctorStatus="rejected"`; ยื่นใหม่ได้ (ไม่ติด 409) |
| 9 | ลบบัญชีทดสอบ + ตรวจ DB | เหลือ **6 users `role="user"` ทั้งหมด**, ไม่พบ `@example.test` |
| 10 | สรุปผลสคริปต์ | **37 passed, 0 failed** |

**ข้อจำกัด:** ทดสอบระดับ API (ไม่ได้คลิกผ่าน UI); ต้องสร้าง admin ด้วยการแก้ DB ตรง (ปัญหา #17) — บัญชีจริงไม่ถูกแตะ; สคริปต์/บัญชีทดสอบถูกลบหลังทดสอบ; ไม่ได้ทดสอบ API สุขภาพทั้ง 20 endpoint

### 7.9 V9 — 2026-12-06: แก้บั๊ก mood label

| # | คำสั่ง/การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | ตรวจ `src/utils/moodLabel.js` | `getMoodLabel(mood, t)` เรียก `t(key)` โดยไม่กัน undefined |
| 2 | grep call site | พบ 5 จุดใน 4 ไฟล์ที่ไม่ส่ง `t` |
| 3 | หลังแก้: `npx eslint` 4 ไฟล์ + `npm run build` | eslint 0 problems; `✓ built in 1.51s` |
| 4 | headless Chrome + CDP เปิด `/login`, `/`, `/mental-health` | **0 exception / 0 console error**; label แสดงภาษาไทย |

**ข้อจำกัด:** ตรวจด้วยบัญชีที่มีข้อมูลสุขภาพ (บัญชีไม่มีข้อมูลจะไม่ render การ์ดอารมณ์ — พฤติกรรมปกติ); ไม่ได้ทดสอบสลับภาษาครบทุกคีย์; ไม่ได้ตรวจภาพหน้าจอ

### 7.10 V10 — 2026-12-06: Vite `:5173` + CORS

| # | คำสั่ง/การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | command line + `/package.json` ของ PID 23272 / 41396 | ทั้งคู่เป็น Vite ของ `vite-health-dashboard` |
| 2 | ปิด Vite ซ้ำแล้วเปิดใหม่ | เหลือ PID 35864 ฟัง `:5173` ตัวเดียว; 5174 ไม่มี listener |
| 3 | เปิด Vite ชุดที่สอง | `Error: Port 5173 is already in use` |
| 4 | `curl :5000/` | `200` |
| 5 | preflight `OPTIONS /api/auth/login` ด้วย `Origin: http://localhost:5173` | `204` + `Access-Control-Allow-Origin: http://localhost:5173` |
| 6 | preflight ด้วย `Origin: http://localhost:5174` | `403` |
| 7 | `GET /api/auth/me` (ไม่มี token) | `401` + ACAO |
| 8 | `netstat` หลังงาน | `:5000` PID 45788, `:5173` PID 35864 |

**ข้อจำกัด:** ตรวจด้วย `curl`/`netstat` ไม่ได้ทดสอบข้าม origin จากเบราว์เซอร์ทั้งหมด; แก้เฉพาะ `vite.config.js` — backend ไม่ถูกแก้

### 7.11 V11 — 2026-12-06: ErrorBoundary

| # | คำสั่ง/การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | `npx eslint src/App.jsx src/components/ErrorBoundary.jsx` | exit 0 — `0 problems` |
| 2 | `npm run build` (หลังคืน `AppRoutes.jsx`) | `✓ built in 757ms`, exit 0 |
| 3 | headless Chrome + CDP เปิด route ทดสอบชั่วคราวที่ `throw` | **7/7 passed** — fallback heading, ปุ่ม “ลองอีกครั้ง”, ปุ่ม “กลับหน้าหลัก” แสดง; `document.body.innerText` 161 ตัวอักษร → ไม่ใช่หน้าจอขาว |
| 4 | console error ระหว่างทดสอบ | 3 entries มีข้อความ error ที่ throw (`TEST: render crash ...`) → boundary log ผ่าน `componentDidCatch` |
| 5 | ตรวจว่า fallback แสดง `error.message` ใน `<details>` | **สรุปไม่ได้** — `<details>` ปิดอยู่จึงไม่ปรากฏใน `innerText`; assertion ที่เขียนไว้ผ่านแบบไม่จำเพาะเจาะจง |
| 6 | คืนค่า: `cp AppRoutes.jsx.pre-eb-check.bak AppRoutes.jsx` + `diff -q` | identical |
| 7 | ค้น `__eb-check`, `__ErrorBoundaryCheck` ใน `src/` + `ls tmp-*.cjs` | ไม่พบ |
| 8 | ปิด Chrome ทดสอบ + ลบโปรไฟล์ | ไม่เหลือโปรเซส/โฟลเดอร์ |
| 9 | `git status --porcelain` | tracked modified **63**, untracked (ไม่รวม `.bak`) **20**; HEAD `d27a4fd`, 3 commits |

**ข้อจำกัด:** ทดสอบเฉพาะ error ตอน render; ไม่ได้ทดสอบ error จาก event handler/async/API จริง; ไม่ได้ตรวจภาพหน้าจอ (DOM text); ไม่ได้เชื่อม DB

### 7.12 V12 — 2026-12-06: เอกสารย้อนหลัง (ไม่รันทดสอบซ้ำ)
- บันทึกผลของ V8/V9/V10 ลงเอกสารย้อนหลังโดย **ไม่ได้รัน E2E/CDP ซ้ำ** และไม่แตะ MongoDB ในรอบบันทึก
- ตรวจหลักฐานบนเครื่อง: `vite.config.js`, backup 5 ไฟล์, call site `getMoodLabel`
- สำรองเอกสาร: `PROJECT_PROGRESS.md.pre-retro-doc.bak`, `CHANGELOG.md.pre-retro-doc.bak`
- เพิ่มหัวข้อ 1.10–1.12 + 20–23 (PROGRESS เดิม) และ 3 entry (CHANGELOG เดิม); ตรวจหัวข้อ/ลิงก์/อักขระหลงเหลือ (แก้คำผิด/อักขระต่างภาษา 3 จุดระหว่างเขียน)

### 7.13 V13 — 2026-12-07: รวมเอกสารเป็น `PROJECT.md` (รอบนี้)

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | อ่าน `PROJECT_CONTEXT.md` ครบ | 239 บรรทัด — ครบ 9 หัวข้อ (ข้อมูลโปรเจกต์, Tech Stack, โครงสร้าง, Database, Authentication/Endpoints, Roles/D1–D5, ฟีเจอร์เดิม, ข้อตกลง 10 ข้อ, ข้อจำกัด) |
| 2 | อ่าน `PROJECT_PROGRESS.md` ครบ (เลข § ในแถวนี้เป็นของเอกสารเดิม) | 588 บรรทัด — สรุป Phase, หัวข้อ 1.1–1.12, 2–4, 5–8, 9 (ปัญหา 21 ข้อ), 10, 11, 12–23 |
| 3 | อ่าน `CHANGELOG.md` ครบ | 331 บรรทัด — 16 entry (รวม "ก่อน Session นี้" และฐานโปรเจกต์) + บันทึกเพิ่มเติม |
| 4 | ตรวจไฟล์สำรอง | **66 ไฟล์ / 716 KB** ณ ขณะนั้น — root 17, `backend/` 10, `src/` 39; ทุกไฟล์ถูก ignore (`.gitignore:31` = `*.bak`, `:32` = `*.backup`) — **ไม่ลบ/ไม่ย้าย** (ปัจจุบัน 75 ไฟล์ / 988 KB, §3.3) |
| 5 | ตรวจโค้ดประกอบ (ยืนยันก่อนบันทึก) | `server.js` mount 8 กลุ่ม route (`:55–:62`); `rbacMiddleware.js` export 2 ฟังก์ชัน; `patientOnly = requireRole("user")` ใน routes; `User.js` มี `doctorStatus`/`doctorApplication`/`doctorReview`/index; `App.jsx` มี `ErrorBoundary` ครอบ; scripts ไม่มี test ทั้งสองฝั่ง |
| 6 | `git log --oneline` / `git status` | HEAD `d27a4fd`, 3 commits; tracked modified **63**; untracked (ไม่รวม `.bak`) **20** ก่อนสร้าง `PROJECT.md` (→ 21 หลังสร้าง; หลังลบเอกสารเดิม = **18**, `V15`) |
| 7 | ตรวจข้อยุติความขัดแย้ง | 5 จุด — ดู §7.18 |
| 8 | ตรวจเนื้อหาครบ/ไม่ซ้ำ | ครบทั้ง 7 หัวข้อตามที่กำหนด; ผลทดสอบรวมไว้ที่ §7 และอ้างด้วยรหัส V; ไม่มีการเขียนผลทดสอบซ้ำใน §4/§5 |
| 9 | ไม่แก้ source code / ไม่ commit / ไม่ push | ยืนยันด้วยรายการไฟล์ที่สร้างในรอบนี้: `PROJECT.md` เท่านั้น |

**ไฟล์สำรอง 66 ไฟล์ (จัดกลุ่ม — ตรวจเมื่อ 2026-12-07):**

*root (17):* `.gitignore.pre-security.bak` · `CHANGELOG.md.pre-{error-boundary-doc, phase4-doc, phase5.1-doc, phase5.1-ui-doc, rbac-decision, rbac-impl, retro-doc}.bak` (7) · `PROJECT_CONTEXT.md.pre-phase4-doc.bak` · `PROJECT_PROGRESS.md.pre-{error-boundary-doc, phase4-doc, phase5.1-doc, phase5.1-ui-doc, rbac-decision, rbac-impl, retro-doc}.bak` (7) · `vite.config.js.pre-vite-port.bak`

*backend (10):* `controllers/authController.js.pre-logging.bak` · `models/User.js.pre-rbac.bak` · `routes/appointmentRoutes.js.pre-rbac.bak` · `routes/authRoutes.js.pre-security.bak` · `routes/healthRoutes.js.pre-rbac.bak` · `routes/medicalHistoryRoutes.js.pre-rbac.bak` · `routes/medicationRoutes.js.pre-rbac.bak` · `routes/mentalHealthRoutes.js.pre-rbac.bak` · `server.js.pre-phase5.1.bak` · `server.js.pre-security.bak`

*src (39):*
- `App.jsx.pre-error-boundary.bak`, `App.jsx.pre-role-gating.bak`
- `components/` (17): `HealthChart.jsx.bak`, `HealthColorChart.jsx.backup`, `MentalHealthCard.jsx.bak`, `MentalHealthCard.jsx.pre-mood-label-fix.bak`, `MentalHealthSummaryCard.jsx.bak`, `MentalHealthSummaryCard.jsx.pre-mood-label-fix.bak`, `MoodSummaryCard.jsx.bak`, `MoodSummaryCard.jsx.pre-mood-label-fix.bak`, `Notification.before-i18n.jsx.bak`, `Notification.jsx.bak`, `OverallHealthCard.jsx.backup`, `RecommendationCard.jsx.bak`, `RiskFactorCard.jsx.bak`, `RiskSummaryCard.jsx.bak`, `Sidebar.jsx.pre-phase5.1-ui.bak`, `Sidebar.jsx.pre-role-gating.bak`, `SummaryCard.jsx.bak`
- `context/` (6): `AppointmentContext.jsx.bak`, `HealthContext.jsx.bak`, `MedicalContext.jsx.bak`, `MedicationContext.jsx.bak`, `MentalHealthContext.jsx.bak`, `ThemeContext.jsx.bak`
- `pages/` (7): `AIAssistant.jsx.backup`, `AIAssistant.jsx.bak`, `Dashboard.jsx.backup`, `Dashboard.jsx.bak`, `MentalHealth.jsx.bak`, `MentalHealth.jsx.pre-mood-label-fix.bak`, `RoleHome.jsx.pre-phase5.1-ui.bak`
- `routes/` (3): `AppRoutes.jsx.pre-phase5.1-ui.bak`, `AppRoutes.jsx.pre-role-gating.bak`, `ProtectedRoute.jsx.pre-role-gating.bak`
- `utils/` (4): `mentalHealthRule.js.bak`, `moodLabel.js.bak`, `overallHealthRule.js.backup`, `pingpongRule.js.backup`

**วิธี rollback:** `cp <ไฟล์>.bak <ไฟล์เดิม>` (ตรวจ `diff` ก่อนทับ)

### 7.14 V14 — 2026-12-07: ตรวจทาน `PROJECT.md` ทีละหัวข้อ (รอบที่ 2)

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | `package.json` ทั้งสองฝั่ง เทียบ §2.1–2.2 | version ตรงทุกตัว (react ^19.2.8, vite ^8.2.0, tailwind ^4.3.3, express ^5.2.1, mongoose ^9.9.2, helmet 8.3.0, express-rate-limit 8.7.5); Node ที่รันจริง = **v24.23.0** (เอกสารเดิมระบุ v25.8.1 = snapshot) |
| 2 | อ่าน `server.js`, `config/db.js`, routes 7 ไฟล์, `rbacMiddleware.js`, `authMiddleware.js` | mount 8 กลุ่ม (`:55–62`) ✓, CORS 2 origin ✓, `app.listen` อยู่ที่ `:97` (ไม่ใช่ `:65`), connect `db.js:9` + exit `:15`; `protect` ตอบ 401 3 ข้อความที่ต่างจาก RBAC |
| 3 | อ่าน models 6 ไฟล์ | ฟิลด์/enum/`timestamps` ตรงตาม §2.5; index `{role:1, doctorStatus:1}` ที่ `User.js:59` ✓; มี `timestamps` ครบทั้ง 6 |
| 4 | อ่าน `App.jsx`, `PatientDataProviders.jsx`, `AppRoutes.jsx`, `ProtectedRoute.jsx`, `RoleHome.jsx`, `Sidebar.jsx`, `ErrorBoundary.jsx` | provider รวม **8 ตัว** (5 ตัวอยู่ใน subtree ผู้ป่วย) — แก้จาก "7"; role gating ครบ; `<details>` แสดง `error.message` มีจริง (บรรทัด 60–77) |
| 5 | `git status --porcelain` แยกโฟลเดอร์ | tracked modified **63** = root 2 + backend 20 + frontend 41 (controllers 6, models 5, routes 6, server 1, packages 2; App 1, components 12, ui 3, context 7, pages 10, routes 2, services 3, utils 3); untracked **21** (รวม `PROJECT.md`) |
| 6 | `npx eslint .` | **121 errors, 0 warnings**, exit 1 — เอกสารเดิมบันทึก ~102 |
| 7 | `git log --format` / `git tag` | 3 commits วันที่ 2026-09-17 ทั้งหมด (`c8e12b4`, `927cdcf`, `d27a4fd`); ไม่มี tag |
| 8 | `find` + `du` ไฟล์ `.bak`/`.backup` | **66 ไฟล์ / 716 KB** ณ ขณะนั้น — root 17, `backend/` 10, `src/` 39 (หลังสำรอง `PROJECT.md` = 67 ไฟล์ / 832 KB, `V15`) |
| 9 | ตรวจชื่อ backup ที่ §5 อ้าง | มีจริงทุกไฟล์ (`.pre-error-boundary-doc`, `.pre-phase4-doc`, `.pre-phase5.1*`, `.pre-rbac-impl`, `.pre-retro-doc`); `authController.js.pre-logging.bak` = 4,039 B |
| 10 | `grep "localhost:5000" src` | 9 จุดใน 9 ไฟล์ (ปัญหา #5 ยังจริง) |
| 11 | `grep -c "^## " CHANGELOG.md` | 16 entry ตรงกับที่ V13 ระบุ |
| 12 | ตรวจ `PROJECT_CONTEXT.md`, `PROJECT_PROGRESS.md`, `CHANGELOG.md` | 239 / 588 / 331 บรรทัด — ณ รอบนั้นไม่ถูกแก้/ไม่ถูกลบ (mtime 2026-12-06); ลบภายหลังใน `V15` |
| 13 | แก้เอกสารตามผลตรวจ 15 จุด | แก้เฉพาะ `PROJECT.md`; ไม่แตะ source/backup/เอกสารเดิม; ไม่ commit/push |

**ข้อจำกัด:** ตรวจแบบอ่าน/รันคำสั่งอ่านอย่างเดียว ไม่ได้รันทดสอบแอปหรือเชื่อม DB; ตัวเลขของ Session ก่อน (V1–V12) ยังเป็น snapshot ตามวันเวลา — ตัวเลขที่ยืนยัน ณ 2026-12-07 คือชุดในตารางนี้

### 7.15 V15 — 2026-12-07: สำรอง `PROJECT.md` + ยกเลิกเอกสารเดิม 3 ไฟล์

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | `cp PROJECT.md PROJECT.md.pre-next-session.bak` + `cmp` | **identical** — 116,620 B ทั้งสองไฟล์ |
| 2 | `git check-ignore -v` ไฟล์สำรองใหม่ | match `*.bak` (`.gitignore:31`) → ไม่ปรากฏใน `git status` |
| 3 | `ls` / `wc -l` / `head` ของ `.bak` 3 เอกสารเดิม | ครบ 3 ไฟล์ อ่านได้: CONTEXT 234, PROGRESS 491, CHANGELOG 282 บรรทัด (เวอร์ชันล่าสุดของแต่ละไฟล์) |
| 4 | เทียบกับต้นฉบับก่อนลบ | 239 / 588 / 331 บรรทัด — `.bak` เป็นเวอร์ชันก่อนหน้า (ไม่ตรงทุกไบต์); เนื้อหาที่ครบถ้วนอยู่ใน `PROJECT.md` |
| 5 | `rm` เอกสารเดิม 3 ไฟล์ | ลบสำเร็จ; `ls` ยืนยันไม่พบไฟล์ |
| 6 | ตรวจ `README.md` | ไม่มีการอ้าง `PROJECT_CONTEXT.md`/`PROJECT_PROGRESS.md`/`CHANGELOG.md` |
| 7 | `grep -rn` ทั้งโปรเจกต์ (ยกเว้น `.bak`, `node_modules`, `.git`) | ไม่เหลือการอ้างชื่อเอกสารเดิมในไฟล์ที่ใช้งาน |
| 8 | `git status --porcelain` | untracked 21 → **18**; tracked modified **63** (เท่าเดิม) |
| 9 | จำนวน/ขนาดไฟล์สำรอง | **67 ไฟล์ / 832 KB** — ไม่ลบ/ไม่ย้าย |
| 10 | `git log --oneline -1` | `d27a4fd`, 3 commits — HEAD ไม่เปลี่ยน |

**ข้อจำกัด:** ไม่ได้ทำสำเนาเวอร์ชันสุดท้ายของเอกสารเดิมเพิ่มก่อนลบ (ตามจำนวน backup 67 ที่กำหนด) — เนื้อหาอ้างอิงได้จาก `PROJECT.md` และ `.bak` เวอร์ชันก่อนหน้า; ไม่ได้รันทดสอบแอปในรอบนี้

### 7.16 V16 — 2026-12-10: Read-only Audit + แก้ Comment C1–C3 / README R1–R3

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | `grep -rn` `TODO\|FIXME\|HACK\|XXX` ทั้งโปรเจกต์ | **0 รายการ** |
| 2 | ดึง Comment ทั้งหมดจาก `src/` + `backend/` | 120 บรรทัด — พบ C1–C3 ล้าสมัย/ไม่ครบ; C4–C5 เป็นข้อความ UI ใน `RoleHome.jsx` |
| 3 | ตรวจข้ออ้างใน `PatientDataProviders.jsx:9–10` | จริง — context ทั้ง 5 import เฉพาะ `AuthContext` ไม่เรียกกันเอง |
| 4 | `grep` ชื่อเอกสารเดิมทั้งโปรเจกต์ | พบเฉพาะใน `PROJECT.md` (ประวัติ) — ไม่มีไฟล์ที่ใช้งานอ้าง |
| 5 | `git status --porcelain` / `git log -1` / `rev-list --count` | tracked 63, untracked 18, HEAD `d27a4fd`, 3 commits |
| 6 | `find -newermt "2026-12-07 00:00"` | เฉพาะ `PROJECT.md` + `PROJECT.md.pre-next-session.bak` → source code ไม่ถูกแก้จากการลบเอกสาร |
| 7 | ตรวจ README tree | `src/hooks/` มีอยู่แต่ว่างและไม่ถูก track (`git ls-files` = 0); tree ขาด `pages/admin`, `locales`, `components/ui`, `PROJECT.md`, `backend/.env.example` |
| 8 | `node --check` 3 ไฟล์หลังแก้ | ผ่าน **3/3** |
| 9 | `diff -u` 4 ไฟล์เทียบ `*.pre-comment-audit.bak` | เปลี่ยนเฉพาะ comment 1 บรรทัด/ไฟล์ + README 4 จุด — ไม่มี logic เปลี่ยน |
| 10 | สำรองก่อนแก้ + `cmp` | 4 ไฟล์ identical; backup 67 → **71** |
| 11 | `git status` หลังแก้ | tracked **64** (เพิ่ม `README.md`), untracked 18, HEAD เดิม |

**ข้อจำกัด:** รอบ Audit ไม่ได้รันแอป/เชื่อม DB/เปิดเบราว์เซอร์; ไม่ได้แก้ C4–C5 (ข้อความ UI); README ยังไม่มีเอกสาร API/env ครบถ้วน

### 7.17 V17 — 2026-12-10: Phase 5.2 backend (Doctor–Patient Assignment)

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | `node --check` 5 ไฟล์ใหม่ + `server.js` | ผ่านทุกไฟล์ |
| 2 | Require model (compile schema, ไม่ต่อ DB) | field ครบ 10 path; enum `active`/`ended`, default `active`; index 3 ตัว (2 compound + partial unique `one_active_assignment_per_patient`) |
| 3 | Stub/wiring test (`express` + `fetch`, stub model) | **26/26 ผ่าน** — 401 (4), 403 (5), 201, 400 (4), 404 (3), 409 (3), list/filter, middleware 403/404/200, ไม่มี `email` ในผลลัพธ์แพทย์ |
| 4 | E2E บน DB แยก `phd_phase52_test` (สร้างผู้ใช้ทดสอบเอง) | **32/32 ผ่าน** — assign 201, ซ้ำ 409, แพทย์ pending 409, patient ผิด role 400, ObjectId ผิด 400, ไม่พบแพทย์ 404, doctor patients 1 รายการเฉพาะ id/name/assignedAt, แพทย์คนอื่น 0, middleware ผ่าน/403/404, end 200 + 409/404, ประวัติ 2 รายการ (1 active/1 ended), admin list filter + limit, index ครบ |
| 5 | unique partial index ระดับ DB | insert `active` ซ้ำโดยตรง → `E11000` (คาดไว้) |
| 6 | ตรวจว่าไม่มีบัญชี admin ถูกสร้าง | `User.countDocuments({role:"admin"})` = **0** (ทั้งก่อนและหลัง) |
| 7 | Cleanup | users 5 → 0, assignments 2 → 0, `dropDatabase()` ของ DB ทดสอบ |
| 8 | `diff -u server.js.pre-phase5.2.bak backend/server.js` | เพิ่มเฉพาะ: require 4 บรรทัด + mount 2 บรรทัด; CRLF เดิมคงอยู่ |
| 9 | ไฟล์ชั่วคราว | `tmp-phase52-stub.js`, `tmp-phase52-e2e.js` ถูกลบหลังรัน |
| 10 | `git status` / `git log -1` | tracked modified **64**, untracked **23**, HEAD `d27a4fd` — ไม่ commit/push |
| 11 | จำนวนไฟล์สำรอง | **74 ไฟล์ / 984 KB** — ไม่ลบ/ไม่ย้าย |

**ข้อจำกัด:** เส้นทางสำเร็จของ admin เรียก controller ด้วย `req.user` จำลอง (ไม่สร้างบัญชี admin ตามข้อกำหนดข้อ 7–8) — ยังไม่มี HTTP 201/200 จริงด้วย token admin; ไม่ได้ทดสอบ UI (ไม่มีใน 5.2); ไม่ได้รันผ่าน `npm start` (ใช้ express app + router จริงบนพอร์ตสุ่ม); ไม่มี test framework ในโปรเจกต์

### 7.18 V18 — 2026-12-11: Phase 5.3 backend (Assessment / Recommendation / FollowUp)

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | `node --check` models 3 + controllers 3 + `clinicRoutes.js` + `server.js` | ผ่าน **8/8** |
| 2 | Require model (compile schema, ไม่ต่อ DB) | field ครบตาม §2.5; enum `category` 6 ค่า, `status` `active`/`archived`, `pending`/`completed`/`cancelled`; index ครบ 6 ตัว |
| 3 | Stub/wiring test (model stub + `req`/`res` จำลอง) | **30/30 ผ่าน** — validation/limit, filter ผูก `doctor`+`patient`, trim, ไม่รับ `doctor`/`patient`/`assignment`/`status` จาก body, ownership → 404, assessment ref ข้ามคน → 400, `getMy*` default filter + populate `name`, route แพทย์ 12 + ผู้ป่วย 2 |
| 4 | E2E บน DB แยก `phd_phase53_test` (HTTP จริง, สร้างผู้ใช้ทดสอบเอง) | **32/32 ผ่าน** — 401/403 (token, role, pending doctor, ไม่ได้มอบหมาย), 404 (`:patientId` ผิด), 201/200/400/404 ครบ assessments/recommendations/follow-ups, patient เห็นเฉพาะของตน + ชื่อแพทย์เท่านั้น, archive แล้ว default list ซ่อน, ended assignment → 403, `/api/my` ยังใช้ได้ |
| 5 | ตรวจว่าไม่มีบัญชี admin ถูกสร้าง | `User.countDocuments({role:"admin"})` = **0** |
| 6 | Cleanup | users 5 → drop, assignments 2, assessments 0, recommendations 2, followUps 0 → `dropDatabase()` ของ DB ทดสอบ; `tmp-phase53-stub.js`/`tmp-phase53-e2e.js` ถูกลบ |
| 7 | `diff -u server.js.pre-phase5.3.bak backend/server.js` | เพิ่มเฉพาะ require 4 บรรทัด + mount 2 บรรทัด; CRLF เดิมคงอยู่ |
| 8 | คำเตือน Mongoose 9 | พบ `new` option deprecated → เปลี่ยนเป็น `returnDocument: "after"` 3 จุด แล้วรัน stub **30/30** + E2E **32/32** ซ้ำ (ผ่าน) |
| 9 | ไฟล์สำรอง | **75 ไฟล์ / 988 KB** — เพิ่ม `.pre-phase5.3.bak` 1 (3,510 B) |
| 10 | `git status` / `git log -1` | tracked modified **64** (เท่าเดิม), untracked **30** (+7), HEAD `d27a4fd` — ไม่ commit/push |
| 11 | README + ตรวจรูปแบบ | เพิ่มหัวข้อ API Phase 5.3 (14 endpoint) และปรับแถว Doctor — `grep '^## '` ได้ 12 หัวข้อ; `file README.md` = CRLF; ไม่แตะโค้ด |

**ข้อจำกัด:** ไม่มี UI (Phase 5.4) · ไม่ได้รันผ่าน `npm start` (ใช้ express app + router จริงบนพอร์ตสุ่ม) · ไม่ได้ mount/test admin route ในชุด E2E นี้ · ไม่มี test framework ในโปรเจกต์ · ไม่ได้ทดสอบบนเบราว์เซอร์

> **อัปเดต 2026-12-11:** ข้อจำกัด "ไม่มี UI" และ "ไม่ได้ทดสอบบนเบราว์เซอร์" ถูกปิดแล้วใน Phase 5.4 S3–S8 — ดู `V19` (§7.21)

### 7.19 ความขัดแย้งที่พบในเอกสารเดิม และข้อยุติ

| # | ความขัดแย้ง | หลักฐานที่ใช้ตัดสิน | ข้อยุติ / ความไม่แน่ใจ |
|---|---|---|---|
| 1 | `PROJECT_CONTEXT.md` §5 ระบุ `403` = "(ยังไม่มีใช้ — สงวนไว้สำหรับ RBAC)" แต่ RBAC ใช้แล้ว | `backend/routes/*.js` มี `patientOnly = requireRole("user")` และ V4/V8 ได้ 403 จริง | เอกสารเดิมล้าสมัย → บันทึกว่าใช้จริงแล้ว (§2.6) — ไม่มีข้อสงสัย |
| 2 | จำนวนไฟล์ modified: เอกสารเดิม `PROJECT_CONTEXT.md` หัวข้อ 9 = 62/14, `PROJECT_PROGRESS.md` หัวข้อ 8 = 62/19, V11 = 63/20 | `git status` 2026-12-07 | ตัวเลข 62/19 เป็น snapshot ก่อน ErrorBoundary; ปัจจุบัน **63/20** (+`PROJECT.md` = 21) — snapshot เก่าคงไว้ใน §7 (V5–V11) |
| 3 | จำนวนไฟล์สำรอง: เอกสารระบุ 27/28/31 แบบไม่ตายตัว | `find` 2026-12-07 | ณ 2026-12-07 = **66**; ปัจจุบัน **75** — ตัวเลขเดิมเป็น snapshot ตามเวลา (§3.3, V13/V18) |
| 4 | PID backend: `PROJECT_PROGRESS.md` หัวข้อ 11 (2026-11-26) = 6056, V10 = 45788 | netstat ในแต่ละรอบ | เป็น snapshot คนละเวลา — ไม่ใช่ข้อมูลขัดแย้ง; ไม่ได้ตรวจสถานะโปรเซสใหม่ในรอบนี้ |
| 5 | ErrorBoundary: "ทดสอบผ่าน 7/7" แต่ assertion ของ `<details>` สรุปไม่ได้ | V11 แถว 5 | คงสถานะ ✅ สำหรับการกันหน้าจอขาว และระบุชัดว่า **ยังไม่ยืนยัน** การแสดง `error.message` (§4.2.10) |

**ความไม่แน่ใจที่ยังเหลือ:** (ก) สาเหตุ 500 เดิมก่อน whitelist เป็นการอนุมาน (ไม่มี log เก็บไว้) (ข) UI ตามบทบาทยังไม่ถูกคลิกทดสอบ (ค) ตัวเลขโปรเซส/PID ทั้งหมดเป็น snapshot อดีต ไม่ได้รับรองว่ายังรันอยู่ตอนนี้

### 7.20 ข้อจำกัดรวม — สิ่งที่ยังไม่เคยทดสอบ
- ยังไม่มี E2E ของ **API สุขภาพทั้ง 20 endpoint** (มีเฉพาะ `/api/health` ใน V8)
- การทดสอบ UI ตามบทบาททำด้วย **headless Chrome ครั้งแรกเมื่อ 2026-12-11** (V19) — ไม่ใช่การคลิกด้วยมือ และใช้บัญชีทดสอบใน DB แยกเท่านั้น
- ไม่มี test อัตโนมัติในโปรเจกต์ (Phase 6 ยังไม่เริ่ม)
- ไม่ได้ทดสอบ error จาก event handler/async/API จริงของ ErrorBoundary
- ไม่ได้ยืนยัน `helmet` header และ error handler แบบ end-to-end ในสภาพเซิร์ฟเวอร์จริง
- ไม่ได้ทดสอบ login ด้วยบัญชีจริง (ไม่มี credential และห้ามเดา)
- UI ของฟีเจอร์แพทย์/แอดมินมีแล้ว (5.4 S3–S8) — edit/delete ของ assessment/recommendation/follow-up ถูกทดสอบผ่าน UI แล้วใน S13 (`V21`) · ยังไม่ได้ทดสอบ drag/drop, การพิมพ์ภาษาไทยด้วย IME และ browser อื่นนอก Chrome
- เส้นทางสำเร็จของ admin API (`/api/admin/assignments`) ยังไม่ถูกทดสอบผ่าน HTTP ด้วย token admin จริง (V17)

### 7.21 V19 — 2026-12-11: Phase 5.4 S3–S8 (Seed Admin / Admin Users API / Doctor & Admin UI / Routing)

เงื่อนไขที่ผู้ใช้อนุมัติ: แนวทาง A (DB แยก `phd_phase54_test`) · B1 = เพิ่ม `GET /api/admin/users?role=` · เกณฑ์ lint = เทียบ baseline (ไฟล์ใหม่ 0 error, ไฟล์เดิมไม่เพิ่ม error)

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | S2 baseline (ก่อนเริ่มแก้) | `npm run build` ผ่าน · `npm run lint` = **166 errors / 52 ไฟล์** (145 `no-undef` เกิดจาก backend ถูก lint ด้วย browser globals — ปัญหา config เดิม, `src/` = 20 errors) · `node --check` backend 38/38 |
| 2 | S4 Admin Users API (HTTP จริง, DB `phd_phase54_test`) | **18/18** — 401 (no token / forged token), 403 (doctor / patient), 400 (missing role / role=admin / invalid role), 200 ที่ `role=user` และ `role=doctor` (กรองถูก, count ตรง), ฟิลด์ที่คืน = `_id,name,email,role` เท่านั้น, ไม่มี `password`/ข้อมูลสุขภาพใน body, limit=1/0/9999, ลบข้อมูลทดสอบ + `dropDatabase` |
| 3 | S5/S6/S7 lint + build | `eslint src/pages/doctor src/services/doctorService.js` = 0 error · `eslint src/pages/admin src/services/adminService.js` = 0 error · `eslint` 3 ไฟล์ routing = 0 error · `npm run build` ผ่าน (หน้าใหม่ถูก bundle: PatientDetail 36.6 kB, Assignments 9.3 kB) |
| 4 | ตรวจ import + endpoint mapping | สคริปต์ตรวจ import → `ALL_IMPORTS_RESOLVE` · endpoint ฝั่ง frontend ตรงกับ `clinicRoutes.js`/`assignmentRoutes.js`/`adminUserRoutes.js` ทุกเส้น |
| 5 | ตรวจเมนู ↔ route | 19 routes / 16 เมนู → `ALL_MENU_PATHS_HAVE_ROUTES` |
| 6 | S8 ยืนยัน DB ก่อนสร้างข้อมูล | `.env` เปลี่ยนเฉพาะชื่อ DB เป็น `phd_phase54_test` (ไม่พิมพ์ credential) · backend ที่รันอยู่ (ผ่าน nodemon) รีโหลด env → login บัญชีทดสอบผ่าน HTTP 200 = ยืนยันว่าเป็น DB ทดสอบ · `GET /api/admin/users?role=doctor` คืน `S8 Doctor` |
| 7 | S8 API ทั้ง 3 roles | **27/27** — login 3 roles 200, รหัสผิด 401, doctor เห็นผู้ป่วย 1 คน (ไม่มี email/ข้อมูลสุขภาพใน record), CRUD assessment/recommendation/follow-up ผ่าน, doctor ถูกกันจาก `/admin/*` และ `/api/my/*` (403), admin ถูกกันจาก `/doctor/patients` (403), patient เห็น recommendation ของตน + ถูกกันจาก `/doctor` และ `/admin` (403) |
| 8 | S8 UI (headless Chrome ผ่าน CDP, ไม่ติดตั้ง dependency เพิ่ม) | **33/33** — patient: login → `/`, เมนูเฉพาะ patient, `/doctor` + `/admin` = หน้า 403 · doctor: `/` → redirect `/doctor`, dashboard แสดงจำนวน 1 + S8 Patient, เมนูเฉพาะ doctor, list/detail ครบ 3 แท็บ (assessment/recommendation/follow-up ที่สร้างจาก API แสดงจริง), `/admin/*` = 403 · admin: `/` → redirect `/admin`, dashboard 6 ตัวเลข, เมนูเฉพาะ admin, assignments resolve ชื่อแพทย์/ผู้ป่วย, มอบหมายจากฟอร์มสำเร็จ, สิ้นสุดผ่าน ConfirmModal สำเร็จ (ตรวจซ้ำด้วย API: active 1 / ended 1), ตัวกรอง "รออนุมัติ" ซ่อนแพทย์ที่อนุมัติแล้ว, แท็บ "ทั้งหมด" แสดง, `/doctor` = 403 |
| 9 | ตรวจภาพหน้าจอ | 9 ภาพ (dashboard แพทย์, patient detail, admin dashboard, assignments, confirm modal, applications, หน้า 403) — แสดงผลถูกต้องตามข้อมูลจริง |
| 10 | คืนค่า `.env` | `cmp .env .env.pre-phase5.4.bak` = **identical** (292 B) · database กลับเป็น `personal_health_dashboard` · restart backend แล้ว login บัญชีทดสอบ = **401** ทั้ง doctor และ admin = ยืนยันว่าไม่ต่อ DB ทดสอบแล้ว |
| 11 | Cleanup | ลบ `backend/s8-env-switch.js`, `backend/s8-seed.js`, `backend/s8-api-check.js`, `s8-ui-check.cjs`, `.s8-screens/`, `backend/.env.pre-phase5.4.bak` (มี credential จริง) — ไม่เหลือไฟล์ทดสอบ |
| 12 | ข้อผิดพลาดของสคริปต์ทดสอบที่พบและแก้ | (ก) อ่าน `localStorage` บน `about:blank` → เปลี่ยนเป็น `Page.navigate` ก่อน (ข) อ่าน DOM ก่อน fetch เสร็จ → เพิ่ม wait (ค) assertion ตรงกับข้อความใน `<select>` → เปลี่ยนไปตรวจ `<li>` (ง) คาดว่าแพทย์ที่อนุมัติแล้วต้องเห็นในตัวกรอง "รออนุมัติ" → แก้เป็นกด "ทั้งหมด" (ทั้ง 4 จุดเป็นบั๊กของตัวทดสอบ ไม่ใช่ของแอป — ยืนยันด้วย API) |

**ข้อจำกัด:** UI test ใช้ headless Chrome + DOM assertions (ไม่ใช่การคลิกด้วยมือ/ไม่มีการทดสอบ responsive หรือ drag/drop) · ทดสอบ create/list/end assignment ผ่าน UI แต่ **ไม่ได้** ทดสอบ edit/delete ของ assessment/recommendation/follow-up ผ่าน UI (ทดสอบเฉพาะ level API) · บัญชีทดสอบอยู่ใน DB `phd_phase54_test` ซึ่งยังคงอยู่ (ไม่ drop) เพื่อให้ตรวจซ้ำได้ · ยังไม่ commit/push

### 7.22 V20 — 2026-12-11: Phase 5.4 S9–S11 (security review / README / รอบสุดท้าย)

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | ค้นหาโค้ดอันตราย (`dangerouslySetInnerHTML`, `innerHTML`, `eval`) | ไม่พบใน `src/` และ `backend/` |
| 2 | Hardcoded credential/password ในโค้ดใหม่ | ไม่พบ (grep `password = "..."`, `secret = "..."` = 0) |
| 3 | ข้อมูลสุขภาพในหน้าแอดมิน | grep `phq|st-5|mentalHealth|healthRecord|medicalHistory|medication|diagnosis` ใน `src/pages/admin` = **0** |
| 4 | การเรียก API จาก component | ไม่มี `axios`/`fetch(` ใน `src/pages/{doctor,admin}` — ใช้ service ทั้งหมด |
| 5 | Input ที่ผู้ใช้ควบคุม → query | `adminUserController` ใช้ `req.query.role` เป็น filter จาก allowlist (`user`,`doctor`) เท่านั้น + `parseLimit` กันค่าเกิน; ไม่มีการต่อ string เข้า query |
| 6 | Middleware ของ endpoint ใหม่ | `adminUserRoutes` = `protect` + `requireRole("admin")`; `clinicRoutes` = `protect` + `requireApprovedDoctor` + `requireAssignedPatient` ทุกเส้นแพทย์ |
| 7 | Guard ของ seed script | ตรวจชื่อ DB จาก `MONGO_URI` ก่อน connect และตรวจ `connection.name` ซ้ำหลัง connect — ไม่ใช่ `phd_seed_admin_test` = หยุด |
| 8 | console/log ที่อาจหลุดข้อมูลอ่อนไหว | ไฟล์ใหม่ไม่มี `console.*` ใน `src/pages/{doctor,admin}`; seed log แค่ email/name/role/host |
| 9 | README หลังแก้ | 16 H2 (`grep '^## '`), `file README.md` = **CRLF**, diff = **+171/-2** (ไม่ rewrite ทั้งไฟล์) |
| 10 | `npm run build` | **ผ่าน** — `✓ built in 597ms`, exit 0 |
| 11 | `eslint src` | **20 errors = baseline เดิม** (Navbar 1, context 14, pages เดิม 4, utils 1) — ไม่มี error ใหม่ |
| 12 | `eslint` ไฟล์ Phase 5.4 (doctor/admin/service/routing/sidebar/rolehome) | **0 error**, exit 0 |
| 13 | `node --check` ไฟล์ backend ใหม่/ที่แก้ | 4/4 ผ่าน (`seedAdmin.js`, `adminUserController.js`, `adminUserRoutes.js`, `server.js`) |
| 14 | `git status` / `git log -1` | branch `portfolio`, HEAD `d27a4fd`, tracked modified **64**, untracked **35**, ไม่มีไฟล์ทดสอบชั่วคราวค้าง — **ไม่ commit/push** |
| 15 | S12 Git diff review (ทั้งชุด) | diff รวม **64 ไฟล์ +3,746/−2,506** · untracked **35** · ไม่พบ secret ในบรรทัดที่เพิ่ม · ไม่มี `console.log`/`TODO` เพิ่ม · `*.bak` 78 ไฟล์ + `dist/` ถูก ignore · ไฟล์ที่ควรจัดการก่อน commit: `Videos.lnk`, `PROJECT.md`, `backend/.env.example` |

**ข้อจำกัด:** (ก) 401 ระหว่างใช้งานหน้าแพทย์/แอดมินจะแสดงเป็นข้อความ error ไม่ redirect ไป login (พฤติกรรมเดิม ไม่แก้) (ข) `eslint` ทั้ง repo ยังมี 166 errors เดิม (145 มาจาก backend ถูก lint ด้วย browser globals) — ไม่แก้เพราะนอกขอบเขต (ค) ไม่ได้ทดสอบ README ด้วยการรันตามจริงทุกขั้น (ตรวจเฉพาะความถูกต้องของคำสั่ง/ค่า env ที่มีในโค้ด) (ง) UI ยังไม่ได้ทดสอบด้วยบัญชีจริงของผู้ใช้

### 7.23 V21 — 2026-12-11: S13 UI ครบวงจร (Edit/Delete + Responsive)

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | เตรียมสภาพแวดล้อม | สำรอง `backend/.env` (292 B) → เปลี่ยนเฉพาะชื่อ DB เป็น `phd_phase54_test` (ไม่พิมพ์ credential) → restart backend → login บัญชีทดสอบ HTTP **200** |
| 2 | Assessment ผ่าน UI | สร้าง (ฟอร์ม + submit) → ข้อความสำเร็จ + รายการแสดง; แก้ `diagnosis` → "แก้ไขการประเมินเรียบร้อยแล้ว"; ลบ + `ConfirmModal` → "ลบการประเมินเรียบร้อยแล้ว" และรายการหายจาก `<li>` |
| 3 | Recommendation ผ่าน UI | สร้าง (title/detail/category) → แสดงในตัวกรอง `active`; แก้ title; เก็บเข้าคลัง → หายจาก active; เปลี่ยนตัวกรอง "เก็บเข้าคลัง" → แสดง; ลบ + modal → สำเร็จ |
| 4 | Follow-up ผ่าน UI | สร้าง (date + note) → แสดง; แก้ note; ทำเสร็จแล้ว → ข้อความสถานะ "เสร็จแล้ว"; เปิดใหม่ → "รอดำเนินการ"; ยกเลิกนัด → "ยกเลิก"; ดูในตัวกรองที่ตรงกัน; ลบ + modal → สำเร็จ |
| 5 | Responsive mobile (375×812) | sidebar ซ่อนเริ่มต้น (วัด `getBoundingClientRect().right <= 1`) → กดปุ่ม hamburger → เปิด (ซ้าย ≥ 0) → ปิดด้วยปุ่ม X; `/doctor`, `/doctor/patients`, `/doctor/patients/:id`, `/admin`, `/admin/assignments`, `/` (patient), หน้า 403 = **ไม่มี horizontal overflow** (`scrollWidth - innerWidth <= 2`) |
| 6 | Responsive tablet (768×1024) | sidebar แสดงถาวร (rect ซ้าย ≥ 0) และไม่ล้นจอ |
| 7 | ฟอร์มบนมือถือ | `<select>` ในหน้า Assignments กว้าง > 250px (ใช้งานได้จริง) |
| 8 | ภาพหน้าจอ | 9 ภาพ; ตรวจด้วยตา 4 ภาพ (sidebar มือถือเปิด, patient detail มือถือ, tablet dashboard, admin assignments มือถือ) — layout ถูกต้อง |
| 9 | ผลรวม | **40/40 ผ่าน** (CRUD 26 + responsive 14) |
| 10 | คืนค่า `.env` | `cmp` กับสำรอง = **identical** (292 B) → restart backend → login บัญชีทดสอบ = **401** = กลับไปใช้ DB จริงแล้ว |
| 11 | Cleanup / Git | ลบ `s13-ui-check.cjs`, `.s13-screens/`, `backend/.env.pre-s13.bak`; modified **64** / untracked **35** เท่าเดิม — ไม่ commit/push |

**ข้อจำกัด:** ทดสอบด้วย headless Chrome ผ่าน CDP (ไม่ใช่การคลิกด้วยมือจริง) · ไม่ได้ทดสอบ IME พิมพ์ภาษาไทย, drag/drop, และ browser อื่นนอกจาก Chrome · การทดสอบ responsive ใช้ viewport emulation (ไม่ใช่อุปกรณ์จริง) · DB `phd_phase54_test` ยังคงมีบัญชีทดสอบไว้ให้ตรวจซ้ำ

### 7.27 V25 — 2026-12-12: Login & Register Redesign (Split Screen)

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | STEP 1 Audit | `Login.jsx`/`Register.jsx` เดิมเป็นฟอร์มเดี่ยว · `AuthContext.login()` คืน boolean (ข้อความ backend ถูกกลืน) · register ใช้ `axios.post` ตรง + ไม่ใช้ token · backend บังคับ `role:"user"` · i18n ไม่มีคีย์ auth · ไม่มี remember me / forgot password API · baseline `eslint src` = 20, git 106 รายการ, HEAD `d27a4fd` |
| 2 | สำรอง | 4 ไฟล์ `.pre-authui.bak` — `cmp` identical ทุกคู่ |
| 3 | Layout 1440 (light) | แบรนด์ซ้าย **720 px** (ภาพประกอบ SVG + จุดเด่น 3 ข้อ), ฟอร์ม **374 px**, headline/subtitle ภาษาไทยถูก, `overflowX = 0` |
| 4 | ธีม | คลิกปุ่มธีม → `html.dark` = true, พื้นหลังหน้า `rgb(9,9,11)`, การ์ด `rgb(24,24,27)`, `localStorage.darkMode = "true"` |
| 5 | ภาษา | คลิก EN → heading "Welcome back", label Email/Password, ปุ่ม "Sign in", ลิงก์ "Create an account", `html.lang = "en"`, `localStorage.language = "en"` |
| 6 | Show / Hide password | `type` password → **text** (aria-pressed `true`, label "ซ่อนรหัสผ่าน") → กลับเป็น password |
| 7 | Responsive | 768 และ 375: แบรนด์ซ้ายซ่อน, แบรนด์ย่อบนสุด, ฟอร์ม 374/293 px, input/ปุ่มสูง **44 px**, `overflowX = 0` |
| 8 | Register 1440 | 4 ช่อง (`name`, `email`, `password`, `confirmPassword`), label ครบภาษาไทย, hint "ใช้อย่างน้อย 6 ตัวอักษร", ปุ่มตาครบ 2 ช่อง |
| 9 | Validation ฝั่งหน้า | รหัสผ่านไม่ตรงกัน → "รหัสผ่านทั้งสองช่องไม่ตรงกัน" (ไม่ส่งคำขอ) · ฟิลด์ว่าง → ข้อความเดิม |
| 10 | สถานะ error (บล็อกเครือข่ายด้วย CDP) | Login: กล่องแดง "อีเมลหรือรหัสผ่านไม่ถูกต้อง", ปุ่มกลับมาใช้งาน · Register: "สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่", ปุ่มกลับมาใช้งาน · ยังอยู่หน้าเดิม |
| 11 | Console | **0 console error / 0 exception** ทุกการทดสอบ UI |
| 12 | Build / Lint | `npm run build` ผ่าน (676 ms) · `npx eslint src` = **20** (= baseline) · ไฟล์ที่แก้/ใหม่ = 0 error · ข้อความไทยใน `th.js` ตามด้วยจุลภาค (กัน `prettier`/`eslint` ฟ้อง) |
| 13 | Git | `git status` = **107** รายการ (baseline 106 + `src/components/auth/`) · `backend/` ไม่ถูกแก้เนื้อหา (mtime เปลี่ยนเพราะ `touch` เพื่อสั่ง nodemon รีสตาร์ทเท่านั้น) · `package.json`/`package-lock.json` ไม่เปลี่ยน |
| 14 | ลบไฟล์ชั่วคราว | `.auth-*.cjs`, `.auth-*.png`, `.auth-*-report.json`, `.backend-auth.log` และ Chrome profile ใน temp ถูกลบแล้ว |

**ทดสอบ API จริงได้ผล (รันซ้ำหลังเจ้าของ whitelist IP ใน Atlas):**

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 15 | Login ผิดรหัสผ่าน | กล่องแดง "อีเมลหรือรหัสผ่านไม่ถูกต้อง", อยู่ที่ `/login`, `localStorage.token = null` |
| 16 | Login ด้วยบัญชีจริง (`s8.patient`) | ผ่าน → ไป `/` (RoleHome), `user.role = "user"`, มี token |
| 17 | Register อีเมลซ้ำ | แสดงข้อความจาก backend "Email already registered", อยู่ที่ `/register` |
| 18 | Register บัญชีใหม่ | ข้อความ "สมัครสมาชิกสำเร็จ...", ปุ่มถูกล็อกกันกดซ้ำ, ไป `/login` เอง แล้วขึ้นแบนเนอร์ "บัญชีของคุณพร้อมแล้ว" |
| 19 | Role ของบัญชีใหม่ | login ด้วยบัญชีใหม่ → `/`, `user.role = "user"` (backend บังคับเอง ไม่ได้มาจากหน้าจอ) |
| 20 | Console | มี `console.error: Login failed: Object` 1 ครั้ง จาก `AuthContext` เดิม (บรรทัด `console.error` ใน `login()`) — ไม่ใช่ error ใหม่ |

**ข้อมูลที่เกิดจากการทดสอบ:** บัญชี patient ใหม่ 1 บัญชีใน DB `phd_phase54_test` (`auth.ui.<timestamp>@test.local`) จากการทดสอบสมัครสมาชิก — ไม่ลบ (ไม่มีคำสั่ง) และไม่อยู่ใน DB หลัก

### 7.26 V24 — 2026-12-12: Doctor Sidebar แบบ Nolito STEP 1–5

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | STEP 1 Audit (ไม่แก้ไฟล์) | `Sidebar.jsx` ไฟล์เดียวใช้ 3 role · `DashboardLayout` คุม drawer (`fixed md:static z-40 -translate-x-full md:translate-x-0`) · route แพทย์อยู่ใน shared route · baseline: `eslint src` = **20**, modified **64**, untracked **42**, HEAD `d27a4fd` (branch `portfolio`) |
| 2 | STEP 2 Backup | 4 ไฟล์ `.pre-nolito.bak` — MD5/`cmp` identical ครบทุกคู่, ไม่ทับ backup เดิม |
| 3 | STEP 3–5 (ไฟล์) | ใหม่ 2 (`DoctorSidebar.jsx`, `doctorNav.js`), แก้ 3 (`Sidebar.jsx`, `designTokens.js`, `components/doctor/index.js`) — patient/admin JSX ไม่ถูกแก้ |
| 4 | เมทริกซ์ path × ความกว้าง × ธีม | `/doctor`, `/doctor/patients`, `/doctor/patients/:id`, `/doctor/profile`, `/settings` × 375/768/1440 × light/dark = **30/30** — rail 4 ไอคอนทุกเคส, panel 256 px, `html.dark` ตรงธีม, **ไม่มี** horizontal overflow |
| 5 | Active state | ครบ 5 path: Doctor Dashboard / My Patients / My Patients (`:id`) / Doctor Profile / Settings — active ทั้ง rail และ panel (`aria-current="page"` 2 จุดตามที่ออกแบบ) |
| 6 | ยุบ / ขยาย / จำสถานะ | panel 256 → **0 px** (opacity 1 → 0) + `doctorSidebarCollapsed="true"` → reload ยังยุบ → ขยายกลับ 256 px + `"false"` |
| 7 | Tooltip | ยุบ: hover rail → opacity **1** ("Doctor Dashboard"), เลื่อนออก → 0 · ขยาย: ไม่มีโหนด tooltip (แก้ระหว่าง STEP 4) · lint ไฟล์ = 0 |
| 8 | ค้นหาเมนู | "pat" → 1 ลิงก์ (My Patients) · "zzzz" → "ไม่พบเมนูที่ค้นหา" 0 ลิงก์ · rail คง 4 ไอคอน |
| 9 | Mobile drawer (375) | ปิด = left −257 · เปิด = left 0 · `elementFromPoint` ที่ (345,364) คืน backdrop · คลิกนอกแผง (mouse event ผ่าน CDP) → ปิด · ปุ่ม X → ปิด |
| 10 | Patient / Admin | patient 256 px 11 ลิงก์ active "Dashboard" · admin 256 px 4 ลิงก์ active "Admin Dashboard" · ไม่มี rail/search ของแพทย์ · ไม่มี overflow |
| 11 | Console / Overflow | **0 console error / 0 exception** ตลอดการทดสอบ · `scrollWidth <= innerWidth` ทุกเคส |
| 12 | STEP 5 Build / Lint | `npm run build` ผ่าน (**1.16 s**) · `eslint src` = **20** (= baseline) · ไฟล์ที่แก้/ใหม่ = 0 error |
| 13 | ไม่แตะนอกขอบเขต | `Navbar.jsx`/`DashboardLayout.jsx` mtime 2026-08-02 · backend ล่าสุด 2026-12-11 19:36 · `package.json`/`package-lock.json` 2026-08-15 · `backend/.env` MD5 `7459e1d0cf58a7eb57a00e8014257b08` ยังชี้ `phd_phase54_test` · `.env.pre-view.bak` MD5 `57e5ca5c726c…` ไม่เปลี่ยน · git status = **106** รายการ (เท่า baseline) |
| 14 | ไฟล์ทดสอบชั่วคราว | `.d7-*.cjs`/`.d7-*.png`/`.d7-report.json` และ temp Chrome profile ถูกลบแล้ว |

**ข้อจำกัด:** ทดสอบด้วย headless Chrome 158 + CDP viewport emulation (ไม่ใช่อุปกรณ์จริงหรือการคลิกด้วยมือ) · ที่ 768 px เนื้อหาหลักเหลือ ~447 px (ไม่ overflow แต่แน่น) · backdrop เริ่มใต้ Navbar (y = 64 px) เพราะอยู่ในตัวห่อ `top-16` ของ `DashboardLayout` · ไม่ได้ทดสอบ Safari/Firefox, screen reader, keyboard-only navigation · KPI 3 ใบยังนับจากผู้ป่วย 20 รายแรก (ไม่มี aggregate endpoint)

### 7.25 V23 — 2026-12-12: Doctor Structural Redesign STEP 1–5

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | Baseline ก่อนเริ่ม | HEAD `d27a4fd` · modified **64** · untracked **41** · `eslint src` = **20** · backup 7 ไฟล์ `.pre-redesign.bak` (`cmp` identical) |
| 2 | ย้อนกลับตามคำสั่งเจ้าของ | คืน 3 ไฟล์จาก backup (MD5 ตรงทุกไบต์) + ลบไฟล์ใหม่ 8 ไฟล์ · ไฟล์ untracked ของ D1–D4 ไม่ถูกแตะ · ไม่ใช้ `git clean`/`reset --hard` |
| 3 | สภาพแวดล้อมทดสอบ | backend `:5000` ต่อ `phd_phase54_test` · login `s8.doctor`/`s8.patient`/`s8.admin` = 200 · ใช้ dev server พอร์ต 5173 (พอร์ตถูกใช้อยู่ จึงใช้ server เดิม ไม่ใช่ `vite preview`) · Chrome 158 headless + CDP, profile นอกโปรเจกต์ |
| 4 | เมทริกซ์หน้า × ความกว้าง × ธีม | `/doctor`, `/doctor/patients`, `/doctor/patients/:id`, `/doctor/profile` × 375/768/1440 × light/dark = **24/24** — ข้อความที่ต้องมีครบ, `html.dark` ตรงธีม, **ไม่มี** horizontal overflow (`scrollWidth - innerWidth <= 1`) |
| 5 | Console / Network | **0 console error · 0 exception · 0 request ที่ status ≥ 400** ตลอดการทดสอบ |
| 6 | ตาราง → การ์ด | `/doctor/patients` แสดง `<table>` ที่ ≥768 และซ่อนที่ 375 (เห็นเป็นการ์ด `PatientCard`) — ตรวจจากภาพหน้าจอ |
| 7 | Tabs (คลิกจริง) | 4 แท็บ (`ภาพรวม`/`การประเมิน`/`คำแนะนำ`/`การติดตามผล`) — คลิกได้ครบ, panel เปลี่ยนเนื้อหาจริง, แท็บเริ่มต้น = `ภาพรวม` |
| 8 | ข้อมูล KPI | `ผู้ป่วย 1 · การประเมิน 2 · ติดตามค้าง 1 · คำแนะนำ active 2` ตรงกับข้อมูลใน DB ทดสอบ (ไม่มีตัวเลขสมมติ) |
| 9 | Topbar | ช่องค้นหาอยู่ในแถบบนแพทย์, ปุ่ม theme เปลี่ยนธีมได้, ชื่อแพทย์มาจาก `/api/auth/me` ผ่าน AuthContext |
| 10 | Role | doctor เข้าได้ทั้ง 4 หน้า · patient และ admin เข้า `/doctor` = **403** (Sidebar/หน้า Patient/Admin ไม่ถูกแก้) |
| 11 | ESLint / Build | ไฟล์ที่แก้/ใหม่ = **0 error** · `eslint src` = **20** (= baseline) · `npm run build` ผ่าน (657 ms) |
| 12 | ไม่แตะนอกขอบเขต | `find backend -newer <backup>` = **0 ไฟล์** · `package.json`/`package-lock.json` ไม่ถูกแก้ · git status ต่างจาก baseline เฉพาะไฟล์ทดสอบชั่วคราว + `src/hooks/` |

**ข้อจำกัด:** ทดสอบด้วย headless Chrome + CDP/viewport emulation (ไม่ใช่อุปกรณ์จริงหรือการคลิกด้วยมือ) · ไม่ได้ทดสอบ Safari/Firefox, IME ภาษาไทย, screen reader · ยังไม่ได้ทดสอบด้วยบัญชีแพทย์จริง · KPI 3 ใบเป็นการนับจากผู้ป่วย **20 รายแรก** เพราะไม่มี aggregate endpoint (มีข้อความกำกับในหน้า) · ไม่ได้รัน E2E อัตโนมัติ (Phase 6 ยังไม่เริ่ม)

### 7.24 V22 — 2026-12-11: Doctor UI/UX Redesign D1–D4 (responsive 3 ขนาด + dark mode + 3 roles)

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | สภาพแวดล้อม | backend `:5000` ต่อ DB แยก `phd_phase54_test` (`.env` ยังชี้ DB ทดสอบตามที่ค้างไว้) · login บัญชี `s8.doctor`/`s8.patient`/`s8.admin` = **200** · ทดสอบกับ **production build** (`vite preview` พอร์ต 5173 เพราะ CORS allowlist อนุญาตเฉพาะ 5173) · Chrome headless + CDP (profile อยู่นอกโปรเจกต์) |
| 2 | เมทริกซ์หน้า × ความกว้าง × ธีม | `/doctor`, `/doctor/patients`, `/doctor/patients/:id`, `/doctor/profile` × 375/768/1440 × light/dark = **24/24** — ทุกหน้าแสดง h1 ที่ถูกต้อง, `html.dark` ตรงกับธีมที่ตั้ง, **ไม่มี** horizontal overflow (`scrollWidth - innerWidth <= 1`) |
| 3 | Console | **0 console error / 0 exception** ทั้ง 24 render |
| 4 | Dark mode | การ์ด `#18181b`, พื้นหลัง `#09090b`, Navbar `rgb(24,24,27)`, ข้อความหัวเรื่อง `rgb(255,255,255)` · Input มือมืดพื้นเข้ม/ตัวอักษรขาว · tabs/filter pills และสถานะ success/error/amber อ่านได้ · ตรวจ contrast แบบคำนวณ (WCAG AA ตามขนาดตัวอักษร) = **0 จุดต่ำกว่าเกณฑ์** |
| 5 | Responsive | 375: sidebar เป็น drawer, การ์ดเรียงคอลัมน์เดียว, ไม่มี element ล้นขอบ · 768: sidebar แสดงถาวร, การ์ด 2 คอลัมน์ · 1440: การ์ดสรุป 3 คอลัมน์พอดี (แก้จาก 4 คอลัมน์ที่เว้นช่องว่าง) |
| 6 | Tabs (interaction จริง) | คลิก "คำแนะนำ" และ "การติดตามผล" → `aria-selected` ย้ายถูกแท็บ, panel แสดงเนื้อหาจริง (คำแนะนำ S13 / นัดติดตาม 18 ธ.ค. 2569) · ไม่มี console error |
| 7 | Role: doctor | `/doctor` = แดชบอร์ดแพทย์ + เมนู Doctor Dashboard/My Patients/Doctor Profile · `/doctor/profile` แสดงชื่อ อีเมล `s8.doctor@test.local`, `Doctor (doctor)`, `approved` · ไม่มีเมนูฝั่งผู้ป่วย |
| 8 | Role: patient | `/doctor` และ `/doctor/profile` = **403 — Forbidden** · Sidebar แสดงเมนูผู้ป่วย ไม่มีเมนูแพทย์ |
| 9 | Role: admin | `/doctor` และ `/doctor/profile` = **403 — Forbidden** · ไม่มีเมนูแพทย์ · เข้าหน้า admin ของตนได้ตามเดิม |
| 10 | API / RBAC | `backend/` ไม่มีไฟล์ถูกแก้หลังเริ่ม D4 (`find -newermt` = **0 ไฟล์**) · ไม่มี route/endpoint ใหม่ฝั่ง backend · หน้าโปรไฟล์เรียก `GET /api/auth/me` เดิม |
| 11 | ESLint / Build | lint ไฟล์ที่แก้/ใหม่ = **0 error** · `eslint src` = **20 errors** = baseline เดิม · `npm run build` ผ่าน (1.96 s) |
| 12 | Cleanup / Git | ลบ `s14-ui-check.cjs`, `s14-debug.cjs`, `.d4-report.json`, `.d4-shots/`, `.chrome-d4/` · ไม่ commit/push · ไม่มี package ใหม่ |

**ข้อจำกัด:** ทดสอบด้วย headless Chrome ผ่าน CDP + viewport emulation (ไม่ใช่อุปกรณ์จริง/การคลิกด้วยมือ) · ยังไม่ทดสอบ Safari/Firefox, IME ภาษาไทย, การพิมพ์ฟอร์มใหม่ทั้งหมด และ screen reader · การตรวจ contrast เป็น heuristic จาก computed color (ไม่ใช่ axe/Lighthouse) · รูปภาพหน้าจอใช้เป็นหลักฐานระหว่างตรวจแล้วลบออก ไม่ได้ commit · `.env` ยังชี้ DB ทดสอบ `phd_phase54_test` รอคำสั่งคืนค่า

### 7.28 V26 — 2026-12-12: D1 Doctor Health API (backend + frontend + RBAC/IDOR)

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | สภาพแวดล้อม | backend `:5000` (nodemon) → DB `phd_phase54_test` · frontend `:5173` (vite dev) · ทดสอบบัญชีจริง `s8.doctor@test.local` (แพทย์) และ `s8.patient@test.local` (ผู้ป่วย id `6b1bdd6a2214c4df89e7aeb8`) |
| 2 | ข้อมูลตั้งต้น | DB ทดสอบมีข้อมูลสุขภาพ **0 รายการ** → สร้างผ่าน API ของผู้ป่วยเอง (`POST /api/health` 3 รายการ, `POST /api/mental-health` 2 รายการ, ตอบ 201 ทุกรายการ, id `6b1d3d5a…fbeb`–`f·bef`) · **ไม่ได้ลบข้อมูล** |
| 3 | API: 200 | `GET /api/doctor/patients/:id/health-records` = 200 `count: 3` · `/mental-health` = 200 `count: 2` · ฟิลด์ที่ส่งกลับตรงตามที่ `select` ไว้ (ไม่มี `user`/`__v`) |
| 4 | API: 401 | ไม่มี token → 401 `Not authorized, no token` |
| 5 | API: 403 (RBAC) | token ผู้ป่วยเรียกเส้นทางแพทย์ → 403 `Forbidden: approved doctor account required` |
| 6 | API: 403 (IDOR) | แพทย์เรียกผู้ใช้ที่ไม่ได้รับมอบหมาย (`6b1bdd6a…eb9` และผู้ใช้ role `user` รายอื่น) → 403 `Forbidden: patient not assigned to this doctor` |
| 7 | API: 404 | `patientId` ผิดรูป (`not-an-id`) → 404 `Patient not found` |
| 8 | Active assignment ทุกครั้ง | เปลี่ยน assignment เป็น `ended` → 403 · คืนเป็น `active` → 200 `count: 3` (ตรวจซ้ำทีละคำขอ ไม่ได้ cache) |
| 9 | ข้อมูลตรงกัน | จำนวนฝั่งแพทย์ (3/2) เท่ากับที่ผู้ป่วยอ่านเอง (`GET /api/health`, `GET /api/mental-health`) · `limit=2` → 200 `count: 2` |
| 10 | UI 1440 | `/doctor/patients/:id` แท็บภาพรวม: การ์ดข้อมูลสุขภาพล่าสุด (น้ำหนัก 67 กก., BMI 22.8, 130 mmHg, 104 มก./ดล. (RBS), 81 ครั้ง/นาที), ประวัติ 3 รายการ, สุขภาพจิต (PHQ-9 4, ST-5 11, อารมณ์ดี) · `overflowX = 0` · 0 console error |
| 11 | UI 768 / 375 | `overflowX = 0` ทั้งสองขนาด · ที่ 375 การ์ดเรียงคอลัมน์เดียวและประวัติแสดงเป็นรายการ flex (ไม่มีตารางที่ต้องเลื่อนแนวนอน) · 0 console error |
| 12 | Lint / Build | `eslint src` = **20 errors** (= baseline เดิม) · ไฟล์ที่แก้/ใหม่ 0 error · `npm run build` ผ่าน (1.51 s) |
| 13 | Cleanup | ลบไฟล์ทดสอบชั่วคราว (`.d1-*.sh/.cjs`, `.d1b/.d1c-*.cjs`), รูปหน้าจอใน temp, Chrome profile ใน temp · ไม่ commit/push · ไม่มี package ใหม่ |

**ข้อจำกัด:** ทดสอบด้วย headless Chrome + CDP (viewport emulation) ไม่ใช่อุปกรณ์จริง · ยังไม่ทดสอบ Safari/Firefox, screen reader, การพิมพ์ฟอร์มในแท็บใหม่ · ไม่ได้ทดสอบ dark mode ของส่วนใหม่นี้ด้วยตา (ใช้ design token ชุดเดียวกับ OverviewSection เดิม) · ที่ 375 px แถบเทาของ backdrop Sidebar (ปัญหาเดิม) ทับพื้นที่ 0–118 px — อยู่ในขอบเขต D5 · **ข้อมูลทดสอบ 5 รายการยังอยู่ใน DB ทดสอบตามคำสั่งห้ามลบ**

### 7.29 V27 — 2026-12-12: D2 KPI แดชบอร์ดแพทย์ (aggregation ฝั่งเซิร์ฟเวอร์)

| # | การตรวจ | ผลลัพธ์ |
|---|---|---|
| 1 | API ใหม่ | `GET /api/doctor/overview` (แพทย์ token) = 200 · `counts: {patients:1, assessments:2, pendingFollowUps:1, activeRecommendations:2}` · `recentAssessments` 2 แถว, `pendingFollowUps` 1 แถว (กำหนด 18 ธ.ค. 2569), `recentFollowUps` 1 แถว — ทุกรายการมี `patientId`/`patientName` |
| 2 | เทียบกับ DB | query ตรงด้วย `countDocuments` ชุดเดียวกัน: DB = API ทุกช่อง (1/2/1/2) → **MATCH: true** |
| 3 | ขอบเขต assignment | เปลี่ยน assignment เป็น `ended` → `{0,0,0,0}` ตรงกับ DB · คืนเป็น `active` → กลับเป็น `{1,2,1,2}` |
| 4 | RBAC | ไม่มี token = 401 · token ผู้ป่วย = 403 `Forbidden: approved doctor account required` |
| 5 | ยกเลิกเพดาน 20 ราย | โค้ดใหม่ไม่มี `limit` ในส่วนนับ (ใช้ `countDocuments` กับรายชื่อผู้ป่วย active ทั้งหมด) และลบข้อความ "นับจากผู้ป่วย 20 รายแรก" ออกจากหน้า — **ข้อจำกัด: DB ทดสอบมีผู้ป่วย 1 ราย จึงยังไม่ได้ทดสอบที่ระดับ >20 รายจริง** |
| 6 | UI 1440 (light) | KPI = 1 / 2 / 1 / 2 · การ์ดคำอธิบายใหม่ ("ผู้ป่วยที่ยังอยู่ในการมอบหมาย (active)" ฯลฯ) · ไม่มีข้อความ "รายแรก" · `overflowX = 0` |
| 7 | UI 375 / dark 1440 | KPI = 1 / 2 / 1 / 2 ทั้งสองแบบ · `overflowX = 0` · ธีมมืดอ่านได้ (การ์ด `#18181b`) |
| 8 | จำนวนคำขอ | Network log ต่อการโหลดแดชบอร์ด = **2 GET** (`/api/doctor/patients`, `/api/doctor/overview`) เทียบกับแบบเดิมที่ยิงถึง 61 คำขอ |
| 9 | Console | **0 console error / 0 exception** |
| 10 | Lint / Build | `eslint src` = **20 errors** (= baseline) · ไฟล์ที่แก้/ใหม่ = 0 error · `npm run build` ผ่าน (1.02 s) |
| 11 | Cleanup | ลบ `.d2-api-test.cjs`, `.d2-ui-test.cjs`, รูปหน้าจอใน temp, Chrome profile ใน temp · ไม่ commit/push · ไม่แก้ DB (ยกเว้นสลับ `status` ของ assignment ชั่วคราวแล้วคืนค่าเป็น `active` ตามเดิม) |

**ข้อจำกัด:** ยังไม่ได้ทดสอบกับผู้ป่วยมากกว่า 20 ราย (DB ทดสอบมี 1 ราย) — ความถูกต้องยืนยันจากการเทียบตัวเลขกับ DB และจากการที่ไม่มี `limit` ในส่วนนับ · ทดสอบด้วย headless Chrome + CDP · ไม่ได้ทดสอบ Safari/Firefox หรือ screen reader
