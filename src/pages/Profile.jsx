import { useState } from "react";
import { useHealth } from "../context/HealthContext";
import { useTheme } from "../context/ThemeContext";

import {
  SectionTitle,
  Card,
  Button,
  Input
} from "../components/ui";


export default function Profile() {

  const { darkMode } = useTheme();


  const { records } = useHealth();


  const latest =
    records[records.length - 1];



  const [profile, setProfile] = useState({

    name: "Niwat",

    age: 25,

    gender: "Male",

    email: "user@email.com",

    phone: "000-000-0000",

  });



  const [saved, setSaved] = useState(false);



  const handleChange = (e) => {

    setProfile({

      ...profile,

      [e.target.name]: e.target.value,

    });

  };



  const handleSave = () => {

    setSaved(true);


    setTimeout(() => {

      setSaved(false);

    }, 2000);

  };



  return (

    <div className="space-y-6">


      <SectionTitle
        title="Profile"
        subtitle="Manage your personal information"
      />




      {/* Profile Card */}

      <Card >


        <div className="flex items-center gap-4 mb-6">


          <div
            className={`
            w-20
            h-20
            rounded-full
            flex
            items-center
            justify-center
            text-4xl
            ${darkMode
                ? "bg-blue-900"
                : "bg-blue-100"
              }
                `}
          >
            👤
          </div>



          <div>

            <h2 className="text-xl font-bold">

              {profile.name}

            </h2>


            <p
              className={
                darkMode
                  ? "text-slate-400"
                  : "text-gray-500"
              }
            >
              Personal Health User
            </p>

          </div>


        </div>




        <h3 className="text-lg font-bold mb-4">
          Personal Information
        </h3>



        <div className="grid md:grid-cols-2 gap-4">


          <Input
            name="name"
            value={profile.name}
            onChange={handleChange}
            placeholder="Name"
          />



          <Input
            name="age"
            type="number"
            value={profile.age}
            onChange={handleChange}
            placeholder="Age"
          />



          <Input
            name="gender"
            value={profile.gender}
            onChange={handleChange}
            placeholder="Gender"
          />


          <Input
            name="email"
            value={profile.email}
            onChange={handleChange}
            placeholder="Email"
          />



          <Input
            name="phone"
            value={profile.phone}
            onChange={handleChange}
            placeholder="Phone"
          />


        </div>





        <Button

          onClick={handleSave}

          className="mt-6 "

        >

          Save Profile

        </Button>



        {saved && (
          <p
            className={`mt-3 ${darkMode
              ? "text-green-400"
              : "text-green-600"
              }`}
          >
            ✓ Profile saved successfully
          </p>
        )}



      </Card>





      {/* Health Summary */}


      <Card>


        <h3 className="text-lg font-bold mb-4">

          Health Summary

        </h3>



        {latest ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              ["Weight", `${latest.weight} kg`],
              ["BMI", latest.bmi],
              ["Heart Rate", latest.heartRate],
              ["Blood Pressure", latest.bloodPressure]
            ].map(([label, value]) => (
              <div
                key={label}
                className={`
          rounded-xl
          p-4
          ${darkMode
                    ? "bg-zinc-800 text-white"
                    : "bg-blue-50 text-zinc-900"
                  }
        `}
              >
                <p
                  className={
                    darkMode
                      ? "text-slate-300"
                      : "text-slate-600"
                  }
                >
                  {label}
                </p>

                <p className="text-2xl font-bold mt-1">
                  {value}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p
            className={
              darkMode
                ? "text-slate-400"
                : "text-gray-500"
            }
          >
            No health records available
          </p>
        )}



      </Card>



    </div>

  );

}