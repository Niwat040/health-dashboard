import { useEffect, useState } from "react";
import { AlertCircle, Inbox, RefreshCw } from "lucide-react";

import { SectionTitle, Card, Badge, Button } from "../../components/ui";
import { useTheme } from "../../context/ThemeContext";
import {
  getDoctorApplications,
  reviewDoctorApplication
} from "../../services/doctorService";

const FILTERS = [
  { value: "pending", label: "รออนุมัติ" },
  { value: "approved", label: "อนุมัติแล้ว" },
  { value: "rejected", label: "ถูกปฏิเสธ" },
  { value: "all", label: "ทั้งหมด" }
];

const STATUS_BADGE = {
  pending: {
    label: "รออนุมัติ",
    light: "bg-amber-100 text-amber-700",
    dark: "bg-amber-950 text-amber-300"
  },
  approved: {
    label: "อนุมัติแล้ว",
    light: "bg-green-100 text-green-700",
    dark: "bg-green-950 text-green-300"
  },
  rejected: {
    label: "ถูกปฏิเสธ",
    light: "bg-red-100 text-red-700",
    dark: "bg-red-950 text-red-300"
  }
};

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short"
  });
};

export default function DoctorApplications() {
  const { darkMode } = useTheme();

  const [status, setStatus] = useState("pending");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState({});
  const [actingId, setActingId] = useState(null);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getDoctorApplications(status)
      .then((data) => {
        if (cancelled) return;

        setApplications(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((requestError) => {
        if (cancelled) return;

        setApplications([]);
        setError(
          requestError.response?.data?.message ||
            "ไม่สามารถโหลดรายการใบสมัครได้ กรุณาลองใหม่"
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [status, reloadKey]);

  const handleFilterClick = (value) => {
    if (value === status) return;

    setLoading(true);
    setStatus(value);
  };

  const handleRefresh = () => {
    setLoading(true);
    setReloadKey((previous) => previous + 1);
  };

  const handleNoteChange = (userId, value) => {
    setNotes((previous) => ({
      ...previous,
      [userId]: value
    }));
  };

  const handleReview = async (userId, decision) => {
    setActingId(userId);
    setError("");
    setMessage("");

    try {
      await reviewDoctorApplication(userId, {
        decision,
        note: notes[userId] || ""
      });

      setMessage(
        decision === "approved"
          ? "อนุมัติใบสมัครเรียบร้อยแล้ว"
          : "ปฏิเสธใบสมัครเรียบร้อยแล้ว"
      );

      setNotes((previous) => ({
        ...previous,
        [userId]: ""
      }));

      if (status === "pending") {
        setApplications((previous) =>
          previous.filter((application) => application.id !== userId)
        );
      } else {
        const data = await getDoctorApplications(status);
        setApplications(Array.isArray(data) ? data : []);
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถบันทึกผลการพิจารณาได้ กรุณาลองใหม่"
      );
    } finally {
      setActingId(null);
    }
  };

  const mutedText = darkMode ? "text-slate-400" : "text-slate-500";
  const activeFilterClass = "bg-blue-600 text-white border-blue-600";
  const inactiveFilterClass = darkMode
    ? "border-zinc-700 text-slate-300 hover:bg-zinc-800"
    : "border-slate-300 text-slate-700 hover:bg-slate-100";
  const textareaClass = `w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 transition-colors ${
    darkMode
      ? "bg-zinc-900 text-white border-zinc-600 placeholder:text-slate-400 focus:ring-blue-500"
      : "bg-white text-zinc-900 border-slate-300 placeholder:text-slate-500 focus:ring-blue-500"
  }`;
  const detailBoxClass = darkMode
    ? "rounded-xl bg-zinc-800 p-3"
    : "rounded-xl bg-slate-50 p-3";

  return (
    <div className="space-y-6">
      <SectionTitle
        title="ใบสมัครแพทย์"
        subtitle="ตรวจสอบข้อมูลผู้สมัครและอนุมัติหรือปฏิเสธ"
      />

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => handleFilterClick(filter.value)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              status === filter.value
                ? activeFilterClass
                : inactiveFilterClass
            }`}
          >
            {filter.label}
          </button>
        ))}

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className={`ml-auto inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors disabled:opacity-50 ${inactiveFilterClass}`}
        >
          <RefreshCw size={15} />
          รีเฟรช
        </button>
      </div>

      {message && <p className="text-sm text-green-600">{message}</p>}

      {error && (
        <p className="flex items-center gap-2 text-sm text-red-500">
          <AlertCircle size={16} />
          {error}
        </p>
      )}

      {loading ? (
        <Card>
          <p className={`text-sm ${mutedText}`}>กำลังโหลดรายการใบสมัคร...</p>
        </Card>
      ) : applications.length === 0 ? (
        <Card>
          <div
            className={`flex flex-col items-center gap-2 py-6 text-center ${mutedText}`}
          >
            <Inbox size={28} />
            <p className="text-sm">ไม่มีใบสมัครในสถานะนี้</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => {
            const badge = STATUS_BADGE[application.doctorStatus];
            const isPending = application.doctorStatus === "pending";
            const isActing = actingId === application.id;
            const review = application.doctorReview;

            return (
              <Card key={application.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">
                      {application.name}
                    </h3>
                    <p className={`text-sm ${mutedText}`}>
                      {application.email}
                    </p>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                      ส่งเมื่อ{" "}
                      {formatDate(
                        application.doctorApplication?.submittedAt
                      )}
                    </p>
                  </div>

                  {badge && (
                    <Badge
                      className={
                        darkMode ? badge.dark : badge.light
                      }
                    >
                      {badge.label}
                    </Badge>
                  )}
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className={detailBoxClass}>
                    <p className={`text-xs ${mutedText}`}>
                      เลขใบประกอบวิชาชีพ
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {application.doctorApplication?.licenseNumber || "-"}
                    </p>
                  </div>

                  <div className={detailBoxClass}>
                    <p className={`text-xs ${mutedText}`}>สาขา</p>
                    <p className="mt-1 text-sm font-medium">
                      {application.doctorApplication?.specialty || "-"}
                    </p>
                  </div>

                  <div className={detailBoxClass}>
                    <p className={`text-xs ${mutedText}`}>
                      สถานพยาบาล
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {application.doctorApplication?.hospital || "-"}
                    </p>
                  </div>
                </div>

                {application.doctorApplication?.note && (
                  <p className={`mt-3 text-sm ${mutedText}`}>
                    หมายเหตุจากผู้สมัคร:{" "}
                    {application.doctorApplication.note}
                  </p>
                )}

                {!isPending && review && (
                  <p className={`mt-3 text-sm ${mutedText}`}>
                    ผลการพิจารณา: {review.decision === "approved"
                      ? "อนุมัติ"
                      : "ปฏิเสธ"}{" "}
                    · {formatDate(review.reviewedAt)}
                    {review.note ? ` · ${review.note}` : ""}
                  </p>
                )}

                {isPending && (
                  <div className="mt-4 space-y-3">
                    <textarea
                      value={notes[application.id] || ""}
                      onChange={(event) =>
                        handleNoteChange(
                          application.id,
                          event.target.value
                        )
                      }
                      rows={2}
                      maxLength={1000}
                      placeholder="หมายเหตุการพิจารณา (ไม่บังคับ)"
                      className={textareaClass}
                    />

                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={() =>
                          handleReview(application.id, "approved")
                        }
                        disabled={isActing}
                      >
                        {isActing ? "กำลังบันทึก..." : "อนุมัติ"}
                      </Button>

                      <Button
                        onClick={() =>
                          handleReview(application.id, "rejected")
                        }
                        disabled={isActing}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        ปฏิเสธ
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
