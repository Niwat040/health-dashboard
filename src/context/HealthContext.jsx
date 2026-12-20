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
  const [error, setError] = useState(null);

  // ใช้ระบุคำขอปัจจุบัน ป้องกันผลลัพธ์จากคำขอเก่า
  const requestIdRef = useRef(0);

  const fetchRecords = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!token) {
      setRecords([]);
      setError(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const data = await getHealthRecords();

      // ไม่ใช้ผลลัพธ์หากมีคำขอใหม่กว่าแล้ว
      if (requestId !== requestIdRef.current) {
        return;
      }

      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      if (requestId === requestIdRef.current) {
        console.error("Failed to fetch health records:", err);
        setRecords([]);
        setError(err.response?.data?.message || "ไม่สามารถโหลดข้อมูลสุขภาพได้");
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [token]);

  useEffect(() => {
    // ยกเลิกผลลัพธ์จากคำขอที่เริ่มก่อน Token เปลี่ยน
    requestIdRef.current += 1;

    // ล้างข้อมูลเดิมทันทีเมื่อเปลี่ยนบัญชี
    setRecords([]);

    if (!token) {
      setLoading(false);
      return;
    }

    fetchRecords();

    return () => {
      requestIdRef.current += 1;
    };
  }, [token, fetchRecords]);

  const addRecord = async (record) => {
    if (!token) {
      throw new Error("Please log in to add a health record.");
    }

    const newRecord = await createHealthRecord(record);

    setRecords((prev) => [...prev, newRecord]);

    return newRecord;
  };

  const updateRecord = async (id, updatedData) => {
    if (!token) {
      throw new Error("Please log in to update a health record.");
    }

    const updatedRecord = await updateHealthRecord(id, updatedData);

    setRecords((prev) =>
      prev.map((record) =>
        record._id === id ? updatedRecord : record
      )
    );

    return updatedRecord;
  };

  const deleteRecord = async (id) => {
    if (!token) {
      throw new Error("Please log in to delete a health record.");
    }

    await deleteHealthRecord(id);

    setRecords((prev) =>
      prev.filter((record) => record._id !== id)
    );
  };

  return (
    <HealthContext.Provider
      value={{
        records,
        loading,
        error,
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