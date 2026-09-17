import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

import {
  Card,
  SectionTitle
} from "../components/ui";

import { useHealth } from "../context/HealthContext";
import HealthColorChart from "../components/HealthColorChart";
import RiskSummaryCard from "../components/RiskSummaryCard";



function HealthChart({
  title,
  data,
  dataKey,
  color
}) {


  return (

    <Card>


      <SectionTitle
        title={title}
      />



      <ResponsiveContainer
        width="100%"
        height={300}
      >

        <LineChart data={data}>


          <CartesianGrid strokeDasharray="3 3" />


          <XAxis dataKey="date" />


          <YAxis />


          <Tooltip />



          <Line

            type="monotone"

            dataKey={dataKey}

            stroke={color}

            strokeWidth={3}

          />


        </LineChart>


      </ResponsiveContainer>


    </Card>

  );

}





export default function Analytics() {

  const { records, loading } = useHealth();

  const chartData = records.map((record) => ({
    ...record,
    date: new Date(record.date).toLocaleDateString("th-TH")
  }));


  if (loading) {
    return (
      <div className="space-y-6">

        <SectionTitle
          title="Health Analytics"
          subtitle="Analyze your health trends and risk patterns"
        />

        <Card>
          กำลังโหลดข้อมูลสุขภาพ...
        </Card>

      </div>
    );
  }


  return (
    <div className="space-y-6">

      <SectionTitle
        title="Health Analytics"
        subtitle="Analyze your health trends and risk patterns"
      />

      <div className="
        grid
        grid-cols-1
        xl:grid-cols-2
        gap-6
      ">
        <HealthColorChart />
        <RiskSummaryCard />
      </div>


      {records.length === 0 ? (

        <Card>
          ยังไม่มีข้อมูลสุขภาพสำหรับวิเคราะห์
        </Card>

      ) : (

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <HealthChart
            title="Weight Trend"
            data={chartData}
            dataKey="weight"
            color="#2563eb"
          />

          <HealthChart
            title="BMI Trend"
            data={chartData}
            dataKey="bmi"
            color="#16a34a"
          />

          <HealthChart
            title="Blood Sugar Trend"
            data={chartData}
            dataKey="bloodSugar"
            color="#dc2626"
          />

          <HealthChart
            title="Heart Rate Trend"
            data={chartData}
            dataKey="heartRate"
            color="#9333ea"
          />

        </div>

      )}

    </div>
  );
}