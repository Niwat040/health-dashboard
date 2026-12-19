# Health Dashboard

ระบบติดตามสุขภาพกายและสุขภาพจิตอัจฉริยะผ่านเว็บแอปพลิเคชัน โดยประยุกต์ใช้แนวคิด **ปิงปองจราจรชีวิต 7 สี** ของกองสุขศึกษา กรมสนับสนุนบริการสุขภาพ

## 📌 Overview

Health Dashboard เป็นเว็บแอปพลิเคชันสำหรับบันทึกและติดตามข้อมูลสุขภาพส่วนบุคคล โดยรวมข้อมูลสุขภาพกายและสุขภาพจิตไว้ในระบบเดียว

ระบบช่วยให้ผู้ใช้สามารถบันทึกข้อมูลสุขภาพ ดูประวัติข้อมูล ติดตามแนวโน้มสุขภาพ และจัดการข้อมูลที่เกี่ยวข้องกับการดูแลสุขภาพผ่าน Dashboard

## ✨ Features

* 📊 Dashboard แสดงภาพรวมข้อมูลสุขภาพ
* 🩺 Health Records บันทึกข้อมูลสุขภาพ
* 🧠 Mental Health ติดตามข้อมูลสุขภาพจิต
* 💊 Medication Management จัดการข้อมูลยา
* 📅 Appointment Management จัดการข้อมูลนัดหมาย
* 📋 Medical History บันทึกประวัติทางการแพทย์
* 📈 Analytics วิเคราะห์และแสดงแนวโน้มข้อมูลสุขภาพ
* 🔐 Authentication ด้วย JWT
* 👤 แยกข้อมูลตามผู้ใช้งาน
* 🛡️ Authorization ตามบทบาท (Patient / Doctor / Admin)
* 🩺 Doctor Portal — รายชื่อผู้ป่วยที่ได้รับมอบหมาย, การประเมิน, คำแนะนำ, การติดตามผล
* 🧑‍⚖️ Admin Console — แดชบอร์ดสรุป, อนุมัติใบสมัครแพทย์, มอบหมายแพทย์–ผู้ป่วย
* 🌓 รองรับ Dark Mode และ Light Mode

## 🩺 Health Data

ระบบรองรับข้อมูลสุขภาพ เช่น

* Weight
* BMI
* Blood Pressure
* Blood Sugar
* Heart Rate
* PHQ-9
* ST-5
* Mood Log

## 🛠️ Tech Stack

### Frontend

* React
* Vite
* Tailwind CSS
* React Router
* Context API
* Recharts
* Axios
* Lucide React

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT
* bcrypt

## 🏗️ System Architecture

```text
React + Vite
     │
     │ REST API
     ▼
Node.js + Express
     │
     │ Mongoose
     ▼
MongoDB
```

## 📁 Project Structure

```text
health-dashboard/
│
├── src/
│   ├── components/
│   │   └── ui/
│   ├── context/
│   ├── layouts/
│   ├── locales/
│   ├── pages/
│   │   ├── admin/      # AdminDashboard, Assignments, DoctorApplications
│   │   └── doctor/     # DoctorDashboard, PatientList, PatientDetail, *Panel
│   ├── routes/
│   ├── services/
│   └── utils/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/        # seedAdmin.js (npm run seed:admin)
│   └── .env.example
│
├── .gitignore
├── package.json
├── PROJECT.md
└── README.md
```

## 🔐 Authentication

ระบบใช้ **JWT (JSON Web Token)** สำหรับ Authentication

การทำงานโดยสรุป:

```text
Register
   ↓
Login
   ↓
JWT Token
   ↓
Authenticated Request
   ↓
User-specific Data
```

ข้อมูลสุขภาพของผู้ใช้จะถูกเชื่อมโยงกับบัญชีที่เข้าสู่ระบบ เพื่อให้ผู้ใช้แต่ละคนเข้าถึงข้อมูลของตนเอง

