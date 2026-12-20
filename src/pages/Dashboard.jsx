import { useMemo } from "react";
import { useHealth } from "../context/HealthContext";
import { calculateTrafficColor } from "../utils/pingpongRule";
import { container } from "../design/designTokens";

import TrafficColorCard from "../components/TrafficColorCard";
import Notification from "../components/Notification";
import WelcomeHeader from "../components/user/WelcomeHeader";
import HealthOverviewKpis from "../components/user/HealthOverviewKpis";
import PhysicalAnalyticsSection from "../components/user/PhysicalAnalyticsSection";
import MentalHealthSection from "../components/user/MentalHealthSection";
import RecentRecordsSection from "../components/user/RecentRecordsSection";
import DoctorFollowUpSection from "../components/user/DoctorFollowUpSection";

export default function Dashboard() {
  const { records, loading, error } = useHealth();

  // เรียงข้อมูลตามวันที่จากเก่าไปใหม่ เพื่อให้ latestRecord เป็นข้อมูลล่าสุดจริงเสมอ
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

  const latestRecord =
    sortedRecords.length > 0 ? sortedRecords[sortedRecords.length - 1] : null;

  const trafficStatus = useMemo(
    () => calculateTrafficColor(latestRecord),
    [latestRecord]
  );

  return (
    <div className={`${container} space-y-6`}>
      {/* Section 01 — Welcome Header */}
      <WelcomeHeader />

      {/* Section 02 — Soft Minimal KPI Row (with Heart Rate Ring) */}
      <HealthOverviewKpis latestRecord={latestRecord} loading={loading} />

      {/* Notification เดิมของระบบ (แสดงเฉพาะเมื่อมีข้อมูล) */}
      {latestRecord && <Notification />}

      {/* Bento Grid: Left 8 cols (7 Colors + Physical Analytics) | Right 4 cols (Doctor & Follow-up) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        <div className="space-y-6 xl:col-span-8 min-w-0">
          <TrafficColorCard
            data={trafficStatus}
            assessedDate={latestRecord?.date}
          />

          <PhysicalAnalyticsSection
            sortedRecords={sortedRecords}
            loading={loading}
            error={error}
          />
        </div>

        <div className="xl:col-span-4 min-w-0">
          <DoctorFollowUpSection />
        </div>
      </div>

      {/* Section 04 — Mental Health */}
      <MentalHealthSection />

      {/* Section 06 — Health Records */}
      <RecentRecordsSection sortedRecords={sortedRecords} loading={loading} />
    </div>
  );
}
