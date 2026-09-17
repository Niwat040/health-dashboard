import { useHealth } from "../context/HealthContext";


import {
  Card,
  Badge,
  SectionTitle
} from "./ui";



export default function RiskSummaryCard() {


  const { records, loading } = useHealth();

  if (loading) {
    return (
      <Card>
        กำลังโหลดข้อมูลความเสี่ยง...
      </Card>
    );
  }


  if (records.length === 0) {

    return null;

  }



  const latest =
    records[records.length - 1];



  const risks = [];



  // BMI

  if (latest.bmi >= 30) {

    risks.push(
      "BMI อยู่ในระดับเสี่ยงสูง"
    );

  }

  else if (latest.bmi >= 25) {

    risks.push(
      "BMI สูงกว่าเกณฑ์"
    );

  }




  // Blood Pressure

  const bp =
    Number(latest.bloodPressure);



  if (bp >= 160) {

    risks.push(
      "ความดันโลหิตสูงมาก"
    );

  }

  else if (bp >= 140) {

    risks.push(
      "ควรติดตามความดันโลหิต"
    );

  }





  // Blood Sugar

  if (latest.bloodSugar >= 126) {

    risks.push(
      "ระดับน้ำตาลในเลือดสูง"
    );

  }

  else if (latest.bloodSugar >= 100) {

    risks.push(
      "ควรควบคุมระดับน้ำตาล"
    );

  }





  // Heart Rate

  if (latest.heartRate > 100) {

    risks.push(
      "อัตราการเต้นหัวใจสูง"
    );

  }







  return (

    <Card>



      <div className="
        flex
        justify-between
        items-start
      ">


        <SectionTitle
          title="Risk Summary"
          subtitle="Current health risk factors"
        />



        <Badge

          className={`
            ${risks.length === 0

              ? "bg-green-100 text-green-700"

              : "bg-red-100 text-red-700"
            }
          `}

        >

          {
            risks.length === 0
              ? "Low Risk"
              : "Attention"
          }

        </Badge>


      </div>







      {

        risks.length === 0

          ?


          (

            <p className="
            mt-5
            rounded-xl
            bg-green-50
            p-4
            text-green-700
          ">

              ไม่พบปัจจัยเสี่ยงที่สำคัญ

            </p>

          )


          :


          (

            <ul className="
            mt-5
            space-y-3
          ">


              {
                risks.map((risk, index) => (


                  <li

                    key={index}

                    className="
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    bg-red-50
                    p-3
                    text-slate-700
                  "

                  >


                    <span
                      className="
                      text-red-500
                      text-lg
                    "
                    >
                      ●
                    </span>


                    {risk}


                  </li>


                ))
              }


            </ul>


          )

      }




    </Card>

  );

}