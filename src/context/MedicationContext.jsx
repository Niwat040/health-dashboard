import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  getMedications,
  createMedication,
  updateMedication as updateMedicationAPI,
  deleteMedication as deleteMedicationAPI
} from "../services/medicationService";

const MedicationContext = createContext();

export function MedicationProvider({ children }) {

  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);


  const fetchMedications = async () => {
    try {
      setLoading(true);

      const data = await getMedications();

      setMedications(data);

    } catch (error) {
      console.error("Failed to fetch medications:", error);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchMedications();
  }, []);


  const addMedication = async (data) => {
    try {
      const newMedication = await createMedication(data);

      setMedications(prev => [
        ...prev,
        newMedication
      ]);

      return newMedication;

    } catch (error) {
      console.error("Failed to add medication:", error);
      throw error;
    }
  };


  const deleteMedication = async (id) => {
    try {
      await deleteMedicationAPI(id);

      setMedications(prev =>
        prev.filter(item => item._id !== id)
      );

    } catch (error) {
      console.error("Failed to delete medication:", error);
      throw error;
    }
  };


  const updateMedication = async (id, updatedData) => {
    try {
      const updatedMedication =
        await updateMedicationAPI(id, updatedData);

      setMedications(prev =>
        prev.map(item =>
          item._id === id
            ? updatedMedication
            : item
        )
      );

      return updatedMedication;

    } catch (error) {
      console.error("Failed to update medication:", error);
      throw error;
    }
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