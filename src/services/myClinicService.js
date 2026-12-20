import axios from "axios";

const API_BASE = "http://localhost:5000/api/my";

const getAuthConfig = (params) => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`
    },
    ...(params ? { params } : {})
  };
};

// ดึงคำแนะนำจากแพทย์ของผู้ป่วยที่ล็อกอินอยู่ (default: status=active)
export const getMyRecommendations = async (status = "active") => {
  const response = await axios.get(
    `${API_BASE}/recommendations`,
    getAuthConfig({ status })
  );
  return response.data;
};

// ดึงรายการติดตามผลจากแพทย์ของผู้ป่วยที่ล็อกอินอยู่ (default: status=pending)
export const getMyFollowUps = async (status = "pending") => {
  const response = await axios.get(
    `${API_BASE}/follow-ups`,
    getAuthConfig({ status })
  );
  return response.data;
};