## 👥 Roles & Permissions

| บทบาท | สิทธิ์การใช้งาน |
|---|---|
| Patient (`user`) | จัดการข้อมูลสุขภาพของตนเอง (Health, Mental Health, Medication, Appointment, Medical History) และส่งใบสมัครเป็นแพทย์ |
| Doctor (`doctor`) | ใช้งานได้หลังใบสมัครได้รับอนุมัติ (`doctorStatus = approved`) — เห็นเฉพาะผู้ป่วยที่ได้รับมอบหมาย ผ่านหน้า `/doctor`, `/doctor/patients`, `/doctor/patients/:patientId` (การประเมิน / คำแนะนำ / การติดตามผล) |
| Admin (`admin`) | อนุมัติ/ปฏิเสธใบสมัครแพทย์ (`/admin/doctor-applications`), ดูแดชบอร์ดข้อมูลสรุป (`/admin`), มอบหมาย–สิ้นสุดการมอบหมายแพทย์ (`/admin/assignments`) และค้นหารายชื่อผู้ใช้ด้วย `GET /api/admin/users` |

> สิทธิ์ถูกตรวจที่ Backend ด้วย `protect` + `requireRole` ในทุก endpoint ไม่ได้พึ่งเฉพาะการซ่อนเมนูบน UI

## 🩺 Doctor & Patient API (Phase 5.3)

API ฝั่งคลินิกสำหรับแพทย์สร้างบันทึกการประเมิน คำแนะนำ และนัดติดตามให้ผู้ป่วยที่ได้รับมอบหมาย พร้อม endpoint ให้ผู้ป่วยอ่านข้อมูลของตนเอง

> UI ฝั่งแพทย์ใช้ API ชุดนี้แล้วที่ `/doctor/patients/:patientId` (แท็บ การประเมิน / คำแนะนำ / การติดตามผล) · รายละเอียดกติกาและหลักฐานการทดสอบอยู่ใน `PROJECT.md` §2.5, §2.7, §4.2.17 และ §7.21

### เงื่อนไขก่อนเรียก API

| กลุ่ม | เงื่อนไข |
|---|---|
| แพทย์ | JWT + `role = "doctor"` + `doctorStatus = "approved"` + มี `DoctorPatientAssignment` สถานะ `active` กับผู้ป่วยใน `:patientId` |
| ผู้ป่วย | JWT + `role = "user"` — เข้าถึงได้เฉพาะข้อมูลของตัวเอง |

Middleware chain: `protect` → `requireApprovedDoctor` → `requireAssignedPatient` (แพทย์) และ `protect` → `requireRole("user")` (ผู้ป่วย)

### Endpoint ฝั่งแพทย์

ทุกเส้นขึ้นต้นด้วย `/api/doctor/patients`

| Method | Path | ความหมาย |
|---|---|---|
| GET | `/:patientId/assessments` | ดูรายการ Assessment ของผู้ป่วย (ใหม่สุดก่อน) |
| POST | `/:patientId/assessments` | สร้าง Assessment |
| PATCH | `/:patientId/assessments/:id` | แก้ Assessment ที่ตัวเองสร้าง |
| DELETE | `/:patientId/assessments/:id` | ลบ Assessment ที่ตัวเองสร้าง |
| GET | `/:patientId/recommendations` | ดูคำแนะนำ (filter `status`) |
| POST | `/:patientId/recommendations` | สร้างคำแนะนำ |
| PATCH | `/:patientId/recommendations/:id` | แก้คำแนะนำของตัวเอง |
| DELETE | `/:patientId/recommendations/:id` | ลบคำแนะนำของตัวเอง |
| GET | `/:patientId/follow-ups` | ดูรายการนัดติดตาม (filter `status`, เรียงตาม `dueDate`) |
| POST | `/:patientId/follow-ups` | สร้างนัดติดตาม |
| PATCH | `/:patientId/follow-ups/:id` | แก้/ปิดนัดติดตามของตัวเอง |
| DELETE | `/:patientId/follow-ups/:id` | ลบนัดติดตามของตัวเอง |

