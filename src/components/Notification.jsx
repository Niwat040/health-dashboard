import { useTheme } from "../context/ThemeContext";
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
  const { records, loading } = useHealth();
  const latest = records[records.length - 1];
  const { medications, loading: medicationLoading } = useMedication();
  const { appointments, loading: appointmentLoading } = useAppointment();



  const notifications = [];

  medications
    .filter(item => item.status === "Active")
    .forEach(item => {

      notifications.push({
        id: `medication-${item._id}`,
        title: "Medication Reminder",
        message: `ถึงเวลารับประทาน ${item.name} (${item.dose})`,
        time: item.time,
        type: "Medication",
        icon: <Pill size={22} />,
        color: "bg-purple-100 text-purple-600"
      });

    });

  appointments
    .filter(item => item.status === "Upcoming")
    .forEach(item => {

      notifications.push({
        id: `appointment-${item._id}`,
        title: "Appointment Reminder",
        message: `นัดพบ ${item.doctor} ที่ ${item.place}`,
        time: `${item.date} ${item.time}`,
        type: "Appointment",
        icon: <CalendarDays size={22} />,
        color: "bg-blue-100 text-blue-600"
      });

    });

  if (latest) {

    if (Number(latest.bmi) >= 25) {
      notifications.push({
        id: "bmi",
        title: "BMI Alert",
        message: `ค่า BMI ล่าสุด ${latest.bmi} สูงกว่าเกณฑ์`,
        time: "Latest Record",
        type: "Health",
        icon: <HeartPulse size={22} />,
        color: "bg-orange-100 text-orange-600"
      });
    }


    if (Number(latest.bloodPressure) >= 140) {
      notifications.push({
        id: "blood-pressure",
        title: "Blood Pressure Alert",
        message: `ค่าความดันล่าสุด ${latest.bloodPressure} ควรติดตาม`,
        time: "Latest Record",
        type: "Health",
        icon: <HeartPulse size={22} />,
        color: "bg-red-100 text-red-600"
      });
    }


    if (Number(latest.bloodSugar) >= 126) {
      notifications.push({
        id: "blood-sugar",
        title: "Blood Sugar Alert",
        message: `ระดับน้ำตาลล่าสุด ${latest.bloodSugar} สูงกว่าเกณฑ์`,
        time: "Latest Record",
        type: "Health",
        icon: <HeartPulse size={22} />,
        color: "bg-red-100 text-red-600"
      });
    }


    if (Number(latest.heartRate) > 100) {
      notifications.push({
        id: "heart-rate",
        title: "Heart Rate Alert",
        message: `อัตราการเต้นหัวใจล่าสุด ${latest.heartRate} ครั้ง/นาที สูงกว่าเกณฑ์`,
        time: "Latest Record",
        type: "Health",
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
        กำลังโหลดการแจ้งเตือน...
      </Card>
    );
  }

  return (

    <Card>


      <div className="
        flex
        items-center
        gap-3
        mb-5
      ">


        <div
          className={`p-2 rounded-xl ${darkMode
            ?
            "bg-blue-900 text-blue-300"
            :
            "bg-blue-100 text-blue-600"
            }
`}
        >

          <Bell size={24} />

        </div>



        <SectionTitle
          title="Notifications"
        />


      </div>





      <div className="space-y-4">


        {
          notifications.map(item => (


            <div

              key={item.id}

              className={`flex gap-4 p-4 rounded-xl transition ${darkMode
                ?
                "bg-zinc-800 hover:bg-zinc-700"
                :
                "bg-slate-50 hover:bg-slate-100"
                }
`}

            >



              <div

                className={`
                  w-12
                  h-12
                  rounded-xl
                  flex
                  items-center
                  justify-center
                  ${item.color}
                `}

              >

                {item.icon}


              </div>





              <div className="flex-1">


                <div className="
                  flex
                  justify-between
                  items-start
                  gap-2
                ">


                  <h3 className="font-bold">

                    {item.title}

                  </h3>



                  <Badge

                    className={`${darkMode
                      ?
                      "bg-zinc-700 text-zinc-200"
                      :
                      "bg-slate-200 text-slate-700"
                      }
                   `}
                  >

                    {item.type}

                  </Badge>


                </div>





                <p
                  className={`mt-1 ${darkMode
                    ?
                    "text-gray-300"
                    :
                    "text-gray-600"
                    }
                 `}
                >

                  {item.message}

                </p>



                <p
                  className={`text-sm mt-1 ${darkMode
                    ?
                    "text-gray-500"
                    :
                    "text-gray-400"
                    }
                  `}
                >

                  {item.time}

                </p>



              </div>



            </div>


          ))
        }


      </div>


    </Card>

  );

}