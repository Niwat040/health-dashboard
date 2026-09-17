import { useState } from "react";
import { useHealth } from "../context/HealthContext";
import { askAI } from "../services/aiService";
import { useMentalHealth } from "../context/MentalHealthContext";
import { calculateTrafficColor } from "../utils/pingpongRule";
import { calculateMentalLevel } from "../utils/mentalHealthRule";
import ChatMessage from "../components/ChatMessage";
import { useTheme } from "../context/ThemeContext";

import {
  Card,
  SectionTitle,
  Input,
  Button,
  Badge,
  Loading
} from "../components/ui";

export default function AIAssistant() {

  const { darkMode } = useTheme();

  const { records } = useHealth();

  const { latestMentalRecord } = useMentalHealth();

  const [message, setMessage] = useState("");

  const [chat, setChat] = useState([
    {
      role: "ai",
      text: "สวัสดีครับ ผมคือ AI Health Assistant สามารถช่วยวิเคราะห์ข้อมูลสุขภาพของคุณได้"
    }
  ]);

  const [loading, setLoading] = useState(false);


  const latest = records[records.length - 1];

  if (!latest) {
    return (
      <div className="space-y-6">

        <h1 className="text-3xl font-bold">
          AI Health Assistant
        </h1>

        <Card>
          ยังไม่มีข้อมูลสุขภาพ กรุณาเพิ่มข้อมูลก่อนใช้งาน AI Assistant
        </Card>

      </div>
    );
  }

  const physicalStatus =
    calculateTrafficColor(latest);


  const mentalStatus =
    latestMentalRecord
      ?
      calculateMentalLevel(latestMentalRecord)
      :
      null;






  const analysis = [];


  if (latest.bmi >= 25) {
    analysis.push(
      "BMI สูงกว่าปกติ ควรควบคุมอาหารและออกกำลังกาย"
    );
  } else {
    analysis.push(
      "BMI อยู่ในเกณฑ์ปกติ"
    );
  }


  if (Number(latest.bloodPressure) >= 140) {
    analysis.push(
      "ความดันโลหิตสูง ควรติดตามอย่างใกล้ชิด"
    );
  } else {
    analysis.push(
      "ความดันโลหิตอยู่ในระดับปกติ"
    );
  }


  if (latest.bloodSugar >= 126) {
    analysis.push(
      "ระดับน้ำตาลสูง ควรปรึกษาแพทย์"
    );
  } else {
    analysis.push(
      "ระดับน้ำตาลอยู่ในระดับปกติ"
    );
  }



  const sendMessage = async () => {

    if (!message.trim()) return;


    const userMessage = message;


    setChat(prev => [
      ...prev,
      {
        role: "user",
        text: userMessage
      }
    ]);


    setMessage("");

    setLoading(true);



    const response = await askAI(

      userMessage,

      {

        physicalHealth: {
          ...latest,
          status: physicalStatus
        },


        mentalHealth: {

          ...latestMentalRecord,
          status: mentalStatus

        }

      }

    );



    setChat(prev => [
      ...prev,
      {
        role: "ai",
        text: response
      }
    ]);


    setLoading(false);

  };



  return (

    <div className="space-y-6">


      <SectionTitle
        title="AI Health Assistant"
        subtitle="วิเคราะห์สุขภาพด้วย AI Assistant"
      />



      <Card>

        <div className="flex justify-between items-center mb-4 gap-4">

          <h2 className="text-xl font-bold">
            Latest Health Data
          </h2>

          <Badge
            className={
              physicalStatus.color === "green"
                ? darkMode
                  ? "bg-green-900 text-green-300"
                  : "bg-green-100 text-green-700"

                : physicalStatus.color === "yellow"
                  ? darkMode
                    ? "bg-yellow-900 text-yellow-300"
                    : "bg-yellow-100 text-yellow-700"

                  : physicalStatus.color === "orange"
                    ? darkMode
                      ? "bg-orange-900 text-orange-300"
                      : "bg-orange-100 text-orange-700"

                    : darkMode
                      ? "bg-red-900 text-red-300"
                      : "bg-red-100 text-red-700"
            }
          >
            {physicalStatus.label}
          </Badge>

        </div>


        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

          {[
            ["Weight", `${latest.weight} kg`],
            ["BMI", latest.bmi],
            ["Blood Pressure", latest.bloodPressure],
            ["Heart Rate", latest.heartRate]
          ].map(([label, value]) => (

            <div
              key={label}
              className={`
          rounded-xl
          p-4
          ${darkMode
                  ? "bg-zinc-800 text-white"
                  : "bg-slate-50 text-zinc-900"
                }
        `}
            >

              <p
                className={
                  darkMode
                    ? "text-slate-300"
                    : "text-slate-500"
                }
              >
                {label}
              </p>

              <p className="text-2xl font-bold mt-1">
                {value}
              </p>

            </div>

          ))}

        </div>

      </Card>





      <Card>
        <h2 className="text-xl font-bold mb-4">
          AI Recommendation
        </h2>

        <ul className="space-y-3">
          {analysis.map((item, index) => (
            <li
              key={index}
              className={`
          p-3
          rounded-xl
          ${darkMode
                  ? "bg-blue-950 text-blue-200 border border-blue-800"
                  : "bg-blue-50 text-blue-900"
                }
        `}
            >
              🤖 {item}
            </li>
          ))}
        </ul>
      </Card>





      <Card >


        <h2 className="text-xl font-bold mb-4">
          AI Chat Assistant
        </h2>



        <div className="space-y-3 mb-4 max-h-[400px] overflow-y-auto pr-2">

          {
            chat.map((msg, index) => (

              <ChatMessage

                key={index}

                role={msg.role}

                text={msg.text}

              />

            ))
          }


          {
            loading && (
              <Loading />
            )
          }


        </div>




        <div className="flex flex-col md:flex-row gap-3">

          <Input

            value={message}

            onChange={(e) => setMessage(e.target.value)}

            placeholder="ถามเกี่ยวกับสุขภาพ..."

            className="flex-1"

          />



          <Button
            onClick={sendMessage}
          >
            Send
          </Button>


        </div>


      </Card>



    </div>

  );
}