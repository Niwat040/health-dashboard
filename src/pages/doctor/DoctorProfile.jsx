import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Building2,
  Calendar,
  Clock3,
  FileBadge2,
  Lock,
  Mail,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  UserRound
} from "lucide-react";

import { PanelCard, StatePanel } from "../../components/doctor";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";
import {
  accent,
  border,
  container,
  focusRing,
  ghostButton,
  layout,
  radii,
  surface,
  surfaceMuted,
  text
} from "../../design/designTokens";
import { getMyAccount } from "../../services/doctorService";
import { formatThaiDate } from "../../utils/formatDate";

const STATUS_STYLE = {
  approved: {
    tone: (darkMode) =>
      darkMode
        ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
        : "border-emerald-200 bg-emerald-50 text-emerald-700",
    icon: BadgeCheck
  },
  pending: {
    tone: (darkMode) =>
      darkMode
        ? "border-amber-500/30 bg-amber-500/15 text-amber-300"
        : "border-amber-200 bg-amber-50 text-amber-700",
    icon: Clock3
  },
  rejected: {
    tone: (darkMode) =>
      darkMode
        ? "border-red-500/30 bg-red-500/15 text-red-300"
        : "border-red-200 bg-red-50 text-red-700",
    icon: ShieldAlert
  },
  none: {
    tone: (darkMode) =>
      darkMode
        ? "border-zinc-700 bg-zinc-800/60 text-slate-300"
        : "border-slate-200 bg-slate-100 text-slate-600",
    icon: ShieldAlert
  }
};