**ฟิลด์ที่รับ**

| Resource | POST | PATCH |
|---|---|---|
| Assessment | `chiefComplaint` (required, ≤500), `diagnosis` (required, ≤1000), `plan` (≤2000), `visitDate` (ISO date, default = now) | ฟิลด์เดียวกับ POST (อย่างน้อย 1 ฟิลด์) |
| Recommendation | `title` (required, ≤200), `detail` (required, ≤2000), `category` (`medication`/`lifestyle`/`diet`/`exercise`/`follow-up`/`other`, default `other`), `assessment` (ObjectId ของผู้ป่วยรายเดียวกัน) | เพิ่ม `status` (`active`/`archived`) · `assessment: null` = เคลียร์การอ้างอิง |
| FollowUp | `dueDate` (required, ISO date), `note` (≤1000), `assessment` (ObjectId ของผู้ป่วยรายเดียวกัน) | เพิ่ม `status` (`pending`/`completed`/`cancelled`) — `completed` เซ็ต `completedAt`, ค่าอื่นเคลียร์เป็น `null` |

- GET ทุกเส้นรับ `?limit=` 1–100 (default 50) และ `?status=` ตาม resource
- รายการตอบกลับเป็น `{ count, assessments | recommendations | followUps: [...] }`; POST ตอบ `201` พร้อมเอกสารที่สร้าง, PATCH ตอบ `200` พร้อมเอกสารล่าสุด

### Endpoint ฝั่งผู้ป่วย (อ่านอย่างเดียว)

| Method | Path | ความหมาย |
|---|---|---|
| GET | `/api/my/recommendations` | คำแนะนำของตัวเอง — default `status=active`, รับ `active`/`archived`/`all` |
| GET | `/api/my/follow-ups` | นัดติดตามของตัวเอง — default `status=pending`, รับ `pending`/`completed`/`cancelled`/`all` |

ทั้งสองเส้นแนบข้อมูลแพทย์มาเฉพาะ `{ _id, name }` (ไม่ส่ง email หรือข้อมูลบัญชีอื่น) และไม่มีการแก้ไข/ลบจากฝั่งผู้ป่วย

### ตัวอย่างคำขอ

```bash
# แพทย์สร้าง Assessment ให้ผู้ป่วยที่ได้รับมอบหมาย
curl -X POST http://localhost:5000/api/doctor/patients/<patientId>/assessments \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"chiefComplaint":"ปวดหัวต่อเนื่อง","diagnosis":"Migraine","plan":"นัดติดตาม 2 สัปดาห์"}'

# ผู้ป่วยอ่านคำแนะนำของตัวเอง
curl "http://localhost:5000/api/my/recommendations?status=active" \
  -H "Authorization: Bearer <token>"
```

### สถานะตอบกลับ

| Status | กรณี |
|---|---|
| `200` | อ่าน/แก้/ลบสำเร็จ |
| `201` | สร้างสำเร็จ |
| `400` | ฟิลด์บังคับหาย, ชนิดข้อมูล/วันที่ผิด, เกินความยาว, `category`/`status` ไม่ถูกต้อง, `assessment` อ้างข้ามผู้ป่วย/แพทย์, `:id` ผิดรูป, ไม่มีฟิลด์ให้แก้ |
| `401` | ไม่มี token หรือ token ใช้ไม่ได้ |
| `403` | ไม่ใช่แพทย์ที่อนุมัติแล้ว หรือผู้ป่วยไม่ได้มอบหมายให้แพทย์คนนี้ (รวม assignment ที่ปิดแล้ว) |
| `404` | `:patientId` ผิดรูป/ไม่พบผู้ป่วยในความดูแล หรือไม่พบ record ที่เป็นของแพทย์คนนี้ |
| `500` | ข้อผิดพลาดฝั่งเซิร์ฟเวอร์ |

