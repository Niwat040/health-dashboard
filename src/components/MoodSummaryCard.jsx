import { useMentalHealth } from "../context/MentalHealthContext";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { getMoodLabel } from "../utils/moodLabel";

import {
    Card,
    SectionTitle,
    Badge
} from "./ui";



export default function MoodSummaryCard() {

    const { darkMode } = useTheme();
    const { t } = useLanguage();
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

    const moodCount = {};
    mentalRecords.forEach(record => {


        const mood =
            record.mood || "Unknown";


        moodCount[mood] =
            (moodCount[mood] || 0) + 1;


    });

    const latestMood =
        mentalRecords[0].mood;


    return (

        <Card>
            <SectionTitle

                title="Mood Summary"

                subtitle="Emotion tracking history"

            />

            <div
                className={`
                flex
                flex-col
                md:flex-row
                md:items-center
                md:justify-between
                gap-3
                rounded-xl
                p-4
                ${darkMode
                        ? "bg-zinc-800 text-white"
                        : "bg-slate-50 text-zinc-900"
                    }`} >
                <div>
                    <p
                        className={`text-sm ${darkMode ? "text-slate-300" : "text-gray-500"
                            }`}
                    >
                        Current Mood
                    </p>

                    <p className="text-2xl font-bold mt-1">
                        {getMoodLabel(latestMood, t)}
                    </p>
                </div>

                <Badge className="bg-blue-100 text-blue-700">
                    Latest
                </Badge>
            </div>

            <div className="mt-5 space-y-3">
                {Object.entries(moodCount).map(([mood, count]) => (
                    <div
                        key={mood}
                        className={`
                flex
                items-center
                justify-between
                w-full
                min-h-14
                gap-4
                rounded-xl
                p-3
                ${darkMode
                                ? "bg-zinc-800 text-white"
                                : "bg-slate-50 text-zinc-900"
                            }`}
                    >
                        <span className="min-w-0 flex-1 break-words">
                            {getMoodLabel(mood, t)}
                        </span>

                        <b className="shrink-0 whitespace-nowrap">
                            {count} times
                        </b>
                    </div>
                ))}
            </div>



        </Card>

    );

}