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

// บัญชีปัจจุบัน (ใช้ตรวจสถานะใบสมัครแพทย์)
export const getMyAccount = async () => {
  const response = await axios.get(`${API_URL}/auth/me`, getConfig());

  return response.data.user;
};

// ผู้ป่วยส่งใบสมัครเป็นแพทย์
export const submitDoctorApplication = async (data) => {
  const response = await axios.post(
    `${API_URL}/doctor-application`,
    data,
    getConfig()
  );

  return response.data;
};

// ผู้ดูแลระบบดูรายการใบสมัคร (pending / approved / rejected / all)
export const getDoctorApplications = async (status = "pending") => {
  const response = await axios.get(
    `${API_URL}/admin/doctor-applications`,
    {
      ...getConfig(),
      params: { status }
    }
  );

  return response.data;
};

// ผู้ดูแลระบบอนุมัติหรือปฏิเสธใบสมัคร
export const reviewDoctorApplication = async (userId, data) => {
  const response = await axios.patch(
    `${API_URL}/admin/doctor-applications/${userId}`,
    data,
    getConfig()
  );

  return response.data;
};

// ===== Phase 5.4: งานของแพทย์ (ต้องเป็นบัญชีแพทย์ที่อนุมัติแล้ว) =====

// path ของข้อมูลคลินิกภายใต้ผู้ป่วยที่ได้รับมอบหมาย
const clinicPath = (patientId, resource, id) => {
  const base = `${API_URL}/doctor/patients/${patientId}/${resource}`;

  return id ? `${base}/${id}` : base;
};

// สรุปภาพรวมสำหรับแดชบอร์ดแพทย์ (นับฝั่งเซิร์ฟเวอร์)
export const getDoctorOverview = async () => {
  const response = await axios.get(`${API_URL}/doctor/overview`, getConfig());

  return response.data;
};

// D5: รายการนัดติดตามรายเดือนสำหรับปฏิทินแพทย์ (month = YYYY-MM)
export const getDoctorFollowUpsByMonth = async (month) => {
  const response = await axios.get(`${API_URL}/doctor/follow-ups`, {
    ...getConfig(),
    params: month ? { month } : {}
  });

  return response.data;
};

// ผู้ป่วยที่แพทย์คนนี้ได้รับมอบหมายและยัง active
export const getMyPatients = async () => {
  const response = await axios.get(`${API_URL}/doctor/patients`, getConfig());

  return response.data;
};

// ----- Assessment -----
export const getPatientAssessments = async (patientId, params = {}) => {
  const response = await axios.get(clinicPath(patientId, "assessments"), {
    ...getConfig(),
    params
  });

  return response.data;
};

export const createPatientAssessment = async (patientId, data) => {
  const response = await axios.post(
    clinicPath(patientId, "assessments"),
    data,
    getConfig()
  );

  return response.data;
};

export const updatePatientAssessment = async (patientId, id, data) => {
  const response = await axios.patch(
    clinicPath(patientId, "assessments", id),
    data,
    getConfig()
  );

  return response.data;
};

export const deletePatientAssessment = async (patientId, id) => {
  const response = await axios.delete(
    clinicPath(patientId, "assessments", id),
    getConfig()
  );

  return response.data;
};

// ----- Recommendation -----
export const getPatientRecommendations = async (patientId, params = {}) => {
  const response = await axios.get(clinicPath(patientId, "recommendations"), {
    ...getConfig(),
    params
  });

  return response.data;
};

export const createPatientRecommendation = async (patientId, data) => {
  const response = await axios.post(
    clinicPath(patientId, "recommendations"),
    data,
    getConfig()
  );

  return response.data;
};

export const updatePatientRecommendation = async (patientId, id, data) => {
  const response = await axios.patch(
    clinicPath(patientId, "recommendations", id),
    data,
    getConfig()
  );

  return response.data;
};

export const deletePatientRecommendation = async (patientId, id) => {
  const response = await axios.delete(
    clinicPath(patientId, "recommendations", id),
    getConfig()
  );

  return response.data;
};

// ----- ข้อมูลสุขภาพผู้ป่วย (D1, อ่านเท่านั้น) -----
export const getPatientHealthRecords = async (patientId, params = {}) => {
  const response = await axios.get(clinicPath(patientId, "health-records"), {
    ...getConfig(),
    params
  });

  return response.data;
};

export const getPatientMentalHealth = async (patientId, params = {}) => {
  const response = await axios.get(clinicPath(patientId, "mental-health"), {
    ...getConfig(),
    params
  });

  return response.data;
};

// ----- Follow-up -----
export const getPatientFollowUps = async (patientId, params = {}) => {
  const response = await axios.get(clinicPath(patientId, "follow-ups"), {
    ...getConfig(),
    params
  });

  return response.data;
};

export const createPatientFollowUp = async (patientId, data) => {
  const response = await axios.post(
    clinicPath(patientId, "follow-ups"),
    data,
    getConfig()
  );

  return response.data;
};

export const updatePatientFollowUp = async (patientId, id, data) => {
  const response = await axios.patch(
    clinicPath(patientId, "follow-ups", id),
    data,
    getConfig()
  );

  return response.data;
};

export const deletePatientFollowUp = async (patientId, id) => {
  const response = await axios.delete(
    clinicPath(patientId, "follow-ups", id),
    getConfig()
  );

  return response.data;
};
