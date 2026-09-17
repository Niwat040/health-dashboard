import { useState } from "react";
import { useTheme } from "../context/ThemeContext";

import {
  SectionTitle,
  Card,
  Button
} from "../components/ui";


export default function Settings() {

  const { darkMode, toggleTheme } = useTheme();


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
        title="Settings"
        subtitle="Manage your application preferences"
      />




      {/* General Settings */}

      <Card>


        <h2 className="text-xl font-bold mb-4">

          General Settings

        </h2>



        <div className="space-y-4">



          <div className="flex justify-between items-center">


            <div>

              <p className="font-medium">

                Health Notification

              </p>


              <p
                className={`text-sm ${darkMode
                  ? "text-slate-400"
                  : "text-gray-500"
                  }`}
              >

                แจ้งเตือนสุขภาพและการติดตามผล

              </p>

            </div>



            <input

              type="checkbox"

              name="notification"

              checked={settings.notification}

              onChange={handleChange}

              className="w-5 h-5"

            />


          </div>





          <div className="flex justify-between items-center">


            <div>

              <p className="font-medium">

                Email Alert

              </p>


              <p className="text-gray-500 text-sm">

                รับการแจ้งเตือนผ่าน Email

              </p>

            </div>



            <input

              type="checkbox"

              name="emailAlert"

              checked={settings.emailAlert}

              onChange={handleChange}

              className="w-5 h-5"

            />


          </div>





          <div className="flex justify-between items-center">
            <div>
              <p className="font-medium">
                Dark Mode
              </p>

              <p
                className={`text-sm ${darkMode
                  ? "text-slate-400"
                  : "text-gray-500"
                  }`}
              >
                เปลี่ยนรูปแบบหน้าจอ
              </p>
            </div>

            <input
              type="checkbox"
              checked={darkMode}
              onChange={toggleTheme}
              className="w-5 h-5 accent-blue-600"
            />
          </div>


        </div>



      </Card>





      {/* Account Settings */}


      <Card >


        <h2 className="text-xl font-bold mb-4">

          Account Settings

        </h2>



        <Button
          className="bg-red-500 hover:bg-red-600"
        >
          Logout
        </Button>


      </Card>





      <Button
        onClick={saveSettings}
      >
        Save Settings
      </Button>




      {

        saved &&

        <p
          className={
            darkMode
              ? "text-green-400"
              : "text-green-600"
          }
        >
          ✓ Settings saved
        </p>

      }



    </div>

  );

}