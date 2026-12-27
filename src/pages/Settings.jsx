import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import {
  getAlertPrefs,
  saveAlertPrefs
} from "../utils/inAppAlertPrefs";
import { field } from "../design/designTokens";

import {
  SectionTitle,
  Card,
  Button,
  ToggleSwitch
} from "../components/ui";

export default function Settings() {
  const { darkMode } = useTheme();
  const { user } = useAuth();
  const { language, changeLanguage, t } = useLanguage();
  const isEn = language === "en";
  const userId = user?.id || user?._id || "";

  const [alertPrefs, setAlertPrefs] = useState(() => getAlertPrefs(userId));

  const updateAlertPref = (patch) => {
    const next = saveAlertPrefs(userId, { ...alertPrefs, ...patch });
    setAlertPrefs(next);
  };

  const [settings, setSettings] = useState({
    notification: true,
    emailAlert: true,
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    setSettings({
      ...settings,
      [e.target.name]: e.target.checked,
    });
  };

  const saveSettings = () => {
    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2000);
  };

  return (
    <div className="space-y-6">

      <SectionTitle
        title={t("settings.title")}
        subtitle={t("settings.subtitle")}
      />

      {/* In-App Alert Schedule (User only) */}
      {user?.role === "user" && (
        <Card>
          <h2 className="text-xl font-bold mb-1">
            {isEn
              ? "In-App Alert Schedule"
              : "ตั้งค่าการแจ้งเตือนในแอป (In-App Alert)"}
          </h2>
          <p className={`text-sm mb-4 ${darkMode ? "text-[#8FA39A]" : "text-slate-500"}`}>
            {isEn
              ? "Popup reminders inside the web app for health logs, PHQ-9/ST-5, and doctor updates."
              : "ตั้งเวลาแจ้งเตือนแบบ Popup ภายในเว็บ สำหรับรอบบันทึกสุขภาพ ประเมินสุขภาพจิต และอัปเดตจากแพทย์"}
          </p>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium">
                  {isEn ? "Enable In-App Popup Alerts" : "เปิดใช้งาน Popup แจ้งเตือนในแอป"}
                </p>
              </div>
              <ToggleSwitch
                name="inAppEnabled"
                checked={alertPrefs.enabled}
                onChange={(e) => updateAlertPref({ enabled: e.target.checked })}
                ariaLabel="Enable In-App Popup Alerts"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-medium">
                  {isEn ? "Daily Reminder Time" : "เวลาแจ้งเตือนประจำวัน"}
                </p>
                <p className={`text-xs ${darkMode ? "text-[#8FA39A]" : "text-slate-500"}`}>
                  {isEn
                    ? "Alert when daily health log has not been recorded yet"
                    : "แจ้งเตือนเมื่อถึงเวลาที่กำหนดและยังไม่ได้บันทึกสุขภาพวันนี้"}
                </p>
              </div>
              <input
                type="time"
                value={alertPrefs.dailyTime}
                onChange={(e) => updateAlertPref({ dailyTime: e.target.value })}
                className={`${field(darkMode)} w-36`}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-medium">
                {isEn ? "Daily Physical Health Reminder" : "แจ้งเตือนรอบบันทึกสุขภาพกาย"}
              </p>
              <ToggleSwitch
                name="physicalReminder"
                checked={alertPrefs.physicalReminder}
                onChange={(e) =>
                  updateAlertPref({ physicalReminder: e.target.checked })
                }
                ariaLabel="Physical Health Reminder"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-medium">
                {isEn ? "PHQ-9 / ST-5 Cycle Reminder (7 days)" : "แจ้งเตือนรอบประเมิน PHQ-9 / ST-5 (ทุก 7 วัน)"}
              </p>
              <ToggleSwitch
                name="mentalReminder"
                checked={alertPrefs.mentalReminder}
                onChange={(e) =>
                  updateAlertPref({ mentalReminder: e.target.checked })
                }
                ariaLabel="Mental Health Reminder"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-medium">
                {isEn ? "Doctor Follow-up & Recommendation Alerts" : "แจ้งเตือน Follow-up และคำแนะนำใหม่จากแพทย์"}
              </p>
              <ToggleSwitch
                name="doctorUpdates"
                checked={alertPrefs.doctorUpdates}
                onChange={(e) =>
                  updateAlertPref({ doctorUpdates: e.target.checked })
                }
                ariaLabel="Doctor Update Alerts"
              />
            </div>
          </div>
        </Card>
      )}

      {/* General Settings */}

      <Card>

        <h2 className="text-xl font-bold mb-4">
          {t("settings.general")}
        </h2>

        <div className="space-y-4">

          {/* Language */}

          <div className="flex justify-between items-center gap-4">

            <div>
              <p className="font-medium">
                {t("settings.language")}
              </p>

              <p className={`text-sm ${
                darkMode
                  ? "text-slate-400"
                  : "text-gray-500"
              }`}>
                {t("settings.languageDescription")}
              </p>
            </div>

            <select
              value={language}
              onChange={(e) => changeLanguage(e.target.value)}
              className={`border rounded-lg px-3 py-2 outline-none ${
                darkMode
                  ? "bg-zinc-800 border-zinc-700 text-white"
                  : "bg-white border-gray-300 text-gray-900"
              }`}
            >
              <option value="th">
                {t("settings.thai")}
              </option>

              <option value="en">
                {t("settings.english")}
              </option>
            </select>

          </div>

          {/* Health Notification */}

          <div className="flex justify-between items-center">

            <div>
              <p className="font-medium">
                {t("settings.notification")}
              </p>

              <p className={`text-sm ${
                darkMode
                  ? "text-slate-400"
                  : "text-gray-500"
              }`}>
                {t("settings.notificationDescription")}
              </p>
            </div>

            <ToggleSwitch
              name="notification"
              checked={settings.notification}
              onChange={handleChange}
              ariaLabel={t("settings.notification")}
            />

          </div>

          {/* Email Alert */}

          <div className="flex justify-between items-center">

            <div>
              <p className="font-medium">
                {t("settings.emailAlert")}
              </p>

              <p className={`text-sm ${
                darkMode
                  ? "text-slate-400"
                  : "text-gray-500"
              }`}>
                {t("settings.emailAlertDescription")}
              </p>
            </div>

            <ToggleSwitch
              name="emailAlert"
              checked={settings.emailAlert}
              onChange={handleChange}
              ariaLabel={t("settings.emailAlert")}
            />

          </div>

        </div>

      </Card>

      {/* Account Settings */}

      <Card>

        <h2 className="text-xl font-bold mb-4">
          {t("settings.account")}
        </h2>

        <Button
          className="bg-red-500 hover:bg-red-600"
        >
          {t("settings.logout")}
        </Button>

      </Card>

      {/* Save Settings */}

      <Button onClick={saveSettings}>
        {t("settings.save")}
      </Button>

      {saved && (
        <p className={
          darkMode
            ? "text-green-400"
            : "text-green-600"
        }>
          ✓ {t("settings.saved")}
        </p>
      )}

    </div>
  );
}