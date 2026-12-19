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
      text: "Hello! I'm your AI Health Assistant. I can help analyze your health data."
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
          No health data available. Please add health data before using the AI Assistant.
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

  const hasValidBMI =
    latest.bmi !== null &&
    latest.bmi !== undefined &&
    latest.bmi !== "" &&
    Number.isFinite(Number(latest.bmi)) &&
    Number(latest.bmi) > 0;

  if (hasValidBMI) {
    if (Number(latest.bmi) >= 25) {
      analysis.push(
        "BMI is 25 or higher. Consider your diet, physical activity, and other health factors."
      );
    } else if (Number(latest.bmi) < 18.5) {
      analysis.push(
        "BMI is below 18.5. Consider possible underweight status alongside other health information."
      );
    } else {
      analysis.push(
        "BMI is between 18.5 and below 25. Consider other health information and risk factors as well."
      );
    }
  } else {
    analysis.push(
      "There is not enough valid BMI data to provide recommendations."
    );
  }

  if (physicalStatus.bloodPressure?.available) {
    analysis.push(
      `Blood pressure assessment: ${physicalStatus.bloodPressure.label} — ${physicalStatus.bloodPressure.description}`
    );
  } else {
    analysis.push(
      `Blood glucose assessment: ${physicalStatus.fbs.label} — ${physicalStatus.fbs.description}`
    );
  }

  if (physicalStatus.fbs?.available) {
    analysis.push(
      `Blood glucose assessment: ${physicalStatus.fbs.label} — ${physicalStatus.fbs.description}`
    );
  } else {
    analysis.push(
      "Blood glucose cannot yet be assessed using the FBS criteria. Confirm the test type and required data first."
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
        subtitle="Analyze your health with AI assistance"
      />



      <Card>

        <div className="flex justify-between items-center mb-4 gap-4">

          <h2 className="text-xl font-bold">
            Latest Health Data
          </h2>

          <Badge
            className={
              darkMode
                ? "bg-zinc-800 text-zinc-200"
                : "bg-slate-100 text-slate-700"
            }
          >
            {`Glucose: ${physicalStatus.fbs?.label || "Not assessed"} | Blood pressure: ${physicalStatus.bloodPressure?.label || "Not assessed"}`}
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

            placeholder="Ask about your health..."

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