> แพทย์แก้/ลบได้เฉพาะ record ที่ตัวเองสร้าง และเข้าถึงได้เฉพาะช่วงที่ assignment ยัง `active` — เมื่อสิ้นสุดการมอบหมาย sẽได้ `403` · API นี้ **ไม่เปิด** ข้อมูล `HealthRecord`/`MedicalHistory` ดิบของผู้ป่วย

## 🧭 Frontend Routes by Role

| Route | Role | หน้า |
|---|---|---|
| `/` | ทั้งหมด | Patient = Dashboard เดิม · Doctor → `/doctor` · Admin → `/admin` |
| `/doctor` | doctor | แดชบอร์ดแพทย์ (จำนวน + รายชื่อผู้ป่วยที่ได้รับมอบหมาย) |
| `/doctor/patients` | doctor | รายชื่อผู้ป่วย + ค้นหาชื่อ |
| `/doctor/patients/:patientId` | doctor | รายละเอียดผู้ป่วย + แท็บ การประเมิน / คำแนะนำ / การติดตามผล |
| `/admin` | admin | แดชบอร์ดสรุป (ใบสมัครแพทย์, การมอบหมาย, จำนวนแพทย์/ผู้ป่วย) |
| `/admin/doctor-applications` | admin | อนุมัติ/ปฏิเสธใบสมัครแพทย์ |
| `/admin/assignments` | admin | มอบหมาย/สิ้นสุดการมอบหมายแพทย์ |
| `/records`, `/mental-health`, `/analytics`, `/history`, `/medications`, `/appointments`, `/assistant`, `/profile` | user | หน้าข้อมูลสุขภาพของผู้ป่วย |
| `/doctor-application` | user | ส่งใบสมัครเป็นแพทย์ |
| `/settings` | ทุก role | ตั้งค่าบัญชี/ธีม |

> Role ที่ไม่ตรงจะเห็นหน้า **403 — Forbidden** (ตรวจด้วย `ProtectedRoute`) และ Backend ตรวจซ้ำทุกคำขอด้วย `protect` + `requireRole` / `requireApprovedDoctor` / `requireAssignedPatient`

## 👤 Admin Users API (Phase 5.4)

`GET /api/admin/users?role=user|doctor[&limit=1..200]`

- ต้องเป็น `admin` (`protect` + `requireRole("admin")`)
- `role` รับเฉพาะ `user` หรือ `doctor` — ค่าอื่นหรือไม่ส่ง = `400`
- ตอบ `{ count, users: [{ _id, name, email, role }] }` — **ไม่มี** password หรือข้อมูลสุขภาพ
- ใช้ในหน้า `/admin/assignments` (เลือกแพทย์/ผู้ป่วย) และ `/admin` (นับจำนวนบัญชี)

## 📡 API Overview

| กลุ่ม | Base path | สิทธิ์ |
|---|---|---|
| Auth | `/api/auth` | public (`register`, `login`) / JWT (`me`) |
| ข้อมูลสุขภาพผู้ป่วย | `/api/health`, `/api/mental-health`, `/api/medications`, `/api/appointments`, `/api/medical-history` | `user` (เจ้าของข้อมูล) |
| ใบสมัครแพทย์ | `/api/doctor-application` | `user` ส่งใบสมัคร |
| ใบสมัครแพทย์ (แอดมิน) | `/api/admin/doctor-applications` | `admin` |
| การมอบหมายแพทย์–ผู้ป่วย | `/api/admin/assignments` | `admin` |
| รายชื่อผู้ใช้ | `/api/admin/users` | `admin` |
| ผู้ป่วยของแพทย์ | `/api/doctor/patients` | doctor ที่อนุมัติแล้ว |
| บันทึกคลินิก | `/api/doctor/patients/:patientId/{assessments,recommendations,follow-ups}` | doctor + assignment `active` |
| คำแนะนำ/ติดตามของผู้ป่วย | `/api/my/recommendations`, `/api/my/follow-ups` | `user` (อ่านของตัวเอง) |

