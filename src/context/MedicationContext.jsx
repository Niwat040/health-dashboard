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
  getMedications,
  createMedication,
  updateMedication as updateMedicationAPI,
  deleteMedication as deleteMedicationAPI
} from "../services/medicationService";

const MedicationContext = createContext();

export function MedicationProvider({ children }) {
  const { token } = useAuth();

  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);

  const requestIdRef = useRef(0);

  const fetchMedications = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!token) {
      setMedications([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const data = await getMedications();

      if (requestId !== requestIdRef.current) return;

      setMedications(Array.isArray(data) ? data : []);
    } catch (error) {
      if (requestId === requestIdRef.current) {
        setMedications([]);
        console.error("Failed to fetch medications:", error);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [token]);

  useEffect(() => {
    requestIdRef.current += 1;
    setMedications([]);

    if (!token) {
      setLoading(false);
      return;
    }

    fetchMedications();

    return () => {
      requestIdRef.current += 1;
    };
  }, [token, fetchMedications]);

  const addMedication = async (data) => {
    if (!token) {
      throw new Error("Please log in to add a medication.");
    }

    const newMedication = await createMedication(data);

    setMedications((prev) => [...prev, newMedication]);

    return newMedication;
  };

  const deleteMedication = async (id) => {
    if (!token) {
      throw new Error("Please log in to delete a medication.");
    }

    await deleteMedicationAPI(id);

    setMedications((prev) =>
      prev.filter((item) => item._id !== id)
    );
  };

  const updateMedication = async (id, updatedData) => {
    if (!token) {
      throw new Error("Please log in to update a medication.");
    }

    const updatedMedication = await updateMedicationAPI(
      id,
      updatedData
    );

    setMedications((prev) =>
      prev.map((item) =>
        item._id === id ? updatedMedication : item
      )
    );

    return updatedMedication;
  };

  return (
    <MedicationContext.Provider
      value={{
        medications,
        loading,
        addMedication,
        deleteMedication,
        updateMedication,
        fetchMedications
      }}
    >
      {children}
    </MedicationContext.Provider>
  );
}

export function useMedication() {
  return useContext(MedicationContext);
}