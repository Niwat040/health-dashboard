// Design Tokens กลางของ Dashboard
// Theme ของโปรเจกต์ใช้ boolean darkMode จาก ThemeContext (ไม่ใช้ variant dark:)
// ทุก token จึงเป็นฟังก์ชัน/ค่าคงที่ที่คืนชุด Tailwind class ให้ตรงกับธีมปัจจุบัน

export const radii = {
  card: "rounded-3xl",
  control: "rounded-xl",
  pill: "rounded-full"
};

export const layout = {
  page: "space-y-6",
  gridCards: "grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
  headerRow:
    "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
};

export const surface = (darkMode) =>
  darkMode
    ? "border-[#A8E6CF]/[0.10] bg-[#121C18] text-[#F1F5F2] shadow-[0_10px_32px_rgba(0,0,0,0.4)]"
    : "border-slate-200/60 bg-white text-slate-900 shadow-[0_4px_24px_rgba(15,23,42,0.04)]";

export const surfaceMuted = (darkMode) =>
  darkMode ? "bg-[#1A2722]/90" : "bg-slate-50";

export const border = (darkMode) =>
  darkMode ? "border-[#A8E6CF]/[0.12]" : "border-slate-200";

export const text = {
  primary: (darkMode) => (darkMode ? "text-[#F1F5F2]" : "text-slate-900"),
  muted: (darkMode) => (darkMode ? "text-[#8FA39A]" : "text-slate-500"),
  subtle: (darkMode) => (darkMode ? "text-[#8FA39A]" : "text-slate-500")
};

export const accent = {
  text: (darkMode) => (darkMode ? "text-[#A8E6CF]" : "text-blue-600"),
  softBg: (darkMode) =>
    darkMode
      ? "bg-[#A8E6CF]/15 text-[#A8E6CF] ring-1 ring-[#A8E6CF]/20"
      : "bg-blue-50 text-blue-700",
  solid: "bg-blue-600 text-white"
};

export const focusRing = (darkMode) =>
  `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
    darkMode
      ? "focus-visible:ring-[#A8E6CF] focus-visible:ring-offset-[#121C18]"
      : "focus-visible:ring-blue-500 focus-visible:ring-offset-white"
  }`;

export const sectionLabel = (darkMode) =>
  `px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wider ${
    darkMode ? "text-[#7A9187]" : "text-slate-500"
  }`;

export const divider = (darkMode) =>
  darkMode ? "border-[#A8E6CF]/[0.08]" : "border-slate-100";

export const ghostButton = (darkMode) =>
  `inline-flex items-center justify-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
    darkMode
      ? "border-[#A8E6CF]/20 text-[#D8E5DF] hover:bg-[#1A2722]"
      : "border-slate-300 text-slate-700 hover:bg-slate-100"
  }`;

export const field = (darkMode) =>
  `w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors focus:ring-2 ${
    darkMode
      ? "border-[#A8E6CF]/15 bg-[#0E1714] text-[#F1F5F2] placeholder:text-[#6B8076] focus:ring-[#A8E6CF]/50"
      : "border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-blue-500"
  }`;

export const fieldLabel = (darkMode) =>
  `text-xs font-medium ${darkMode ? "text-[#8FA39A]" : "text-slate-500"}`;

export const dangerText = (darkMode) =>
  darkMode ? "text-red-400" : "text-red-600";

export const successText = (darkMode) =>
  darkMode ? "text-emerald-400" : "text-emerald-600";

export const rowHover = (darkMode) =>
  darkMode
    ? "hover:border-zinc-600 hover:bg-zinc-800/70"
    : "hover:border-slate-300 hover:bg-slate-50";

export const tab = {
  active: "border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-900/20",
  activeDark: "border-[#F3E59A] bg-[#F3E59A] text-[#0A110E] font-semibold shadow-sm",
  inactive: (darkMode) =>
    darkMode
      ? "border-[#A8E6CF]/15 text-[#A7B9B1] hover:bg-[#1A2722] hover:text-[#F1F5F2]"
      : "border-slate-300 text-slate-700 hover:bg-slate-100"
};

export const nav = {
  active: "bg-blue-600 text-white shadow-lg shadow-blue-900/30",
  activeDark: "bg-[#F3E59A] text-[#0A110E] font-semibold shadow-md shadow-black/20",
  idle: (darkMode) =>
    darkMode ? "text-[#A7B9B1] hover:bg-[#1A2722] hover:text-[#F1F5F2]" : "hover:bg-slate-100"
};

export const iconTile = (darkMode, size = "h-11 w-11") =>
  `${size} flex shrink-0 items-center justify-center rounded-xl ${
    darkMode
      ? "bg-[#A8E6CF]/12 text-[#A8E6CF] ring-1 ring-[#A8E6CF]/20"
      : "bg-blue-50 text-blue-600"
  }`;

// ===== โทเคนสำหรับโครงสร้าง Dashboard รอบใหม่ (เพิ่มใหม่ ไม่ลบของเดิม) =====

// จำกัดความกว้างเนื้อหาไม่ให้ยืดเต็มจอเกินไป
export const container = "mx-auto w-full max-w-[1400px]";

// แถบบนเฉพาะพื้นที่แพทย์ (อยู่ใต้ Navbar เดิมของระบบ)
export const topbar = (darkMode) =>
  `border-b ${darkMode ? "border-zinc-700/80 bg-[#18181b]" : "border-slate-200 bg-white"}`;

export const sectionTitle = (darkMode) =>
  `text-base font-bold ${darkMode ? "text-white" : "text-slate-900"}`;

export const kpiValue = "text-3xl font-bold leading-none tracking-tight";

export const panel = (darkMode) =>
  `flex flex-col border ${radii.card} ${surface(darkMode)}`;

// ===== โทเคน Sidebar เฉพาะแพทย์ (ไม่ใช้ร่วมกับ patient/admin) =====

// ตัวห่อ sidebar แพทย์ (rail + panel)
export const doctorShell = (darkMode) =>
  `flex h-full shrink-0 border-r transition-colors ${
    darkMode ? "border-[#A8E6CF]/[0.08] bg-[#121C18]" : "border-slate-200 bg-white"
  }`;

// แถบไอคอนด้านซ้าย
export const doctorRail = (darkMode) =>
  `hidden w-16 shrink-0 flex-col items-center gap-1 border-r py-3 md:flex ${
    darkMode ? "border-[#A8E6CF]/[0.08] bg-[#0E1714]" : "border-slate-200 bg-slate-50"
  }`;

// แผงเมนูหลัก
export const doctorPanel = "flex w-64 shrink-0 flex-col";

// สีเมนู: active เป็นพื้นฟ้าอ่อน (Light) / Mint-Forest (Dark)
export const doctorNav = {
  active: (darkMode) =>
    darkMode
      ? "bg-[#F3E59A] text-[#0A110E] font-semibold"
      : "bg-blue-50 text-blue-700 font-semibold",
  idle: (darkMode) =>
    darkMode
      ? "text-[#A7B9B1] hover:bg-[#1A2722] hover:text-[#F1F5F2]"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
};

// ตัวชี้ตำแหน่งใน Icon Rail
export const doctorRailIndicator = "bg-blue-600 dark:bg-blue-500";

// Tooltip ของ Icon Rail (แสดงเมื่อชี้)
export const doctorTooltip = (darkMode) =>
  `pointer-events-none absolute left-full top-1/2 z-50 ml-2 hidden -translate-y-1/2 whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 md:block ${
    darkMode
      ? "bg-zinc-800 text-slate-100 ring-1 ring-zinc-700"
      : "bg-slate-900 text-white"
  }`;
