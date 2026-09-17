import axios from "axios";

const API_URL = "http://localhost:5000/api/medical-history";


// GET
export const getMedicalHistories = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};


// POST
export const addMedicalHistory = async (history) => {
  const response = await axios.post(API_URL, history);
  return response.data;
};


// PUT
export const updateMedicalHistory = async (id, history) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    history
  );

  return response.data;
};


// DELETE
export const deleteMedicalHistory = async (id) => {
  const response = await axios.delete(
    `${API_URL}/${id}`
  );

  return response.data;
};