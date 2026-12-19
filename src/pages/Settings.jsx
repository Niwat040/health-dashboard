import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";

import {
  SectionTitle,
  Card,
  Button,
  ToggleSwitch
} from "../components/ui";

export default function Settings() {
  const { darkMode } = useTheme();

  const { language, changeLanguage, t } = useLanguage();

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