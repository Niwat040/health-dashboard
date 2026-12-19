// ภาพประกอบหน้า Login/Register — SVG เขียนเอง ไม่ใช้ภาพหรือไลบรารีภายนอก
// ใช้ aria-hidden เพราะเป็นภาพตกแต่ง (ข้อความสำคัญอยู่ใน BrandPanel)
export default function HealthcareIllustration({ className = "" }) {
  return (
    <svg
      viewBox="0 0 320 240"
      role="presentation"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="authLineGradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>

        <linearGradient id="authCardGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>
      </defs>

      {/* วงกลมพื้นหลังนุ่ม ๆ */}
      <circle cx="252" cy="52" r="46" fill="#3B82F6" opacity="0.16" />
      <circle cx="56" cy="198" r="34" fill="#60A5FA" opacity="0.18" />

      {/* การ์ดหลัก */}
      <g>
        <rect
          x="24"
          y="44"
          width="222"
          height="140"
          rx="20"
          fill="url(#authCardGradient)"
          stroke="#DBEAFE"
          strokeWidth="1.5"
        />

        {/* หัวการ์ด */}
        <circle cx="48" cy="68" r="9" fill="#DBEAFE" />
        <rect x="64" y="62" width="74" height="7" rx="3.5" fill="#CBD5E1" />
        <rect x="64" y="73" width="48" height="5" rx="2.5" fill="#E2E8F0" />
        <rect x="196" y="60" width="34" height="16" rx="8" fill="#EFF6FF" />

        {/* เส้นกราฟสุขภาพ */}
        <path
          d="M46 140 L78 140 L90 116 L104 158 L118 128 L132 140 L176 140"
          fill="none"
          stroke="url(#authLineGradient)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* แท่งข้อมูล */}
        <rect x="46" y="154" width="42" height="8" rx="4" fill="#E2E8F0" />
        <rect x="96" y="154" width="26" height="8" rx="4" fill="#E2E8F0" />

        {/* หัวใจเล็ก ๆ */}
        <path
          d="M190 132c-6-6-16 0-11 7 3 5 11 10 11 10s8-5 11-10c5-7-5-13-11-7z"
          fill="#2563EB"
          opacity="0.9"
        />
      </g>

      {/* การ์ดลอย: ยา */}
      <g>
        <rect
          x="196"
          y="158"
          width="104"
          height="58"
          rx="16"
          fill="#FFFFFF"
          stroke="#DBEAFE"
          strokeWidth="1.5"
        />
        <rect x="210" y="174" width="24" height="12" rx="6" fill="#BFDBFE" />
        <rect x="222" y="174" width="12" height="12" rx="6" fill="#2563EB" />
        <rect x="210" y="194" width="60" height="6" rx="3" fill="#E2E8F0" />
        <rect x="210" y="203" width="40" height="5" rx="2.5" fill="#EEF2F7" />
      </g>

      {/* การ์ดลอย: นัดหมาย */}
      <g>
        <rect
          x="8"
          y="120"
          width="62"
          height="58"
          rx="14"
          fill="#FFFFFF"
          stroke="#DBEAFE"
          strokeWidth="1.5"
        />
        <rect x="20" y="132" width="38" height="8" rx="4" fill="#2563EB" opacity="0.85" />
        <circle cx="26" cy="150" r="3" fill="#93C5FD" />
        <circle cx="24" cy="150" r="3" fill="#93C5FD" />
        <rect x="34" y="147" width="24" height="5" rx="2.5" fill="#E2E8F0" />
        <circle cx="26" cy="162" r="3" fill="#93C5FD" />
        <rect x="34" y="159" width="18" height="5" rx="2.5" fill="#E2E8F0" />
      </g>
    </svg>
  );
}
