export function calculateTrafficColor(data) {

  if (!data) {
    return {
      color: "green",
      label: "ไม่มีข้อมูล",
      level: 0,
      description: "ยังไม่มีข้อมูลสุขภาพสำหรับประเมิน"
    };
  }


  let riskScore = 0;

  const bmi = Number(data.bmi);
  const bp = Number(data.bloodPressure);
  const bloodSugar = Number(data.bloodSugar);
  const heartRate = Number(data.heartRate);


  // BMI
  if (bmi >= 30) {
    riskScore += 3;
  } else if (bmi >= 25) {
    riskScore += 2;
  }


  // Blood Pressure
  if (bp >= 160) {
    riskScore += 3;
  } else if (bp >= 140) {
    riskScore += 2;
  }


  // Blood Sugar
  if (bloodSugar >= 126) {
    riskScore += 3;
  } else if (bloodSugar >= 100) {
    riskScore += 1;
  }


  // Heart Rate
  if (heartRate > 100) {
    riskScore += 1;
  }


  if (riskScore <= 1) {
    return {
      color: "green",
      label: "สีเขียว",
      level: 1,
      description: "สุขภาพอยู่ในเกณฑ์ดี"
    };
  }


  if (riskScore <= 3) {
    return {
      color: "yellow",
      label: "สีเหลือง",
      level: 2,
      description: "ควรเฝ้าระวังและปรับพฤติกรรม"
    };
  }


  if (riskScore <= 5) {
    return {
      color: "orange",
      label: "สีส้ม",
      level: 3,
      description: "มีความเสี่ยง ควรติดตามสุขภาพ"
    };
  }


  return {
    color: "red",
    label: "สีแดง",
    level: 4,
    description: "มีความเสี่ยงสูง ควรติดตามและประเมินเพิ่มเติม"
  };
}