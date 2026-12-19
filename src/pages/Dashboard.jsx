import SummaryCard from "../components/SummaryCard";
import HealthChart from "../components/HealthChart";
import Notification from "../components/Notification";
import TrafficColorCard from "../components/TrafficColorCard";
import MentalHealthCard from "../components/MentalHealthCard";
import RiskFactorCard from "../components/RiskFactorCard";
import RecommendationCard from "../components/RecommendationCard";
import { calculateTrafficColor } from "../utils/pingpongRule";
import { Badge } from "../components/ui";
import { useLanguage } from "../context/LanguageContext";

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

  const { t } = useLanguage();


  const latest = records[records.length - 1];


  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">
          {t("dashboard.title")}
        </h1>

        <Card>
          {t("dashboard.loading")}
        </Card>
      </div>
    );
  }


  if (!latest) {

    return (

      <div className="space-y-6">

        <h1 className="text-3xl font-bold">
          {t("dashboard.title")}
        </h1>


        <Card className="mt-6">
          {t("dashboard.empty")}
        </Card>


      </div>

    );

  }


  const trafficStatus = calculateTrafficColor(latest);

  // Health Score เป็นคะแนนแยกจากผลประเมินปิงปองจราจรชีวิต 7 สี
  // ไม่ใช้ค่าความดันเดิมเพียงค่าเดียว และไม่สมมติว่าน้ำตาลเป็น FBS
  let score = 100;

  if (Number.isFinite(Number(latest.bmi)) && Number(latest.bmi) >= 25) {
    score -= 20;
  }

  const hasConfirmedFBS =
    latest.bloodSugarType === "FBS" &&
    latest.bloodSugar !== null &&
    latest.bloodSugar !== undefined &&
    latest.bloodSugar !== "" &&
    Number.isFinite(Number(latest.bloodSugar)) &&
    Number(latest.bloodSugar) >= 0;

  if (hasConfirmedFBS && Number(latest.bloodSugar) >= 126) {
    score -= 20;
  }

  const hasCompleteBloodPressure =
    latest.systolicBP !== null &&
    latest.systolicBP !== undefined &&
    latest.systolicBP !== "" &&
    latest.diastolicBP !== null &&
    latest.diastolicBP !== undefined &&
    latest.diastolicBP !== "" &&
    Number.isFinite(Number(latest.systolicBP)) &&
    Number.isFinite(Number(latest.diastolicBP)) &&
    Number(latest.systolicBP) > 0 &&
    Number(latest.diastolicBP) > 0;

  if (
    hasCompleteBloodPressure &&
    (Number(latest.systolicBP) >= 140 ||
      Number(latest.diastolicBP) >= 90)
  ) {
    score -= 20;
  }

  if (
    latest.heartRate !== null &&
    latest.heartRate !== undefined &&
    latest.heartRate !== "" &&
    Number.isFinite(Number(latest.heartRate)) &&
    Number(latest.heartRate) > 100
  ) {
    score -= 10;
  }

  score = Math.max(0, score);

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
          title={t("dashboard.title")}
          subtitle={t("dashboard.description")}
        />

      </div>

      {/* Traffic Color */}

      <TrafficColorCard data={trafficStatus} />





      {/* Summary */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">


        <SummaryCard
          title={t("dashboard.weight")}
          value={latest.weight}
          unit="kg"
          icon={<Weight />}
          color="blue"
        />


        <SummaryCard
          title={t("dashboard.bmi")}
          value={latest.bmi}
          unit=""
          icon={<Activity />}
          color="green"
        />



        <SummaryCard
          title={t("dashboard.bloodPressure")}
          value={latest.bloodPressure}
          unit="mmHg"
          icon={<HeartPulse />}
          color="red"
        />



        <SummaryCard
          title={t("dashboard.bloodSugar")}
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
              {t("dashboard.healthScore")}
            </h2>


            <p className="
        text-gray-500
        mt-1
      ">
              {t("dashboard.overallPerformance")}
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

            {score >= 80
              ? t("dashboard.excellent")
              : score >= 60
                ? t("dashboard.needAttention")
                : t("dashboard.risk")}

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
              {t("dashboard.healthScore")}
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
          title={t("dashboard.latestRecord")}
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
            title={t("dashboard.date")}
            value={new Date(latest.date).toLocaleDateString("en-GB")}
            icon={<CalendarDays size={22} />}
          />


          <StatCard
            title={t("dashboard.bloodSugar")}
            value={`${latest.bloodSugar} mg/dL`}
            icon={<Droplets size={22} />}
          />


          <StatCard
            title={t("dashboard.bmi")}
            value={latest.bmi}
            icon={<Activity size={22} />}
          />


          <StatCard
            title={t("dashboard.bloodPressure")}
            value={latest.bloodPressure}
            icon={<HeartPulse size={22} />}
          />


          <StatCard
            title={t("dashboard.heartRate")}
            value={latest.heartRate}
            icon={<HeartPulse size={22} />}
          />


        </div>


      </Card>



    </div>

  );

}