import { useMemo } from "react";
import { ChartLine } from "lucide-react";
import { useHealth } from "../context/HealthContext";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import {
  container,
  iconTile,
  radii,
  surface,
  text
} from "../design/designTokens";

import HealthColorChart from "../components/HealthColorChart";
import RiskSummaryCard from "../components/RiskSummaryCard";
import PhysicalAnalyticsSection from "../components/user/PhysicalAnalyticsSection";
import StatePanel from "../components/doctor/StatePanel";

export default function Analytics() {
  const { records, loading, error } = useHealth();
  const { darkMode } = useTheme();
  const { language } = useLanguage();
  const isEn = language === "en";

  const sortedRecords = useMemo(() => {
    return [...records].sort((a, b) => {
      const timeA = new Date(a.date).getTime();
      const timeB = new Date(b.date).getTime();
      if (Number.isNaN(timeA) && Number.isNaN(timeB)) return 0;
      if (Number.isNaN(timeA)) return -1;
      if (Number.isNaN(timeB)) return 1;
      return timeA - timeB;
    });
  }, [records]);

  return (
    <div className={`${container} space-y-6`}>
      <header
        className={`border p-5 sm:p-6 shadow-sm ${radii.card} ${surface(darkMode)}`}
      >
        <div className="flex items-center gap-3">
          <div className={iconTile(darkMode, "h-11 w-11")} aria-hidden="true">
            <ChartLine size={22} />
          </div>
          <div>
            <h1 className={`text-xl sm:text-2xl font-bold ${text.primary(darkMode)}`}>
              {isEn ? "Health Analytics" : "วิเคราะห์แนวโน้มสุขภาพ (Health Analytics)"}
            </h1>
            <p className={`text-xs sm:text-sm ${text.muted(darkMode)}`}>
              {isEn
                ? "Analyze your physical health trends, 7-color distribution, and risk patterns."
                : "วิเคราะห์แนวโน้มสุขภาพกาย สัดส่วนปิงปอง 7 สี และรูปแบบความเสี่ยงของคุณ"}
            </p>
          </div>
        </div>
      </header>

      {loading ? (
        <StatePanel
          variant="loading"
          message={isEn ? "Loading health analytics..." : "กำลังโหลดข้อมูลวิเคราะห์สุขภาพ..."}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <HealthColorChart />
            <RiskSummaryCard />
          </div>

          <PhysicalAnalyticsSection
            sortedRecords={sortedRecords}
            loading={loading}
            error={error}
          />
        </>
      )}
    </div>
  );
}
