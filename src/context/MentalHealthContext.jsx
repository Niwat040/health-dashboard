import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  getMentalHealthRecords,
  addMentalHealthRecord,
  updateMentalHealthRecord,
  deleteMentalHealthRecord
} from "../services/mentalHealthService";


const MentalHealthContext = createContext();


export function MentalHealthProvider({ children }) {

  const [mentalRecords, setMentalRecords] = useState([]);
  const [loading, setLoading] = useState(true);


  // โหลดข้อมูลจาก MongoDB
  useEffect(() => {

    const loadMentalRecords = async () => {

      try {

        const data = await getMentalHealthRecords();

        setMentalRecords(data);

      } catch (error) {

        console.error(
          "Failed to load mental health records:",
          error
        );

      } finally {

        setLoading(false);

      }

    };

    loadMentalRecords();

  }, []);


  // Add
  const addMentalRecord = async (data) => {

    const newRecord = await addMentalHealthRecord(data);

    setMentalRecords(prev => [
      newRecord,
      ...prev
    ]);

    return newRecord;
  };


  // Update
  const updateMentalRecord = async (id, data) => {

    const updated = await updateMentalHealthRecord(id, data);

    setMentalRecords(prev =>
      prev.map(item =>
        item._id === id
          ? updated
          : item
      )
    );

    return updated;
  };


  // Delete
  const deleteMentalRecord = async (id) => {

    await deleteMentalHealthRecord(id);

    setMentalRecords(prev =>
      prev.filter(item => item._id !== id)
    );

  };


  // ข้อมูลล่าสุด
  const latestMentalRecord =
    mentalRecords.length > 0
      ? mentalRecords[0]
      : null;


  return (

    <MentalHealthContext.Provider
      value={{
        mentalRecords,
        loading,
        addMentalRecord,
        updateMentalRecord,
        deleteMentalRecord,
        latestMentalRecord
      }}
    >

      {children}

    </MentalHealthContext.Provider>

  );

}


export function useMentalHealth() {
  return useContext(MentalHealthContext);
}