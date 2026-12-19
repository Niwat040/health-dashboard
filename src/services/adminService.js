import axios from "axios";

const API_URL = "http://localhost:5000/api";

// สร้าง config สำหรับส่ง JWT
const getConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };
};

// ผู้ดูแลระบบค้นหารายชื่อผู้ใช้/แพทย์ (role = "user" หรือ "doctor")
export const getAdminUsers = async (role, params = {}) => {
  const response = await axios.get(`${API_URL}/admin/users`, {
    ...getConfig(),
    params: { role, ...params }
  });

  return response.data;
};

// รายการมอบหมาย (status = "active" | "ended" | "all")
export const getAssignments = async (params = {}) => {
  const response = await axios.get(`${API_URL}/admin/assignments`, {
    ...getConfig(),
    params
  });

  return response.data;
};

// มอบหมายแพทย์ให้ผู้ป่วย
export const createAssignment = async (data) => {
  const response = await axios.post(
    `${API_URL}/admin/assignments`,
    data,
    getConfig()
  );

  return response.data;
};

// สิ้นสุดการมอบหมาย (ไม่ลบประวัติ)
export const endAssignment = async (id) => {
  const response = await axios.patch(
    `${API_URL}/admin/assignments/${id}/end`,
    {},
    getConfig()
  );

  return response.data;
};
