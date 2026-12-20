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
  getMentalHealthRecords,
  addMentalHealthRecord,
  updateMentalHealthRecord,
  deleteMentalHealthRecord
} from "../services/mentalHealthService";

const MentalHealthContext = createContext();

export function MentalHealthProvider({ children }) {
  const { token } = useAuth();

  const [mentalRecords, setMentalRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const requestIdRef = useRef(0);

  const fetchMentalRecords = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!token) {
      setMentalRecords([]);
      setError(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const data = await getMentalHealthRecords();

      if (requestId !== requestIdRef.current) return;

      setMentalRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      if (requestId === requestIdRef.current) {
        setMentalRecords([]);
        setError(err.response?.data?.message || "ไม่สามารถโหลดข้อมูลสุขภาพจิตได้");

        console.error(
          "Failed to load mental health records:",
          err.response?.data || err.message
        );
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [token]);

  useEffect(() => {
    requestIdRef.current += 1;
    setMentalRecords([]);

    if (!token) {
      setLoading(false);
      return;
    }

    fetchMentalRecords();

    return () => {
      requestIdRef.current += 1;
    };
  }, [token, fetchMentalRecords]);

  const addMentalRecord = async (data) => {
    if (!token) {
      throw new Error("Please log in to add a mental health record.");
    }

    const newRecord = await addMentalHealthRecord(data);

    setMentalRecords((prev) => [newRecord, ...prev]);

    return newRecord;
  };

  const updateMentalRecord = async (id, data) => {
    if (!token) {
      throw new Error("Please log in to update a mental health record.");
    }

    const updated = await updateMentalHealthRecord(id, data);

    setMentalRecords((prev) =>
      prev.map((item) => item._id === id ? updated : item)
    );

    return updated;
  };

  const deleteMentalRecord = async (id) => {
    if (!token) {
      throw new Error("Please log in to delete a mental health record.");
    }

    await deleteMentalHealthRecord(id);

    setMentalRecords((prev) =>
      prev.filter((item) => item._id !== id)
    );
  };

  const latestMentalRecord =
    mentalRecords.length > 0 ? mentalRecords[0] : null;

  return (
    <MentalHealthContext.Provider
      value={{
        mentalRecords,
        loading,
        error,
        addMentalRecord,
        updateMentalRecord,
        deleteMentalRecord,
        latestMentalRecord,
        fetchMentalRecords
      }}
    >
      {children}
    </MentalHealthContext.Provider>
  );
}

export function useMentalHealth() {
  return useContext(MentalHealthContext);
}