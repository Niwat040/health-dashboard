import {
  Card,
  Badge,
  SectionTitle
} from "./ui";


export default function TrafficColorCard({ data }) {

  const healthStatus = data || {
    color: "green",
    label: "ไม่มีข้อมูล",
    level: 0,
    description: "ยังไม่มีข้อมูลสุขภาพ"
  };

  const colorStyle = {
    yellow: {
      card: "bg-yellow-50 border-yellow-400",
      text: "text-yellow-800",
      badge: "bg-yellow-200 text-yellow-800"
    },

    green: {
      card: "bg-green-50 border-green-400",
      text: "text-green-800",
      badge: "bg-green-200 text-green-800"
    },

    orange: {
      card: "bg-orange-50 border-orange-400",
      text: "text-orange-800",
      badge: "bg-orange-200 text-orange-800"
    },

    red: {
      card: "bg-red-50 border-red-400",
      text: "text-red-800",
      badge: "bg-red-200 text-red-800"
    }
  };

  const style = colorStyle[healthStatus.color];



  return (

    <Card
      className={`
        border-l-4
        ${style.card}
      `}
    >


      <SectionTitle
        title="สถานะสุขภาพปัจจุบัน"
      />


      <div className="mt-4 space-y-3">


        <Badge
          className={style.badge}
        >
          {healthStatus.label}
        </Badge>



        <h2
          className={`
            text-3xl
            font-bold
            ${style.text}
          `}
        >

          {healthStatus.label}

        </h2>



        <p
          className={`font-medium${style.text}`}>
          ระดับความเสี่ยง : {healthStatus.level}
        </p>



        <p className="text-gray-700">

          {healthStatus.description}

        </p>


      </div>


    </Card>

  );

}