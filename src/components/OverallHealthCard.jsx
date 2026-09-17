import { calculateTrafficColor } from "../utils/pingpongRule";
import { calculateMentalLevel } from "../utils/mentalHealthRule";
import { calculateOverallHealth } from "../utils/overallHealthRule";

import { useHealth } from "../context/HealthContext";
import { useMentalHealth } from "../context/MentalHealthContext";
import { Card } from "../components/ui";


export default function OverallHealthCard() {


  const { records } = useHealth();

  const {
    latestMentalRecord
  } = useMentalHealth();



  if(records.length === 0){

    return null;

  }



  const latest =
    records[records.length - 1];



  const physical =
    calculateTrafficColor(latest);



  const mental =
    latestMentalRecord
    ?
    calculateMentalLevel(latestMentalRecord)
    :
    {
      color:"green"
    };



  const overall =
    calculateOverallHealth(
      physical,
      mental
    );



  const colorStyle = {

    green:
    "bg-green-100 text-green-700",

    yellow:
    "bg-yellow-100 text-yellow-700",

    orange:
    "bg-orange-100 text-orange-700",

    red:
    "bg-red-100 text-red-700"

  };




  return (

    <Card >


      <h2 className="
        text-xl
        font-bold
      ">
        Overall Health Status
      </h2>



      <div className={`
        mt-4
        p-5
        rounded-xl
        ${colorStyle[overall.color]}
      `}>


        <p className="
          text-2xl
          font-bold
        ">

          {overall.label}

        </p>


        <p className="mt-2">

          {overall.description}

        </p>


      </div>




      <div className="
        mt-5
        grid
        grid-cols-2
        gap-4
      ">


        <div className="
          bg-slate-50
          rounded-lg
          p-3
        ">

          <p className="text-sm text-slate-500">
            Physical Health
          </p>

          <p className="font-bold">
            {physical.label}
          </p>

        </div>



        <div className="
          bg-slate-50
          rounded-lg
          p-3
        ">

          <p className="text-sm text-slate-500">
            Mental Health
          </p>

          <p className="font-bold">
            {mental.level}
          </p>

        </div>



      </div>



    </Card>

  );

}