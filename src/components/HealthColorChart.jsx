import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from "recharts";


import { useHealth } from "../context/HealthContext";
import { calculateTrafficColor } from "../utils/pingpongRule";


import {
  Card,
  SectionTitle
} from "./ui";



export default function HealthColorChart() {

  const { records, loading } = useHealth();



  if (loading) {
    return (
      <Card>
        กำลังโหลดข้อมูล Health Color...
      </Card>
    );
  }

  if (records.length === 0) {
    return (
      <Card>
        ยังไม่มีข้อมูล Health Color
      </Card>
    );
  }




  const colorCount = {

    green: 0,
    yellow: 0,
    orange: 0,
    red: 0

  };




  records.forEach(record => {


    const result =
      calculateTrafficColor(record);


    if (colorCount[result.color] !== undefined) {
      colorCount[result.color]++;
    }


  });





  const data = [

    {
      name: "สีเขียว",
      value: colorCount.green,
      color: "#22c55e"
    },

    {
      name: "สีเหลือง",
      value: colorCount.yellow,
      color: "#eab308"
    },

    {
      name: "สีส้ม",
      value: colorCount.orange,
      color: "#f97316"
    },

    {
      name: "สีแดง",
      value: colorCount.red,
      color: "#ef4444"
    }

  ];





  return (

    <Card>


      <SectionTitle
        title="Health Color History"
        subtitle="Pingpong 7 Colors Health Status"
      />





      <div className="
        mt-5
        w-full
        h-[300px]
      ">


        <ResponsiveContainer
          width="100%"
          height="100%"
        >


          <PieChart>


            <Pie

              data={data}

              dataKey="value"

              nameKey="name"

              cx="50%"

              cy="50%"

              outerRadius={100}

              label

            >


              {
                data.map(
                  (item, index) => (

                    <Cell

                      key={index}

                      fill={item.color}

                    />

                  )
                )
              }


            </Pie>


            <Tooltip />


          </PieChart>


        </ResponsiveContainer>


      </div>




    </Card>

  );

}