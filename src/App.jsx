import AppRoutes from "./routes/AppRoutes";

import { AuthProvider } from "./context/AuthContext";
import { HealthProvider } from "./context/HealthContext";
import { MedicalProvider } from "./context/MedicalContext";
import { MedicationProvider } from "./context/MedicationContext";
import { AppointmentProvider } from "./context/AppointmentContext";
import { MentalHealthProvider } from "./context/MentalHealthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { BrowserRouter } from "react-router-dom";


function App(){

  return (

     <BrowserRouter>

      <ThemeProvider>

        <AuthProvider>

          <HealthProvider>

            <MedicalProvider>

              <MedicationProvider>

                <AppointmentProvider>

                  <MentalHealthProvider>

                    <AppRoutes />

                  </MentalHealthProvider>

                </AppointmentProvider>

              </MedicationProvider>

            </MedicalProvider>

          </HealthProvider>

        </AuthProvider>

      </ThemeProvider>

    </BrowserRouter>


  );

}


export default App;