function formatDateByLang(value, language) {
  if (!value) return "";
  if (language === "th") return formatThaiDate(value);
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

// D6: หน้าโปรไฟล์แพทย์แบบอ่านอย่างเดียว — ข้อมูลทั้งหมดมาจาก GET /api/auth/me เดิม
export default function DoctorProfile() {
  const { darkMode } = useTheme();
  const { language, t } = useLanguage();

  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getMyAccount()
      .then((data) => {
        if (cancelled) return;
        setAccount(data);
        setError("");
      })
      .catch((requestError) => {
        if (cancelled) return;
        setAccount(null);
        setError(
          requestError.response?.data?.message ||
            t("doctorProfile.loadErrorFallback")
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey, t]);

  const retry = () => {
    setLoading(true);
    setReloadKey((previous) => previous + 1);
  };

  const statusKey = account?.doctorStatus || "none";
  const statusStyle = STATUS_STYLE[statusKey] || STATUS_STYLE.none;
  const StatusIcon = statusStyle.icon;
  const statusLabel =
    t(`doctorProfile.status.${statusKey}`) || account?.doctorStatus || "none";

  const roleKey = account?.role || "member";
  const roleDisplay = t(`nav.roles.${roleKey}`) || account?.role || "-";
  const initial = String(account?.name || "D").trim().charAt(0).toUpperCase();

  const personalItems = account
    ? [
        {
          key: "name",
          label: t("doctorProfile.name"),
          value: account.name || "-",
          icon: UserRound
        },
        {
          key: "email",
          label: t("doctorProfile.email"),
          value: account.email || "-",
          icon: Mail
        },
        {
          key: "role",
          label: t("doctorProfile.role"),
          value: `${roleDisplay} (${account.role || "-"})`,
          icon: ShieldCheck
        },
        {
          key: "doctorStatus",
          label: t("doctorProfile.doctorStatus"),
          value: statusLabel,
          icon: StatusIcon
        }
      ]
    : [];

  // แสดงเฉพาะฟิลด์ที่มีค่าจริงจาก GET /api/auth/me (ไม่สร้างข้อมูลสมมติ)
  const app = account?.doctorApplication || {};
  const review = account?.doctorReview || {};
  const accountItems = account
    ? [
        app.licenseNumber && {
          key: "licenseNumber",
          label: t("doctorProfile.licenseNumber"),
          value: app.licenseNumber,
          icon: FileBadge2
        },
        app.specialty && {
          key: "specialty",
          label: t("doctorProfile.specialty"),
          value: app.specialty,
          icon: Stethoscope
        },
        app.hospital && {
          key: "hospital",
          label: t("doctorProfile.hospital"),
          value: app.hospital,
          icon: Building2
        },
        app.submittedAt && {
          key: "submittedAt",
          label: t("doctorProfile.submittedAt"),
          value: formatDateByLang(app.submittedAt, language),
          icon: Calendar
        },
        review.reviewedAt && {
          key: "reviewedAt",
          label: t("doctorProfile.reviewedAt"),
          value: formatDateByLang(review.reviewedAt, language),
          icon: BadgeCheck
        },
        account.createdAt && {
          key: "createdAt",
          label: t("doctorProfile.createdAt"),
          value: formatDateByLang(account.createdAt, language),
          icon: Calendar
        },
        account.updatedAt && {
          key: "updatedAt",
          label: t("doctorProfile.updatedAt"),
          value: formatDateByLang(account.updatedAt, language),
          icon: Clock3
        }
      ].filter(Boolean)
    : [];

  return (
    <div className={`${layout.page} ${container}`}>
      {/* Page Title Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p
            className={`text-xs font-semibold uppercase tracking-wider ${accent.text(
              darkMode
            )}`}
          >
            {t("doctorProfile.eyebrow")}
          </p>
          <h1
            className={`mt-1 text-2xl font-bold tracking-tight sm:text-3xl ${text.primary(
              darkMode
            )}`}
          >
            {t("doctorProfile.title")}
          </h1>
          <p className={`mt-1 text-sm ${text.muted(darkMode)}`}>
            {t("doctorProfile.subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${border(
              darkMode
            )} ${surfaceMuted(darkMode)} ${text.muted(darkMode)}`}
          >
            <Lock size={12} aria-hidden="true" />
            {t("doctorProfile.readOnlyBadge")}
          </span>

          <button
            type="button"
            onClick={retry}
            disabled={loading}
            className={`${ghostButton(darkMode)} ${focusRing(darkMode)}`}
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            {t("doctorProfile.refresh")}
          </button>
        </div>
      </div>

      {loading ? (
        <StatePanel variant="loading" message={t("doctorProfile.loading")} />
      ) : error ? (
        <StatePanel
          variant="error"
          title={t("doctorProfile.loadErrorTitle")}
          message={error}
          action={
            <button
              type="button"
              onClick={retry}
              className={`${ghostButton(darkMode)} ${focusRing(darkMode)}`}
            >
              <RefreshCw size={15} />
              {t("doctorProfile.retry")}
            </button>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* 1. Profile Header Card */}
          <section
            aria-labelledby="doctor-profile-heading"
            className={`overflow-hidden border shadow-xs transition-colors ${radii.card} ${surface(
              darkMode
            )} ${border(darkMode)}`}
          >
            <div className="h-20 bg-gradient-to-r from-[#2563EB] via-blue-600 to-sky-500 sm:h-24" />

            <div className="px-5 pb-6 sm:px-6">
              <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
                  <div
                    aria-hidden="true"
                    className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 text-3xl font-bold shadow-sm ${
                      darkMode
                        ? "border-[#18181b] bg-blue-600 text-white"
                        : "border-white bg-[#2563EB] text-white"
                    }`}
                  >
                    {initial}
                  </div>

                  <div className="min-w-0 pb-0.5">
                    <h2
                      id="doctor-profile-heading"
                      className={`truncate text-xl font-bold sm:text-2xl ${text.primary(
                        darkMode
                      )}`}
                      title={account?.name}
                    >
                      {account?.name || "-"}
                    </h2>
                    <p className={`truncate text-sm ${text.muted(darkMode)}`}>
                      {account?.email || "-"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${accent.softBg(
                      darkMode
                    )}`}
                  >
                    <Stethoscope size={14} aria-hidden="true" />
                    {roleDisplay}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle.tone(
                      darkMode
                    )}`}
                  >
                    <StatusIcon size={14} aria-hidden="true" />
                    {statusLabel}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Personal Information & 3. Account Information */}
          <div className="grid gap-6 lg:grid-cols-2">
            <PanelCard
              title={t("doctorProfile.personalInfoTitle")}
              subtitle={t("doctorProfile.personalInfoSubtitle")}
              icon={<UserRound size={18} />}
            >
              <dl className="grid gap-3 sm:grid-cols-2">
                {personalItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.key}
                      className={`rounded-xl border p-3.5 transition-colors ${border(
                        darkMode
                      )} ${surfaceMuted(darkMode)}`}
                    >
                      <dt
                        className={`flex items-center gap-1.5 text-xs font-medium ${text.muted(
                          darkMode
                        )}`}
                      >
                        <Icon size={14} aria-hidden="true" />
                        <span>{item.label}</span>
                      </dt>
                      <dd
                        className={`mt-1.5 break-all text-sm font-semibold ${text.primary(
                          darkMode
                        )}`}
                      >
                        {item.value}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </PanelCard>

            <PanelCard
              title={t("doctorProfile.accountInfoTitle")}
              subtitle={t("doctorProfile.accountInfoSubtitle")}
              icon={<ShieldCheck size={18} />}
            >
              {accountItems.length === 0 ? (
                <p className={`py-4 text-sm ${text.muted(darkMode)}`}>
                  {t("doctorProfile.noExtraAccountInfo")}
                </p>
              ) : (
                <dl className="grid gap-3 sm:grid-cols-2">
                  {accountItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.key}
                        className={`rounded-xl border p-3.5 transition-colors ${border(
                          darkMode
                        )} ${surfaceMuted(darkMode)}`}
                      >
                        <dt
                          className={`flex items-center gap-1.5 text-xs font-medium ${text.muted(
                            darkMode
                          )}`}
                        >
                          <Icon size={14} aria-hidden="true" />
                          <span>{item.label}</span>
                        </dt>
                        <dd
                          className={`mt-1.5 break-all text-sm font-semibold ${text.primary(
                            darkMode
                          )}`}
                        >
                          {item.value}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              )}
            </PanelCard>
          </div>

          {/* Read-only Security Notice */}
          <div
            className={`flex items-start gap-3 border p-4 text-xs leading-relaxed ${radii.card} ${surfaceMuted(
              darkMode
            )} ${border(darkMode)} ${text.muted(darkMode)}`}
          >
            <Lock
              size={16}
              aria-hidden="true"
              className={`mt-0.5 shrink-0 ${accent.text(darkMode)}`}
            />
            <p>{t("doctorProfile.readOnlyNotice")}</p>
          </div>
        </div>
      )}
    </div>
  );
}
