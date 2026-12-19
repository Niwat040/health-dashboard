export function getMoodLabel(mood, t) {
  const moodKeys = {
    "\u0e1b\u0e01\u0e15\u0e34": "mood.normal",
    "\u0e40\u0e04\u0e23\u0e35\u0e22\u0e14": "mood.stressed",
    "\u0e40\u0e04\u0e23\u0e35\u0e22\u0e14\u0e21\u0e32\u0e01": "mood.highlyStressed",
  };

  const key = moodKeys[mood];

  return key ? t(key) : mood || t("common.unknown");
}