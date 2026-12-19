import axios from "axios";

const API_URL = "http://localhost:5000/api/appointments";

const getConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };
};

export const getAppointments = async () => {
  const response = await axios.get(
    API_URL,
    getConfig()
  );

  return response.data;
};

export const addAppointment = async (appointment) => {
  const response = await axios.post(
    API_URL,
    appointment,
    getConfig()
  );

  return response.data;
};

export const updateAppointment = async (id, appointment) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    appointment,
    getConfig()
  );

  return response.data;
};

export const deleteAppointment = async (id) => {
  const response = await axios.delete(
    `${API_URL}/${id}`,
    getConfig()
  );

  return response.data;
};