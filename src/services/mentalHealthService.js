import axios from "axios";

const API_URL = "http://localhost:5000/api/mental-health";

const getAuthConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const getMentalHealthRecords = async () => {
  const response = await axios.get(API_URL, getAuthConfig());
  return response.data;
};

export const addMentalHealthRecord = async (data) => {
  const response = await axios.post(API_URL, data, getAuthConfig());
  return response.data;
};

export const updateMentalHealthRecord = async (id, data) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    data,
    getAuthConfig()
  );
  return response.data;
};

export const deleteMentalHealthRecord = async (id) => {
  const response = await axios.delete(
    `${API_URL}/${id}`,
    getAuthConfig()
  );
  return response.data;
};