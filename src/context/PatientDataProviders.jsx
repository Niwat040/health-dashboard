import { HealthProvider } from "./HealthContext";
import { MedicalProvider } from "./MedicalContext";
import { MedicationProvider } from "./MedicationContext";
import { AppointmentProvider } from "./AppointmentContext";
import { MentalHealthProvider } from "./MentalHealthContext";
import { InAppAlertProvider } from "./InAppAlertContext";
import InAppAlertPopup from "../components/user/InAppAlertPopup";

// รวม Provider ข้อมูลสุขภาพส่วนตัว (Patient) ไว้ที่เดียว
// ใช้ครอบเฉพาะ subtree ของ Patient เท่านั้น เพื่อไม่ให้ Doctor/Admin
// ยิง API สุขภาพส่วนตัวแล้วได้ 403
export default function PatientDataProviders({ children }) {
  return (
    <HealthProvider>
      <MedicalProvider>
        <MedicationProvider>
          <AppointmentProvider>
            <MentalHealthProvider>
              <InAppAlertProvider>
                {children}
                <InAppAlertPopup />
              </InAppAlertProvider>
            </MentalHealthProvider>
          </AppointmentProvider>
        </MedicationProvider>
      </MedicalProvider>
    </HealthProvider>
  );
}
