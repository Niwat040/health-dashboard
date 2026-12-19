const UNKNOWN_OVERALL = {
  color: "unknown",
  label: "Insufficient Data",
  description:
    "Sufficient physical and mental health assessment data are required to determine the overall health status.",
};

export function calculateOverallHealth(physical, mental) {
  // ต้องมีผลประเมินสุขภาพกายอย่างน้อยหนึ่งตัวชี้วัดที่ประเมินได้
  const physicalStatuses = [
    physical?.fbs,
    physical?.bloodPressure,
  ];

  const availablePhysical = physicalStatuses.filter(
    (status) => status?.available === true
  );

  // หากไม่มีผลประเมินสุขภาพกายที่ใช้ได้ หรือไม่มีข้อมูลสุขภาพจิต
  // จะไม่สรุปว่าสุขภาพดีโดยอัตโนมัติ
  if (
    availablePhysical.length === 0 ||
    !mental ||
    !mental.color
  ) {
    return UNKNOWN_OVERALL;
  }

  // ป้องกันการใช้สีจากระบบเดิมโดยไม่ตั้งใจ
  const priority = {
    green: 1,
    yellow: 2,
    orange: 3,
    red: 4,
  };

  const mentalPriority = priority[mental.color];

  if (mentalPriority === undefined) {
    return UNKNOWN_OVERALL;
  }

  // ใช้ความเสี่ยงจากผลประเมินกายที่มีข้อมูลจริง
  // โดยไม่แปลงสีปิงปอง 7 สีเป็นคะแนนสุขภาพรวม
  const physicalPriority = availablePhysical
    .map((status) => {
      const mapping = {
        white: 1,
        lightGreen: 2,
        darkGreen: 1,
        yellow: 2,
        orange: 3,
        red: 4,
        black: 4,
      };

      return mapping[status.color] ?? null;
    })
    .filter((value) => value !== null);

  if (physicalPriority.length === 0) {
    return UNKNOWN_OVERALL;
  }

  const maxRisk = Math.max(
    ...physicalPriority,
    mentalPriority
  );

  if (maxRisk === 4) {
    return {
      color: "red",
      label: "Further Assessment Recommended",
      description:
        "Some indicators require attention. Review the individual assessment results and consult a healthcare professional as appropriate.",
    };
  }

  if (maxRisk === 3) {
    return {
      color: "orange",
      label: "Health Monitoring Recommended",
      description:
        "Some indicators require monitoring. Review the physical and mental health assessment results separately.",
    };
  }

  if (maxRisk === 2) {
    return {
      color: "yellow",
      label: "Needs Monitoring",
      description:
        "Some indicators require ongoing monitoring and continued attention to your health.",
    };
  }

  return {
    color: "green",
    label: "No Risk Signals Detected in Available Data",
    description:
      "This result is based only on the available data and does not confirm the absence of disease.",
  };
}