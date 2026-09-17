
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { useAuth } from "./AuthContext";

import {
  getHealthRecords,
  createHealthRecord,
  updateHealthRecord,
  deleteHealthRecord
} from "../services/healthService";


const HealthContext = createContext();


export const HealthProvider = ({ children }) => {

  const { token } = useAuth();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);



  const fetchRecords = async () => {
    try {
      setLoading(true);

      const data = await getHealthRecords();

      console.log("Health records from API:", data);

      setRecords(data);
    } catch (error) {
      console.error("Failed to fetch health records:", error);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    if (token) {
      fetchRecords();
    } else {
      setRecords([]);
      setLoading(false);
    }
  }, [token]);


  const addRecord = async (record) => {
    try {
      const newRecord = await createHealthRecord(record);

      setRecords(prev => [
        ...prev,
        newRecord
      ]);

      return newRecord;
    } catch (error) {
      console.error("Failed to add health record:", error);
      throw error;
    }
  };


  const updateRecord = async (id, updatedData) => {
    try {
      const updatedRecord =
        await updateHealthRecord(id, updatedData);

      setRecords(prev =>
        prev.map(record =>
          record._id === id
            ? updatedRecord
            : record
        )
      );

      return updatedRecord;
    } catch (error) {
      console.error("Failed to update health record:", error);
      throw error;
    }
  };


  const deleteRecord = async (id) => {
    try {
      await deleteHealthRecord(id);

      setRecords(prev =>
        prev.filter(record => record._id !== id)
      );
    } catch (error) {
      console.error("Failed to delete health record:", error);
      throw error;
    }
  };


  return (
    <HealthContext.Provider
      value={{
        records,
        loading,
        addRecord,
        updateRecord,
        deleteRecord,
        fetchRecords
      }}
    >
      {children}
    </HealthContext.Provider>
  );
};


export const useHealth = () => {
  return useContext(HealthContext);
};