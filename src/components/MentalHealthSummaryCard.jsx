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


export default function MentalHealthSummaryCard() {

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
          title="Mental Health Summary"
          subtitle="Mental health assessment results"
        />

        <p
          className={`mt-4 ${darkMode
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
          title="Mental Health Summary"
          subtitle="Mental health assessment results"
        />

        <p
          className={`mt-4 ${darkMode
            ? "text-slate-400"
            : "text-slate-500"
            }`}
        >
          No mental health assessment data available yet.
        </p>
      </Card>
    );
  }


  const result =
    calculateMentalLevel(latestMentalRecord);


  const colorStyle = {
    green: darkMode
      ? "bg-green-900 text-green-300"
      : "bg-green-100 text-green-700",

    yellow: darkMode
      ? "bg-yellow-900 text-yellow-300"
      : "bg-yellow-100 text-yellow-700",

    orange: darkMode
      ? "bg-orange-900 text-orange-300"
      : "bg-orange-100 text-orange-700",

    red: darkMode
      ? "bg-red-900 text-red-300"
      : "bg-red-100 text-red-700"
  };


  const boxClass = darkMode
    ? "bg-zinc-800 text-white"
    : "bg-slate-50 text-zinc-900";


  return (
    <Card>

      <div className="flex justify-between items-start gap-4">
        <SectionTitle
          title="Mental Health Summary"
          subtitle="Current mental health status"
        />

        <Badge
          className={
            colorStyle[result.color] ||
            colorStyle.yellow
          }
        >
          {result.level}
        </Badge>
      </div>


      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">

        <div className={`rounded-xl p-4 ${boxClass}`}>
          <p
            className={`text-sm ${darkMode
              ? "text-slate-300"
              : "text-gray-500"
              }`}
          >
            PHQ-9
          </p>

          <p className="text-2xl font-bold">
            {latestMentalRecord.phq9}
          </p>
        </div>


        <div className={`rounded-xl p-4 ${boxClass}`}>
          <p
            className={`text-sm ${darkMode
              ? "text-slate-300"
              : "text-gray-500"
              }`}
          >
            ST-5
          </p>

          <p className="text-2xl font-bold">
            {latestMentalRecord.st5}
          </p>
        </div>


        <div className={`rounded-xl p-4 ${boxClass}`}>
          <p
            className={`text-sm ${darkMode
              ? "text-slate-300"
              : "text-gray-500"
              }`}
          >
            Mood
          </p>

          <p className="text-2xl font-bold">
            {getMoodLabel(latestMentalRecord.mood, t)}
          </p>
        </div>

      </div>


      <div className={`mt-5 rounded-xl p-4 ${boxClass}`}>
        <p className="font-medium">
          Recommendations
        </p>

        <p
          className={`mt-2 ${darkMode
            ? "text-slate-300"
            : "text-slate-600"
            }`}
        >
          {result.description}
        </p>
      </div>

    </Card>
  );
}
