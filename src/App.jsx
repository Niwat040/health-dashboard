import AppRoutes from "./routes/AppRoutes";
import ErrorBoundary from "./components/ErrorBoundary";

import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";

import { BrowserRouter } from "react-router-dom";

// Provider ข้อมูลสุขภาพ (Health/Medical/Medication/Appointment/MentalHealth)
// ย้ายไปอยู่ใน PatientDataProviders และถูกใช้งานเฉพาะพื้นที่ของ Patient เท่านั้น
function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <ThemeProvider>
          <ErrorBoundary>
            <AuthProvider>
              <AppRoutes />
            </AuthProvider>
          </ErrorBoundary>
        </ThemeProvider>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
