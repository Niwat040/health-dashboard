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
  getMedicalHistories,
  addMedicalHistory,
  updateMedicalHistory,
  deleteMedicalHistory
} from "../services/medicalHistoryService";

const MedicalContext = createContext();

export function MedicalProvider({ children }) {
  const { token } = useAuth();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const requestIdRef = useRef(0);

  const fetchHistory = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!token) {
      setHistory([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const data = await getMedicalHistories();

      if (requestId !== requestIdRef.current) return;

      setHistory(Array.isArray(data) ? data : []);
    } catch (error) {
      if (requestId === requestIdRef.current) {
        setHistory([]);
        console.error("Failed to load medical history:", error);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [token]);

  useEffect(() => {
    requestIdRef.current += 1;
    setHistory([]);

    if (!token) {
      setLoading(false);
      return;
    }

    fetchHistory();

    return () => {
      requestIdRef.current += 1;
    };
  }, [token, fetchHistory]);

  const addHistory = async (data) => {
    if (!token) {
      throw new Error("Please log in to add medical history.");
    }

    const newHistory = await addMedicalHistory(data);

    setHistory((prev) => [...prev, newHistory]);

    return newHistory;
  };

  const updateHistory = async (id, updatedData) => {
    if (!token) {
      throw new Error("Please log in to update medical history.");
    }

    const updated = await updateMedicalHistory(id, updatedData);

    setHistory((prev) =>
      prev.map((item) => item._id === id ? updated : item)
    );

    return updated;
  };

  const deleteHistory = async (id) => {
    if (!token) {
      throw new Error("Please log in to delete medical history.");
    }

    await deleteMedicalHistory(id);

    setHistory((prev) =>
      prev.filter((item) => item._id !== id)
    );
  };

  return (
    <MedicalContext.Provider
      value={{
        history,
        loading,
        addHistory,
        deleteHistory,
        updateHistory,
        fetchHistory
      }}
    >
      {children}
    </MedicalContext.Provider>
  );
}

export function useMedical() {
  return useContext(MedicalContext);
}