import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

import { TrendingUp } from "lucide-react";

import {
  Card,
  SectionTitle
} from "./ui";

import { useTheme } from "../context/ThemeContext";


export default function HealthChart({ data }) {


  const { darkMode } = useTheme();



  if (!data || data.length === 0) {

    return (

      <Card>

        No data available to display the chart.

      </Card>

    );

  }

  const chartData = data.map((record) => ({
    date: new Date(record.date).toLocaleDateString("en-GB"),
    weight: Number(record.weight)
  }));

  return (

    <Card>
      <div className="
        flex
        items-center
        gap-3
        mb-5
      ">


        <div

          className={`
            p-2
            rounded-xl

            ${darkMode
              ?
              "bg-blue-900 text-blue-300"
              :
              "bg-blue-100 text-blue-600"
            }

          `}

        >

          <TrendingUp size={24} />

        </div>



        <SectionTitle
          title="Weight Trend"
          subtitle="Track your weight progress"
        />


      </div>





      <ResponsiveContainer
        width="100%"
        height={320}
      >

        <LineChart data={chartData}>


          <CartesianGrid

            strokeDasharray="3 3"

            stroke={
              darkMode
                ?
                "#3f3f46"
                :
                "#d1d5db"
            }

          />



          <XAxis

            dataKey="date"

            stroke={
              darkMode
                ?
                "#d4d4d8"
                :
                "#374151"
            }

          />



          <YAxis

            stroke={
              darkMode
                ?
                "#d4d4d8"
                :
                "#374151"
            }

          />



          <Tooltip

            contentStyle={

              darkMode

                ?

                {
                  backgroundColor: "#18181b",
                  border: "1px solid #3f3f46",
                  color: "#fff"
                }

                :

                {
                  backgroundColor: "#fff"
                }

            }

          />



          <Line
            type="monotone"
            dataKey="weight"
            stroke="#2563eb"
            strokeWidth={3}
            dot={{
              r: 5
            }}
            activeDot={{
              r: 7
            }}
            isAnimationActive={false}
          />


        </LineChart>


      </ResponsiveContainer>



    </Card>

  );

}