import axios from "axios";

const API_URL = "http://localhost:5000/api/health";


// สร้าง config สำหรับส่ง JWT
const getConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };
};


// ดึงข้อมูลสุขภาพทั้งหมด
export const getHealthRecords = async () => {
  const response = await axios.get(
    API_URL,
    getConfig()
  );

  return response.data;
};


// เพิ่มข้อมูลสุขภาพ
export const createHealthRecord = async (data) => {
  const response = await axios.post(
    API_URL,
    data,
    getConfig()
  );

  return response.data;
};


// แก้ไขข้อมูลสุขภาพ
export const updateHealthRecord = async (id, data) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    data,
    getConfig()
  );

  return response.data;
};


// ลบข้อมูลสุขภาพ
export const deleteHealthRecord = async (id) => {
  const response = await axios.delete(
    `${API_URL}/${id}`,
    getConfig()
  );

  return response.data;
};