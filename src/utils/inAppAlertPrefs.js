// จัดการการตั้งค่าและการกันแจ้งเตือนซ้ำของ In-App Alert แยกตาม userId (ไม่กระทบ Backend/DB)

export const DEFAULT_ALERT_PREFS = {
  enabled: true,
  dailyTime: "09:00",
  physicalReminder: true,
  mentalReminder: true,
  doctorUpdates: true
};

const PREFS_EVENT = "phd-inapp-alert-prefs-updated";

function safeKey(prefix, userId) {
  return `phd_${prefix}_${userId || "guest"}`;
}

export function getAlertPrefs(userId) {
  try {
    const raw = localStorage.getItem(safeKey("alert_prefs", userId));
    if (!raw) return { ...DEFAULT_ALERT_PREFS };
    return { ...DEFAULT_ALERT_PREFS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_ALERT_PREFS };
  }
}

export function saveAlertPrefs(userId, nextPrefs) {
  try {
    const merged = { ...DEFAULT_ALERT_PREFS, ...nextPrefs };
    localStorage.setItem(safeKey("alert_prefs", userId), JSON.stringify(merged));
    window.dispatchEvent(new CustomEvent(PREFS_EVENT, { detail: merged }));
    return merged;
  } catch {
    return nextPrefs;
  }
}

export function getDismissedAlerts(userId) {
  try {
    const raw = localStorage.getItem(safeKey("alert_dismissed", userId));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function markAlertDismissed(userId, alertId) {
  try {
    const map = getDismissedAlerts(userId);
    map[alertId] = Date.now();
    localStorage.setItem(safeKey("alert_dismissed", userId), JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function getSnoozedAlerts(userId) {
  try {
    const raw = localStorage.getItem(safeKey("alert_snoozed", userId));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function snoozeAlertById(userId, alertId, minutes = 15) {
  try {
    const map = getSnoozedAlerts(userId);
    map[alertId] = Date.now() + minutes * 60 * 1000;
    localStorage.setItem(safeKey("alert_snoozed", userId), JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export { PREFS_EVENT };
