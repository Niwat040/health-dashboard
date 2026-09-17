import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";


import { useMentalHealth } from "../context/MentalHealthContext";
import { useTheme } from "../context/ThemeContext";


import {
  Card,
  SectionTitle
} from "./ui";



export default function MentalHealthTrendChart() {

  const { darkMode } = useTheme();

  const {
    mentalRecords,
    loading
  } = useMentalHealth();
  

  if (loading) {
    return null;
  }

  if (mentalRecords.length === 0) {

    return null;

  }

  const chartData =
    [...mentalRecords]
      .reverse()
      .map(record => ({

        date:
          new Date(record.date)
            .toLocaleString("th-TH", {
              day: "2-digit",
              month: "2-digit",
              hour: "2-digit",
              minute: "2-digit"
            }),

        phq9: Number(record.phq9),

        st5: Number(record.st5)

      }));


  return (

    <Card>


      <SectionTitle

        title="Mental Health Trend"

        subtitle="PHQ-9 and ST-5 progress"

      />





      <div className="
        mt-5
        h-[250px]
        md:h-[300px]
      ">


        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <LineChart
            data={chartData}
            margin={{
              top: 10,
              right: 20,
              left: 0,
              bottom: 10
            }}
          >

            <CartesianGrid
              strokeDasharray="3 3"
              stroke={darkMode ? "#3f3f46" : "#e5e7eb"}
            />

            <XAxis
              dataKey="date"
              stroke={darkMode ? "#d4d4d8" : "#64748b"}
              tick={{
                fill: darkMode ? "#d4d4d8" : "#64748b"
              }}
            />

            <YAxis
              stroke={darkMode ? "#d4d4d8" : "#64748b"}
              tick={{
                fill: darkMode ? "#d4d4d8" : "#64748b"
              }}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: darkMode ? "#18181b" : "#ffffff",
                border: darkMode
                  ? "1px solid #3f3f46"
                  : "1px solid #e5e7eb",
                borderRadius: "10px",
                color: darkMode ? "#ffffff" : "#18181b"
              }}
              labelStyle={{
                color: darkMode ? "#ffffff" : "#18181b"
              }}
            />

            <Line
              type="monotone"
              dataKey="phq9"
              stroke="#ef4444"
              strokeWidth={3}
              name="PHQ-9"
              dot={{ r: 5 }}
              activeDot={{ r: 7 }}
              isAnimationActive={false}
            />

            <Line
              type="monotone"
              dataKey="st5"
              stroke="#f59e0b"
              strokeWidth={3}
              name="ST-5"
              dot={{ r: 5 }}
              activeDot={{ r: 7 }}
              isAnimationActive={false}
            />

          </LineChart>
        </ResponsiveContainer>


      </div>



    </Card>

  );

}