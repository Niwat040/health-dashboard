import axios from "axios";

const API_URL = "http://localhost:5000/api/medical-history";

// สร้าง config สำหรับส่ง JWT
const getConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// GET: ดึงประวัติการรักษา
export const getMedicalHistories = async () => {
  const response = await axios.get(API_URL, getConfig());
  return response.data;
};

// POST: เพิ่มประวัติการรักษา
export const addMedicalHistory = async (history) => {
  const response = await axios.post(
    API_URL,
    history,
    getConfig()
  );

  return response.data;
};

// PUT: แก้ไขประวัติการรักษา
export const updateMedicalHistory = async (id, history) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    history,
    getConfig()
  );

  return response.data;
};

// DELETE: ลบประวัติการรักษา
export const deleteMedicalHistory = async (id) => {
  const response = await axios.delete(
    `${API_URL}/${id}`,
    getConfig()
  );

  return response.data;
};