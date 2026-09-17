import axios from "axios";

const API_URL = "http://localhost:5000/api/mental-health";


// GET
export const getMentalHealthRecords = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};


// POST
export const addMentalHealthRecord = async (data) => {
  const response = await axios.post(API_URL, data);
  return response.data;
};


// PUT
export const updateMentalHealthRecord = async (id, data) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    data
  );

  return response.data;
};


// DELETE
export const deleteMentalHealthRecord = async (id) => {
  const response = await axios.delete(
    `${API_URL}/${id}`
  );

  return response.data;
};