## 🚀 Installation

### 1. Clone Repository

```bash
git clone -b portfolio https://github.com/Niwat040/health-dashboard.git
cd health-dashboard
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

สร้างไฟล์ `.env` ภายในโฟลเดอร์ `backend`

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

# ใช้เฉพาะ `npm run seed:admin` (ฐานข้อมูลทดสอบ phd_seed_admin_test เท่านั้น)
# ไม่มีค่าเริ่มต้น — ต้องกำหนดเองทุกครั้ง
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=set_a_strong_password_at_least_6_chars
ADMIN_NAME=System Administrator
```

> ⚠️ ห้ามนำไฟล์ `.env` หรือข้อมูลสำคัญ เช่น Database Credentials และ JWT Secret ขึ้น GitHub
>
> `ADMIN_*` เป็นตัวแปรสำหรับ seed script เท่านั้น ไม่ถูกใช้ตอน Backend รันปกติ (ไม่ตั้งก็ได้)

### 5. Start Backend

ภายในโฟลเดอร์ `backend`

```bash
npm run dev
```

Backend จะทำงานที่:

```text
http://localhost:5000
```

### 6. Start Frontend

เปิด Terminal อีกหน้าต่างหนึ่ง แล้วกลับไปยังโฟลเดอร์หลักของโปรเจกต์

```bash
npm run dev
```

จากนั้นเปิด URL ที่ Vite แสดงใน Terminal

## 🔑 Admin Seed Script (ฐานข้อมูลทดสอบ)

หน้าเว็บยังไม่มีหน้าสร้างบัญชี admin — ใช้สคริปต์นี้กับ **ฐานข้อมูลทดสอบ** เท่านั้น

```bash
cd backend
ADMIN_EMAIL=admin@example.com \
ADMIN_PASSWORD='strong-password-at-least-6-chars' \
ADMIN_NAME='System Administrator' \
MONGO_URI='<connection-string>/phd_seed_admin_test' \
npm run seed:admin
```

ข้อกำหนดของสคริปต์ (`backend/scripts/seedAdmin.js`):

- ตรวจ `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` **ก่อน**เชื่อมต่อฐานข้อมูล — ขาดข้อใดข้อหนึ่งจะหยุดทันที
- รันได้เฉพาะฐานข้อมูลชื่อ **`phd_seed_admin_test`** (ตรวจทั้งจาก `MONGO_URI` และชื่อ DB ที่เชื่อมต่อจริง) — กันการเผลอรันกับฐานข้อมูลจริง
- ใช้ bcrypt cost 10 เท่ากับระบบเดิม · ไม่มี default password · ไม่พิมพ์ password ลง log
- ถ้า email มีอยู่แล้วและเป็น `admin` → ข้าม (idempotent); ถ้า email ซ้ำแต่ไม่ใช่ admin → หยุดและ **ไม่แก้ role**
- ไม่ลบหรือแก้ไขบัญชีเดิม

## 🌱 Future Development

แนวทางการพัฒนาต่อของระบบ ได้แก่

* AI Assistant สำหรับช่วยวิเคราะห์ข้อมูลสุขภาพ
* การประยุกต์ใช้ Ollama และ Qwen
* การพัฒนาระบบวิเคราะห์แนวโน้มสุขภาพเพิ่มเติม
* การศึกษาและพัฒนา RAG สำหรับข้อมูลสุขภาพ
* การรองรับข้อมูลจากอุปกรณ์ Wearable ในอนาคต

## 👨‍💻 Author

**Niwat**

Computer Science
Suan Sunandha Rajabhat University

---

⭐ This project is developed as a Computer Science capstone project.
