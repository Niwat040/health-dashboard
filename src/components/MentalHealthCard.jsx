import { useMentalHealth } from "../context/MentalHealthContext";
import { calculateMentalLevel } from "../utils/mentalHealthRule";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { getMoodLabel } from "../utils/moodLabel";

import {
  Card,
  Badge,
  SectionTitle
} from "./ui";


export default function MentalHealthCard() {

  const { darkMode } = useTheme();
  const { t } = useLanguage();

  const {
    latestMentalRecord,
    loading
  } = useMentalHealth();

  if (loading) {

    return (

      <Card>

        <SectionTitle
          title="Mental Health"
        />

        <p
          className={`mt-3 ${darkMode
            ? "text-slate-400"
            : "text-slate-500"
            }`}
        >
          Loading...
        </p>

      </Card>

    );

  }

  if (!latestMentalRecord) {

    return (

      <Card>

        <SectionTitle
          title="Mental Health"
        />


        <p
          className={`mt-3 ${darkMode
            ?
            "text-slate-400"
            :
            "text-slate-500"
            }
         `}
        >
          No mental health assessment data available.
        </p>


      </Card>

    );

  }



  const result =
    calculateMentalLevel(latestMentalRecord);



  const color = {
    green: {
      box: darkMode
        ? "bg-green-950 border-green-500"
        : "bg-green-50 border-green-400",

      text: darkMode
        ? "text-green-400"
        : "text-green-700",

      badge: darkMode
        ? "bg-green-900 text-green-300"
        : "bg-green-100 text-green-700"
    },

    yellow: {
      box: darkMode
        ? "bg-yellow-950 border-yellow-500"
        : "bg-yellow-50 border-yellow-400",

      text: darkMode
        ? "text-yellow-400"
        : "text-yellow-700",

      badge: darkMode
        ? "bg-yellow-900 text-yellow-300"
        : "bg-yellow-100 text-yellow-700"
    },

    orange: {
      box: darkMode
        ? "bg-orange-950 border-orange-500"
        : "bg-orange-50 border-orange-400",

      text: darkMode
        ? "text-orange-400"
        : "text-orange-700",

      badge: darkMode
        ? "bg-orange-900 text-orange-300"
        : "bg-orange-100 text-orange-700"
    },

    red: {
      box: darkMode
        ? "bg-red-950 border-red-500"
        : "bg-red-50 border-red-400",

      text: darkMode
        ? "text-red-400"
        : "text-red-700",

      badge: darkMode
        ? "bg-red-900 text-red-300"
        : "bg-red-100 text-red-700"
    }
  };


  const style = color[result.color] || color.yellow;
  return (

    <Card>


      <SectionTitle
        title="Mental Health"
      />



      <div
        className={`
          mt-4
          rounded-xl
          border-l-4
          p-4
          ${style.box}
        `}
      >


        <Badge
          className={style.badge}
        >

          {result.level}

        </Badge>



        <h3
          className={`
            mt-3
            text-2xl
            font-bold
            ${style.text}
          `}
        >

          {result.level}

        </h3>



        <p
          className={`mt-2 ${darkMode
            ?
            "text-gray-300"
            :
            "text-gray-700"
            }
          `}
        >

          {result.description}

        </p>


      </div>





      <div className="mt-5 space-y-3">


        <div
          className={`flex justify-between rounded-lg p-3 ${darkMode
            ?
            "bg-zinc-800"
            :
            "bg-slate-50"
            }
          `}
        >

          <span>
            PHQ-9
          </span>

          <b>
            {latestMentalRecord.phq9}
          </b>

        </div>



        <div
          className={`flex justify-between rounded-lg p-3 ${darkMode
            ?
            "bg-zinc-800"
            :
            "bg-slate-50"
            }
          `}
        >

          <span>
            ST-5
          </span>

          <b>
            {latestMentalRecord.st5}
          </b>

        </div>




        <div
          className={`flex justify-between rounded-lg p-3 ${darkMode
            ?
            "bg-zinc-800"
            :
            "bg-slate-50"
            }
          `}
        >

          <span>
            Mood
          </span>

          <b>
            {getMoodLabel(latestMentalRecord.mood, t)}
          </b>

        </div>


      </div>


    </Card>

  );

}