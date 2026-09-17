import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  getMedicalHistories,
  addMedicalHistory,
  updateMedicalHistory,
  deleteMedicalHistory
} from "../services/medicalHistoryService";


const MedicalContext = createContext();


export function MedicalProvider({ children }) {

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);


  // Load Medical History
  useEffect(() => {

    const loadHistory = async () => {

      try {

        const data = await getMedicalHistories();

        setHistory(data);

      } catch (error) {

        console.error(
          "Failed to load medical history:",
          error
        );

      } finally {

        setLoading(false);

      }

    };

    loadHistory();

  }, []);


  // Add
  const addHistory = async (data) => {

    const newHistory = await addMedicalHistory(data);

    setHistory(prev => [
      ...prev,
      newHistory
    ]);

    return newHistory;
  };


  // Update
  const updateHistory = async (id, updatedData) => {

    const updated = await updateMedicalHistory(
      id,
      updatedData
    );

    setHistory(prev =>
      prev.map(item =>
        item._id === id
          ? updated
          : item
      )
    );

    return updated;
  };


  // Delete
  const deleteHistory = async (id) => {

    await deleteMedicalHistory(id);

    setHistory(prev =>
      prev.filter(item => item._id !== id)
    );

  };


  return (

    <MedicalContext.Provider
      value={{
        history,
        loading,
        addHistory,
        deleteHistory,
        updateHistory
      }}
    >

      {children}

    </MedicalContext.Provider>

  );

}


export function useMedical() {
  return useContext(MedicalContext);
}