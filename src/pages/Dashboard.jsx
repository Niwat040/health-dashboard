import SummaryCard from "../components/SummaryCard";
import HealthChart from "../components/HealthChart";
import Notification from "../components/Notification";
import TrafficColorCard from "../components/TrafficColorCard";
import MentalHealthCard from "../components/MentalHealthCard";
import RiskFactorCard from "../components/RiskFactorCard";
import RecommendationCard from "../components/RecommendationCard";
import { calculateTrafficColor } from "../utils/pingpongRule";
import { Badge } from "../components/ui";

import {
  Weight,
  HeartPulse,
  Activity,
  Droplets,
  CalendarDays
} from "lucide-react";

import {
  Card,
  SectionTitle,
  StatCard
} from "../components/ui";

import { useHealth } from "../context/HealthContext";




export default function Dashboard() {


  const { records, loading } = useHealth();


  const latest = records[records.length - 1];
  

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">
          Health Dashboard
        </h1>

        <Card>
          กำลังโหลดข้อมูลสุขภาพ...
        </Card>
      </div>
    );
  }


  if (!latest) {

    return (

      <div className="space-y-6">

        <h1 className="text-3xl font-bold">
          Health Dashboard
        </h1>


        <Card className="mt-6">
          ยังไม่มีข้อมูลสุขภาพ กรุณาเพิ่มข้อมูลก่อน
        </Card>


      </div>

    );

  }


    const trafficStatus = calculateTrafficColor(latest);

  let score = 100;

  if (latest.bmi >= 25) score -= 20;

  if (Number(latest.bloodPressure) >= 140)
    score -= 20;

  if (latest.bloodSugar >= 126)
    score -= 20;

  if (latest.heartRate > 100)
    score -= 10;



  let status = "Excellent";


  if (score < 80) {

    status = "Need Attention";

  }


  if (score < 60) {

    status = "Risk";

  }





  return (


    <div className="space-y-6">



      {/* Header */}

      <div className="flex flex-col gap-1">

        <SectionTitle
          title="Health Dashboard"
          subtitle="Monitor your health status and daily progress"
        />

      </div>

      {/* Traffic Color */}

      <TrafficColorCard data={trafficStatus} />





      {/* Summary */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">


        <SummaryCard
          title="Weight"
          value={latest.weight}
          unit="kg"
          icon={<Weight />}
          color="blue"
        />


        <SummaryCard
          title="BMI"
          value={latest.bmi}
          unit=""
          icon={<Activity />}
          color="green"
        />



        <SummaryCard
          title="Blood Pressure"
          value={latest.bloodPressure}
          unit="mmHg"
          icon={<HeartPulse />}
          color="red"
        />



        <SummaryCard
          title="Blood Sugar"
          value={latest.bloodSugar}
          unit="mg/dL"
          icon={<Droplets />}
          color="purple"
        />


      </div>






      {/* Health Score */}

      <Card>


        <div className="
    flex
    justify-between
    items-start
  ">


          <div>

            <h2 className="
        text-xl
        font-bold
      ">
              Health Score
            </h2>


            <p className="
        text-gray-500
        mt-1
      ">
              Overall health performance
            </p>


          </div>



          <Badge
            className={`
        ${score >= 80
                ? "bg-green-100 text-green-700"
                : score >= 60
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-red-100 text-red-700"
              }
      `}
          >

            {status}

          </Badge>


        </div>





        <div className="mt-6">


          <div className="
      flex
      justify-between
      items-end
      mb-3
    ">


            <span className="text-gray-600">
              Health Score
            </span>


            <span className="
        text-3xl
        font-bold
      ">
              {score}
              <span className="
          text-lg
          text-gray-500
        ">
                /100
              </span>
            </span>


          </div>




          <div className="
      w-full
      bg-gray-200
      rounded-full
      h-4
    ">


            <div

              className={`
          h-4
          rounded-full
          ${score >= 80
                  ? "bg-green-500"
                  : score >= 60
                    ? "bg-yellow-500"
                    : "bg-red-500"
                }
        `}

              style={{
                width: `${score}%`
              }}

            />

          </div>



        </div>


      </Card>






      {/* Notification */}

      <Notification />


      {/* Health Analysis */}

      <div className="
       grid
       grid-cols-1
       lg:grid-cols-3
       gap-6
       ">

        <MentalHealthCard />

        <RiskFactorCard />

        <RecommendationCard />

      </div>




      {/* Chart */}

      <HealthChart data={records} />







      {/* Latest Record */}


      <Card className="rounded-2xl shadow p-6">


        <SectionTitle
          title="Latest Health Record"
          className="mb-5"
        />




        <div className="
         grid
         grid-cols-1
         sm:grid-cols-2
         xl:grid-cols-5
         gap-4
         ">


          <StatCard
            title="Date"
            value={new Date(latest.date).toLocaleDateString("th-TH")}
            icon={<CalendarDays size={22} />}
          />


          <StatCard
            title="Blood Sugar"
            value={`${latest.bloodSugar} mg/dL`}
            icon={<Droplets size={22} />}
          />


          <StatCard
            title="BMI"
            value={latest.bmi}
            icon={<Activity size={22} />}
          />


          <StatCard
            title="Blood Pressure"
            value={latest.bloodPressure}
            icon={<HeartPulse size={22} />}
          />


          <StatCard
            title="Heart Rate"
            value={latest.heartRate}
            icon={<HeartPulse size={22} />}
          />


        </div>


      </Card>



    </div>

  );

}