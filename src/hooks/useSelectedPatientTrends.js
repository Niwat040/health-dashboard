import { useEffect, useState } from "react";
import {
  getPatientHealthRecords,
  getPatientMentalHealth
} from "../services/doctorService";

// โหลดแนวโน้มสุขภาพกายและสุขภาพจิตของผู้ป่วยที่เลือก 1 รายเท่านั้น (ลด N+1)
export default function useSelectedPatientTrends(patientId) {
  const [healthRecords, setHealthRecords] = useState([]);
  const [mentalRecords, setMentalRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!patientId) {
      return;
    }

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");

      const [healthRes, mentalRes] = await Promise.allSettled([
        getPatientHealthRecords(patientId, { limit: 100 }),
        getPatientMentalHealth(patientId, { limit: 100 })
      ]);

      if (cancelled) return;

      if (healthRes.status === "fulfilled") {
        setHealthRecords(
          Array.isArray(healthRes.value?.records) ? healthRes.value.records : []
        );
      } else {
        setHealthRecords([]);
      }

      if (mentalRes.status === "fulfilled") {
        setMentalRecords(
          Array.isArray(mentalRes.value?.records) ? mentalRes.value.records : []
        );
      } else {
        setMentalRecords([]);
      }

      if (healthRes.status !== "fulfilled" && mentalRes.status !== "fulfilled") {
        setError(
          healthRes.reason?.response?.data?.message ||
            "Unable to load patient health trends"
        );
      }

      setLoading(false);
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [patientId]);

  if (!patientId) {
    return {
      healthRecords: [],
      mentalRecords: [],
      loading: false,
      error: ""
    };
  }

  return {
    healthRecords,
    mentalRecords,
    loading,
    error
  };
}
