import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { useHealth } from "../context/HealthContext";
import { useMedication } from "../context/MedicationContext";
import { useAppointment } from "../context/AppointmentContext";

import {
  Bell,
  Pill,
  CalendarDays,
  HeartPulse
} from "lucide-react";

import {
  Card,
  Badge,
  SectionTitle
} from "./ui";

export default function Notification() {
  const { darkMode } = useTheme();
  const { t } = useLanguage();

  const { records, loading } = useHealth();
  const latest = records[records.length - 1];

  const {
    medications,
    loading: medicationLoading
  } = useMedication();

  const {
    appointments,
    loading: appointmentLoading
  } = useAppointment();

  const notifications = [];

  medications
    .filter(item => item.status === "Active")
    .forEach(item => {
      notifications.push({
        id: `medication-${item._id}`,
        title: t("notifications.medicationReminder"),
        message: `${t("notifications.medicationMessage")} ${item.name} (${item.dose})`,
        time: item.time,
        type: t("notifications.medication"),
        icon: <Pill size={22} />,
        color: "bg-purple-100 text-purple-600"
      });
    });

  appointments
    .filter(item => item.status === "Upcoming")
    .forEach(item => {
      notifications.push({
        id: `appointment-${item._id}`,
        title: t("notifications.appointmentReminder"),
        message: `${t("notifications.appointmentMessage")} ${item.doctor} ${t("notifications.appointmentAt")} ${item.place}`,
        time: `${item.date} ${item.time}`,
        type: t("notifications.appointment"),
        icon: <CalendarDays size={22} />,
        color: "bg-blue-100 text-blue-600"
      });
    });

  if (latest) {
    if (Number(latest.bmi) >= 25) {
      notifications.push({
        id: "bmi",
        title: t("notifications.bmiAlert"),
        message: `${t("notifications.bmiMessage")} ${latest.bmi} — ${t("notifications.aboveThreshold")}`,
        time: t("notifications.latestRecord"),
        type: t("notifications.health"),
        icon: <HeartPulse size={22} />,
        color: "bg-orange-100 text-orange-600"
      });
    }

    if (Number(latest.bloodPressure) >= 140) {
      notifications.push({
        id: "blood-pressure",
        title: t("notifications.bloodPressureAlert"),
        message: `${t("notifications.bloodPressureMessage")} ${latest.bloodPressure} — ${t("notifications.monitoringRecommended")}`,
        time: t("notifications.latestRecord"),
        type: t("notifications.health"),
        icon: <HeartPulse size={22} />,
        color: "bg-red-100 text-red-600"
      });
    }

    if (Number(latest.bloodSugar) >= 126) {
      notifications.push({
        id: "blood-sugar",
        title: t("notifications.bloodSugarAlert"),
        message: `${t("notifications.bloodSugarMessage")} ${latest.bloodSugar} — ${t("notifications.aboveThreshold")}`,
        time: t("notifications.latestRecord"),
        type: t("notifications.health"),
        icon: <HeartPulse size={22} />,
        color: "bg-red-100 text-red-600"
      });
    }

    if (Number(latest.heartRate) > 100) {
      notifications.push({
        id: "heart-rate",
        title: t("notifications.heartRateAlert"),
        message: `${t("notifications.heartRateMessage")} ${latest.heartRate} ${t("notifications.heartRateUnit")} — ${t("notifications.aboveThreshold")}`,
        time: t("notifications.latestRecord"),
        type: t("notifications.health"),
        icon: <HeartPulse size={22} />,
        color: "bg-red-100 text-red-600"
      });
    }
  }

  if (
    loading ||
    medicationLoading ||
    appointmentLoading
  ) {
    return (
      <Card>
        {t("notifications.loading")}
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-center gap-3 mb-5">
        <div
          className={`p-2 rounded-xl ${
            darkMode
              ? "bg-blue-900 text-blue-300"
              : "bg-blue-100 text-blue-600"
          }`}
        >
          <Bell size={24} />
        </div>

        <SectionTitle title={t("notifications.title")} />
      </div>

      <div className="space-y-4">
        {notifications.map(item => (
          <div
            key={item.id}
            className={`flex gap-4 p-4 rounded-xl transition ${
              darkMode
                ? "bg-zinc-800 hover:bg-zinc-700"
                : "bg-slate-50 hover:bg-slate-100"
            }`}
          >
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.color}`}
            >
              {item.icon}
            </div>

            <div className="flex-1">
              <div className="flex justify-between items-start gap-2">
                <h3 className="font-bold">
                  {item.title}
                </h3>

                <Badge
                  className={`${
                    darkMode
                      ? "bg-zinc-700 text-zinc-200"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {item.type}
                </Badge>
              </div>

              <p
                className={`mt-1 ${
                  darkMode
                    ? "text-gray-300"
                    : "text-gray-600"
                }`}
              >
                {item.message}
              </p>

              <p
                className={`text-sm mt-1 ${
                  darkMode
                    ? "text-gray-500"
                    : "text-gray-400"
                }`}
              >
                {item.time}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}