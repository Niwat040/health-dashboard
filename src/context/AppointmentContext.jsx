import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  getAppointments,
  addAppointment as addAppointmentAPI,
  updateAppointment as updateAppointmentAPI,
  deleteAppointment as deleteAppointmentAPI
} from "../services/appointmentService";


const AppointmentContext = createContext();


export function AppointmentProvider({ children }) {

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {

    const loadAppointments = async () => {

      try {

        const data = await getAppointments();

        setAppointments(data);

      } catch (error) {

        console.error("Failed to load appointments:", error);

      } finally {

        setLoading(false);

      }

    };

    loadAppointments();

  }, []);


  const addAppointment = async (appointment) => {

    const newAppointment =
      await addAppointmentAPI(appointment);

    setAppointments(prev => [
      ...prev,
      newAppointment
    ]);

    return newAppointment;
  };


  const updateAppointment = async (id, appointment) => {

    const updated =
      await updateAppointmentAPI(id, appointment);

    setAppointments(prev =>
      prev.map(item =>
        item._id === id
          ? updated
          : item
      )
    );

    return updated;
  };


  const deleteAppointment = async (id) => {

    await deleteAppointmentAPI(id);

    setAppointments(prev =>
      prev.filter(item => item._id !== id)
    );

  };


  return (

    <AppointmentContext.Provider
      value={{
        appointments,
        loading,
        addAppointment,
        updateAppointment,
        deleteAppointment
      }}
    >

      {children}

    </AppointmentContext.Provider>

  );

}


export function useAppointment() {
  return useContext(AppointmentContext);
}