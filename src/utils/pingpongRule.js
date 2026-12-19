const UNKNOWN_STATUS = {
  color: "unknown",
  label: "Not Assessed",
  level: null,
  description:
    "Insufficient data to classify the 7-Color Pingpong Traffic Light assessment.",
  available: false,
};

function createStatus(color, label, level, description) {
  return {
    color,
    label,
    level,
    description,
    available: true,
  };
}

/**
 * Classifies FBS values using the configured reference ranges.
 *
 * Notes:
 * - Confirm that the recorded value is FBS before classifying it.
 * - Colors and ranges are for screening, not diagnosis.
 * - Dark green and black require additional confirmed patient information.
 */
function classifyFBS(value, bloodSugarType, patientInfo = {}) {
  if (bloodSugarType !== "FBS") {
    return {
      ...UNKNOWN_STATUS,
      description:
        "This blood glucose value has not been confirmed as FBS, so it cannot be classified using FBS criteria.",
      value: value ?? null,
    };
  }

  if (
    value === null ||
    value === undefined ||
    value === "" ||
    !Number.isFinite(Number(value)) ||
    Number(value) < 0
  ) {
    return { ...UNKNOWN_STATUS, value: value ?? null };
  }

  const fbs = Number(value);

  // Complications must be based on confirmed information.
  if (patientInfo.hasConfirmedComplications === true) {
    return {
      ...createStatus(
        "black",
        "Confirmed complications",
        null,
        "This status is based on confirmed complication records, not inferred from the FBS value."
      ),
      value: fbs,
    };
  }

  // Patient Level 0 requires confirmed diagnosis and disease-control information.
  if (
    patientInfo.hasConfirmedDiabetes === true &&
    patientInfo.controlledByCareTeam === true &&
    fbs <= 125
  ) {
    return {
      ...createStatus(
        "darkGreen",
        "Patient Level 0 based on confirmed information",
        0,
        "Consider this result alongside treatment information and the healthcare provider's criteria."
      ),
      value: fbs,
    };
  }

  // Use non-overlapping ranges, with 100 included in the normal reference group.
  if (fbs <= 100) {
    return {
      ...createStatus(
        "white",
        "Normal reference range",
        null,
        "This value is within the normal reference range; it does not confirm the absence of disease."
      ),
      value: fbs,
    };
  }

  if (fbs <= 125) {
    return {
      ...createStatus(
        "lightGreen",
        "Risk reference range",
        null,
        "Consider risk factors and appropriate health follow-up."
      ),
      value: fbs,
    };
  }

  if (fbs <= 154) {
    return {
      ...createStatus(
        "yellow",
        "Reference range: 126–154 mg/dL",
        null,
        "This range supports patient-level assessment, but a single FBS result does not confirm Patient Level 1."
      ),
      value: fbs,
    };
  }

  if (fbs <= 182) {
    return {
      ...createStatus(
        "orange",
        "Reference range: 155–182 mg/dL",
        null,
        "This range supports patient-level assessment, but a single FBS result does not confirm Patient Level 2."
      ),
      value: fbs,
    };
  }

  return {
    ...createStatus(
      "red",
      "FBS of 183 mg/dL or higher",
      null,
      "Assessment by a healthcare professional is recommended. A single result does not confirm Patient Level 3."
    ),
    value: fbs,
  };
}

/**
 * Classifies blood pressure using SBP and DBP separately.
 * A single bloodPressure value must not substitute for both measurements.
 */
function classifyBloodPressure(data, patientInfo = {}) {
  const systolic = Number(data?.systolicBP);
  const diastolic = Number(data?.diastolicBP);

  if (
    data?.systolicBP === null ||
    data?.systolicBP === undefined ||
    data?.systolicBP === "" ||
    data?.diastolicBP === null ||
    data?.diastolicBP === undefined ||
    data?.diastolicBP === "" ||
    !Number.isFinite(systolic) ||
    !Number.isFinite(diastolic) ||
    systolic <= 0 ||
    diastolic <= 0
  ) {
    return {
      ...UNKNOWN_STATUS,
      description:
        "Both systolic (SBP) and diastolic (DBP) blood pressure must be positive numeric values for assessment.",
      legacyValue: data?.bloodPressure ?? null,
    };
  }

  if (systolic <= diastolic) {
    return {
      ...UNKNOWN_STATUS,
      description:
        "Systolic blood pressure (SBP) must be greater than diastolic blood pressure (DBP). Please verify the data before assessment.",
      systolic,
      diastolic,
    };
  }

  // When SBP and DBP fall into different ranges, use the higher numerical risk band.
  // This is a system screening rule, not a medical diagnosis.
  let band;

  if (systolic >= 180 || diastolic >= 110) {
    band = "red";
  } else if (systolic >= 160 || diastolic >= 100) {
    band = "orange";
  } else if (systolic >= 140 || diastolic >= 90) {
    band = "yellow";
  } else if (systolic > 120 || diastolic > 80) {
    band = "lightGreen";
  } else {
    band = "white";
  }

  const descriptions = {
    white:
      "This value is within the normal reference range; it does not confirm the absence of disease.",
    lightGreen:
      "This value is within the risk reference range. Follow-up and consideration of risk factors are recommended.",
    yellow:
      "This blood pressure falls within a range that warrants further assessment; it does not confirm Patient Level 1.",
    orange:
      "This blood pressure falls within a range that warrants further assessment; it does not confirm Patient Level 2.",
    red:
      "This blood pressure is in a very high range and requires prompt medical assessment.",
  };

  const labels = {
    white: "Normal reference range",
    lightGreen: "Risk reference range",
    yellow: "Reference range: Numerical Level 1",
    orange: "Reference range: Numerical Level 2",
    red: "Reference range: Numerical Level 3",
  };

  const levels = {
    white: null,
    lightGreen: null,
    yellow: null,
    orange: null,
    red: null,
  };

  return {
    ...createStatus(band, labels[band], levels[band], descriptions[band]),
    systolic,
    diastolic,
  };
}

export function calculateTrafficColor(data) {
  if (!data) {
    return {
      fbs: { ...UNKNOWN_STATUS },
      bloodPressure: { ...UNKNOWN_STATUS },
    };
  }

  const patientInfo = {
    hasConfirmedDiabetes: data.hasConfirmedDiabetes === true,
    hasConfirmedComplications:
      data.hasConfirmedComplications === true,
    controlledByCareTeam: data.controlledByCareTeam === true,
  };

  return {
    fbs: classifyFBS(
      data.bloodSugar,
      data.bloodSugarType,
      patientInfo
    ),
    bloodPressure: classifyBloodPressure(data, patientInfo),
  };
}