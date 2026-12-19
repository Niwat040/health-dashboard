import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef
} from "react";

import { useAuth } from "./AuthContext";

import {
  getAppointments,
  addAppointment as addAppointmentAPI,
  updateAppointment as updateAppointmentAPI,
  deleteAppointment as deleteAppointmentAPI
} from "../services/appointmentService";

const AppointmentContext = createContext();

export function AppointmentProvider({ children }) {
  const { token } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const requestIdRef = useRef(0);

  const fetchAppointments = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!token) {
      setAppointments([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const data = await getAppointments();

      if (requestId !== requestIdRef.current) return;

      setAppointments(Array.isArray(data) ? data : []);
    } catch (error) {
      if (requestId === requestIdRef.current) {
        setAppointments([]);
        console.error("Failed to load appointments:", error);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [token]);

  useEffect(() => {
    requestIdRef.current += 1;
    setAppointments([]);

    if (!token) {
      setLoading(false);
      return;
    }

    fetchAppointments();

    return () => {
      requestIdRef.current += 1;
    };
  }, [token, fetchAppointments]);

  const addAppointment = async (appointment) => {
    if (!token) {
      throw new Error("Please log in to add an appointment.");
    }

    const newAppointment = await addAppointmentAPI(appointment);

    setAppointments((prev) => [...prev, newAppointment]);

    return newAppointment;
  };

  const updateAppointment = async (id, appointment) => {
    if (!token) {
      throw new Error("Please log in to update an appointment.");
    }

    const updated = await updateAppointmentAPI(id, appointment);

    setAppointments((prev) =>
      prev.map((item) => item._id === id ? updated : item)
    );

    return updated;
  };

  const deleteAppointment = async (id) => {
    if (!token) {
      throw new Error("Please log in to delete an appointment.");
    }

    await deleteAppointmentAPI(id);

    setAppointments((prev) =>
      prev.filter((item) => item._id !== id)
    );
  };

  return (
    <AppointmentContext.Provider
      value={{
        appointments,
        loading,
        addAppointment,
        updateAppointment,
        deleteAppointment,
        fetchAppointments
      }}
    >
      {children}
    </AppointmentContext.Provider>
  );
}

export function useAppointment() {
  return useContext(AppointmentContext);
}