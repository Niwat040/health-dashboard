import axios from "axios";

const API_URL = "http://localhost:5000/api/medications";

const getConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };
};


export const getMedications = async () => {
  const response = await axios.get(
    API_URL,
    getConfig()
  );

  return response.data;
};


export const createMedication = async (data) => {
  const response = await axios.post(
    API_URL,
    data,
    getConfig()
  );

  return response.data;
};


export const updateMedication = async (id, data) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    data,
    getConfig()
  );

  return response.data;
};


export const deleteMedication = async (id) => {
  const response = await axios.delete(
    `${API_URL}/${id}`,
    getConfig()
  );

  return response.data;
};