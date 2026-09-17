import { useTheme } from "../context/ThemeContext";
import { useHealth } from "../context/HealthContext";

import {
  Card,
  Badge,
  SectionTitle
} from "./ui";


export default function RiskFactorCard() {

  const { darkMode } = useTheme();
  const { records, loading } = useHealth();


  if (loading) {
    return (
      <Card>
        กำลังโหลดข้อมูลความเสี่ยง...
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

  const riskFactors = [];

  if (latest.bmi >= 25) {
    riskFactors.push("BMI สูงกว่าเกณฑ์");
  }

  if (Number(latest.bloodPressure) >= 140) {
    riskFactors.push("ความดันโลหิตสูง");
  }

  if (latest.bloodSugar >= 126) {
    riskFactors.push("ระดับน้ำตาลในเลือดสูง");
  }

  if (latest.heartRate > 100) {
    riskFactors.push("อัตราการเต้นของหัวใจสูง");
  }



  return (

    <Card>


      <SectionTitle
        title="Risk Factors"
      />



      <div className="mt-4">

        <Badge
          className={`${riskFactors.length === 0
              ? darkMode
                ? "bg-green-900 text-green-300"
                : "bg-green-100 text-green-700"
              : darkMode
                ? "bg-red-900 text-red-300"
                : "bg-red-100 text-red-700"
            }`}
        >
          {riskFactors.length === 0 ? "Low Risk" : "Attention"}
        </Badge>


      </div>




      <ul
        className="
          mt-5
          space-y-3
        "
      >

        {
          riskFactors.map((item, index) => (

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
                className="
                  text-red-500
                  text-lg
                "
              >
                ●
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