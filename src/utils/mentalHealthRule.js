export function calculateMentalLevel(data) {
  const phq9 = Number(data.phq9 || 0);
  const st5 = Number(data.st5 || 0);

  let score = 0;

  // PHQ-9
  if (phq9 >= 15) {
    score += 3;
  } else if (phq9 >= 5) {
    score += 1;
  }

  // ST-5
  if (st5 >= 9) {
    score += 3;
  } else if (st5 >= 5) {
    score += 1;
  }

  if (score >= 5) {
    return {
      color: "red",
      levelKey: "mentalHealth.highRisk",
      descriptionKey: "mentalHealth.highRiskDescription",
    };
  }

  if (score >= 2) {
    return {
      color: "yellow",
      levelKey: "mentalHealth.needsMonitoring",
      descriptionKey: "mentalHealth.monitoringDescription",
    };
  }

  return {
    color: "green",
    levelKey: "mentalHealth.normal",
    descriptionKey: "mentalHealth.normalDescription",
  };
}