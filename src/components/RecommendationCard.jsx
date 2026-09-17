import { useTheme } from "../context/ThemeContext";
import { useHealth } from "../context/HealthContext";

import {
  Card,
  Badge,
  SectionTitle
} from "./ui";


export default function RecommendationCard() {

  const { darkMode } = useTheme();
  const { records, loading } = useHealth();


  if (loading) {
    return (
      <Card>
        กำลังโหลดคำแนะนำสุขภาพ...
      </Card>
    );
  }

  if (records.length === 0) {
    return (
      <Card>
        ยังไม่มีข้อมูลสุขภาพ
      </Card>
    );
  }

  const latest = records[records.length - 1];

  const recommendations = [];

  if (latest.bmi >= 25) {
    recommendations.push(
      "ควบคุมอาหารและออกกำลังกายเพื่อลด BMI"
    );
  }

  if (Number(latest.bloodPressure) >= 140) {
    recommendations.push(
      "ติดตามค่าความดันโลหิตอย่างสม่ำเสมอ"
    );
  }

  if (latest.bloodSugar >= 126) {
    recommendations.push(
      "ลดอาหารหวานและควบคุมระดับน้ำตาล"
    );
  }

  if (latest.heartRate > 100) {
    recommendations.push(
      "พักผ่อนให้เพียงพอและติดตามอัตราการเต้นของหัวใจ"
    );
  }

  if (recommendations.length === 0) {
    recommendations.push(
      "รักษาพฤติกรรมสุขภาพที่ดีและติดตามข้อมูลอย่างต่อเนื่อง"
    );
  }



  return (

    <Card>


      <SectionTitle
        title="Health Recommendation"
      />



      <div className="mt-4">

        <Badge

          className={`${darkMode
            ?
            "bg-green-900 text-green-300"
            :
            "bg-green-100 text-green-700"
            }
          `}

        >
          Healthy Tips
        </Badge>


      </div>




      <ul
        className="
          mt-5
          space-y-3
        "
      >

        {
          recommendations.map((item, index) => (

            <li

              key={index}

              className={`flex items-center gap-3 rounded-lg p-3 ${darkMode
                ?
                "bg-zinc-800 text-slate-200"
                :
                "bg-slate-50 text-slate-700"
                }
              `}
            >

              <span

                className={`flex items-center justify-center w-6 h-6 rounded-full font-bold ${darkMode
                  ?
                  "bg-green-900 text-green-300"
                  :
                  "bg-green-100 text-green-600"
                  }
                `}
              >
                ✓
              </span>


              <span>
                {item}
              </span>


            </li>

          ))
        }


      </ul>


    </Card>

  );

}