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
│   ├── context/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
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
│   └── services/
│
├── .gitignore
├── package.json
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
```

> ⚠️ ห้ามนำไฟล์ `.env` หรือข้อมูลสำคัญ เช่น Database Credentials และ JWT Secret ขึ้น GitHub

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
