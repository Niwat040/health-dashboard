import { useEffect, useState } from "react";
import {
  Stethoscope,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle
} from "lucide-react";

import { SectionTitle, Card, Input, Button } from "../components/ui";
import { useTheme } from "../context/ThemeContext";
import { getMyAccount, submitDoctorApplication } from "../services/doctorService";

const STATUS_DETAIL = {
  pending: {
    icon: Clock,
    title: "รอการอนุมัติ",
    description:
      "ส่งใบสมัครเรียบร้อยแล้ว ผู้ดูแลระบบจะตรวจสอบและแจ้งผลให้ทราบ",
    lightAccent: "bg-amber-100 text-amber-600",
    darkAccent: "bg-amber-950 text-amber-400"
  },
  approved: {
    icon: CheckCircle2,
    title: "อนุมัติแล้ว",
    description: "บัญชีของคุณได้รับการอนุมัติเป็นแพทย์แล้ว",
    lightAccent: "bg-green-100 text-green-600",
    darkAccent: "bg-green-950 text-green-400"
  },
  rejected: {
    icon: XCircle,
    title: "ใบสมัครถูกปฏิเสธ",
    description: "สามารถแก้ไขข้อมูลและส่งใบสมัครใหม่ได้",
    lightAccent: "bg-red-100 text-red-600",
    darkAccent: "bg-red-950 text-red-400"
  }
};

const EMPTY_FORM = {
  licenseNumber: "",
  specialty: "",
  hospital: "",
  note: ""
};

export default function DoctorApplication() {
  const { darkMode } = useTheme();

  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getMyAccount()
      .then((user) => {
        if (cancelled) return;

        setAccount(user);
        setLoadError("");
      })
      .catch((error) => {
        if (cancelled) return;

        setLoadError(
          error.response?.data?.message ||
            "ไม่สามารถโหลดสถานะใบสมัครได้ กรุณาลองใหม่"
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setReloadKey((previous) => previous + 1);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccess("");

    if (!form.licenseNumber.trim()) {
      setFormError("กรุณากรอกเลขใบประกอบวิชาชีพ");
      return;
    }

    try {
      setSubmitting(true);

      const result = await submitDoctorApplication(form);

      if (result.user) {
        setAccount((previous) => ({
          ...previous,
          ...result.user
        }));
      }

      setSuccess(
        "ส่งใบสมัครเรียบร้อยแล้ว กรุณารอการอนุมัติจากผู้ดูแลระบบ"
      );
      setForm(EMPTY_FORM);
    } catch (error) {
      setFormError(
        error.response?.data?.message ||
          "ไม่สามารถส่งใบสมัครได้ กรุณาลองใหม่"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const status = account?.doctorStatus || "none";
  const statusDetail = STATUS_DETAIL[status];
  const canApply = status === "none" || status === "rejected";
  const reviewNote = account?.doctorReview?.note;

  const mutedText = darkMode ? "text-slate-400" : "text-slate-500";
  const labelClass = "mb-1 block text-sm font-medium";
  const textareaClass = `w-full rounded-xl border px-4 py-2 outline-none focus:ring-2 transition-colors ${
    darkMode
      ? "bg-zinc-900 text-white border-zinc-600 placeholder:text-slate-400 focus:ring-blue-500"
      : "bg-white text-zinc-900 border-slate-300 placeholder:text-slate-500 focus:ring-blue-500"
  }`;

  return (
    <div className="space-y-6">
      <SectionTitle
        title="สมัครเป็นแพทย์"
        subtitle="ส่งข้อมูลเพื่อขออนุมัติเปลี่ยนบัญชีเป็นบัญชีแพทย์"
      />

      {loading && (
        <Card>
          <p className={`text-sm ${mutedText}`}>กำลังโหลดสถานะใบสมัคร...</p>
        </Card>
      )}

      {!loading && loadError && (
        <Card>
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="mt-0.5 text-red-500" />
            <div>
              <p className="text-sm">{loadError}</p>
              <Button className="mt-3" onClick={handleRetry}>
                ลองอีกครั้ง
              </Button>
            </div>
          </div>
        </Card>
      )}

      {!loading && !loadError && statusDetail && (
        <Card>
          <div className="flex items-start gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                darkMode
                  ? statusDetail.darkAccent
                  : statusDetail.lightAccent
              }`}
            >
              <statusDetail.icon size={24} />
            </div>

            <div>
              <h3 className="text-lg font-bold">{statusDetail.title}</h3>
              <p className={`mt-1 text-sm ${mutedText}`}>
                {statusDetail.description}
              </p>

              {status === "rejected" && reviewNote && (
                <p className={`mt-2 text-sm ${mutedText}`}>
                  เหตุผลจากผู้ดูแลระบบ: {reviewNote}
                </p>
              )}

              {status === "pending" && account?.doctorApplication && (
                <p className={`mt-2 text-sm ${mutedText}`}>
                  เลขใบประกอบวิชาชีพ:{" "}
                  {account.doctorApplication.licenseNumber}
                </p>
              )}
            </div>
          </div>
        </Card>
      )}

      {success && (
        <p className="text-sm text-green-600">{success}</p>
      )}

      {!loading && !loadError && canApply && (
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <Stethoscope size={20} className="text-blue-600" />
            <h3 className="text-lg font-bold">
              {status === "rejected" ? "ส่งใบสมัครใหม่" : "ข้อมูลใบสมัคร"}
            </h3>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className={labelClass} htmlFor="licenseNumber">
                เลขใบประกอบวิชาชีพ{" "}
                <span className="text-red-500">*</span>
              </label>
              <Input
                id="licenseNumber"
                name="licenseNumber"
                value={form.licenseNumber}
                onChange={handleChange}
                placeholder="เช่น ว.12345"
                maxLength={50}
                required
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="specialty">
                สาขาที่เชี่ยวชาญ
              </label>
              <Input
                id="specialty"
                name="specialty"
                value={form.specialty}
                onChange={handleChange}
                placeholder="เช่น อายุรศาสตร์"
                maxLength={100}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="hospital">
                สถานพยาบาล
              </label>
              <Input
                id="hospital"
                name="hospital"
                value={form.hospital}
                onChange={handleChange}
                placeholder="เช่น โรงพยาบาลศูนย์"
                maxLength={200}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="note">
                หมายเหตุ
              </label>
              <textarea
                id="note"
                name="note"
                value={form.note}
                onChange={handleChange}
                rows={4}
                maxLength={1000}
                placeholder="ข้อมูลเพิ่มเติมสำหรับผู้ตรวจสอบ (ไม่บังคับ)"
                className={textareaClass}
              />
            </div>

            {formError && (
              <p className="text-sm text-red-500">{formError}</p>
            )}

            <Button type="submit" disabled={submitting}>
              {submitting ? "กำลังส่ง..." : "ส่งใบสมัคร"}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
