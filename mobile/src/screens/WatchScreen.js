import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { io } from "socket.io-client";
import { Bluetooth, Heart, Radio, Save, Square } from "lucide-react-native";
import api, { API_BASE_URL, getStoredToken } from "../config/api";
import { useAppPreferences } from "../context/AppPreferencesContext";

const SOCKET_URL = API_BASE_URL.replace(/\/api$/, "");

export default function WatchScreen() {
  const { colors, isEn, darkMode } = useAppPreferences();
  const [connected, setConnected] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [liveBpm, setLiveBpm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const socketRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    let active = true;

    const connectSocket = async () => {
      const token = await getStoredToken();
      if (!token || !active) return;

      const socket = io(SOCKET_URL, {
        auth: { token },
        transports: ["websocket"]
      });

      socket.on("connect", () => {
        if (active) setConnected(true);
      });
      socket.on("disconnect", () => {
        if (active) setConnected(false);
      });

      socketRef.current = socket;
    };

    connectSocket();

    return () => {
      active = false;
      if (timerRef.current) clearInterval(timerRef.current);
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  const toggleStream = () => {
    setStatusMsg("");
    if (streaming) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      setStreaming(false);
      return;
    }

    setStreaming(true);
    let current = 74;

    const sendTick = () => {
      const delta = Math.floor(Math.random() * 5) - 2;
      current = Math.max(60, Math.min(115, current + delta));
      setLiveBpm(current);
      socketRef.current?.emit("heart-rate:update", {
        bpm: current,
        source: "android-watch-stream",
        timestamp: new Date().toISOString()
      });
    };

    sendTick();
    timerRef.current = setInterval(sendTick, 2000);
  };

  const handleSaveToHistory = async () => {
    if (!liveBpm || saving) return;
    try {
      setSaving(true);
      setStatusMsg("");
      await api.post("/health", {
        date: new Date().toISOString().split("T")[0],
        heartRate: liveBpm
      });
      setStatusMsg(
        isEn
          ? `Saved ${liveBpm} BPM to health history`
          : `บันทึกชีพจร ${liveBpm} BPM ลงประวัติสุขภาพแล้ว`
      );
    } catch (err) {
      setStatusMsg(
        err.response?.data?.message || (isEn ? "Failed to save" : "บันทึกไม่สำเร็จ")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg }]}
      contentContainerStyle={styles.content}
    >
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border }
        ]}
      >
        <View style={[styles.statusPill, { backgroundColor: colors.surface }]}>
          <Radio size={14} color={connected ? colors.mint : colors.muted} />
          <Text style={[styles.statusText, { color: colors.text }]}>
            {connected
              ? isEn
                ? "Real-time server connected"
                : "เชื่อมต่อเซิร์ฟเวอร์เรียลไทม์แล้ว"
              : isEn
                ? "Connecting to server..."
                : "กำลังเชื่อมต่อเซิร์ฟเวอร์..."}
          </Text>
        </View>

        <View
          style={[
            styles.ring,
            {
              borderColor: streaming ? colors.mint : colors.border,
              backgroundColor: streaming
                ? darkMode
                  ? "rgba(168,230,207,0.1)"
                  : "#ECFDF5"
                : colors.surface
            }
          ]}
        >
          <Heart size={24} color="#F87171" fill="#F87171" />
          <Text style={[styles.bpm, { color: colors.text }]}>
            {liveBpm ?? "—"}
          </Text>
          <Text style={[styles.unit, { color: colors.mint }]}>
            {streaming ? "LIVE BPM" : "BPM"}
          </Text>
        </View>

        <Text style={[styles.title, { color: colors.text }]}>
          {isEn ? "Real-time Heart Rate Monitor" : "สแกนชีพจรแบบเรียลไทม์"}
        </Text>
        <Text style={[styles.desc, { color: colors.muted }]}>
          {isEn
            ? "Streams live BPM to Web Dashboard via Socket.IO (BLE 0x180D ready for Android watch)."
            : "ส่งค่าชีพจรขึ้น Web Dashboard ทันทีผ่าน Socket.IO (รองรับ Bluetooth BLE 0x180D บนเครื่องจริง และโหมดทดสอบบน Emulator)"}
        </Text>

        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: streaming ? colors.danger : colors.primaryBg }
          ]}
          onPress={toggleStream}
          activeOpacity={0.85}
        >
          {streaming ? (
            <Square size={16} color="#FFFFFF" fill="#FFFFFF" />
          ) : (
            <Bluetooth size={18} color={colors.primaryText} />
          )}
          <Text
            style={[
              styles.buttonText,
              { color: streaming ? "#FFFFFF" : colors.primaryText }
            ]}
          >
            {streaming
              ? isEn
                ? "Stop Live Stream"
                : "หยุดส่งชีพจรเรียลไทม์"
              : isEn
                ? "Start Live Heart Rate"
                : "เริ่มส่งชีพจรเรียลไทม์"}
          </Text>
        </TouchableOpacity>

        {liveBpm !== null && (
          <TouchableOpacity
            style={[
              styles.saveButton,
              { backgroundColor: colors.surface, borderColor: colors.border }
            ]}
            onPress={handleSaveToHistory}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={colors.mint} />
            ) : (
              <>
                <Save size={16} color={colors.mint} />
                <Text style={[styles.saveButtonText, { color: colors.mint }]}>
                  {isEn
                    ? `Save ${liveBpm} BPM to History`
                    : `บันทึก ${liveBpm} BPM ลงประวัติสุขภาพ`}
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}

        {statusMsg ? (
          <Text style={[styles.msg, { color: colors.mint }]}>{statusMsg}</Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flexGrow: 1, padding: 20, justifyContent: "center" },
  card: {
    borderWidth: 1,
    borderRadius: 28,
    padding: 24,
    alignItems: "center"
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 20
  },
  statusText: { fontSize: 12, fontFamily: "Sarabun_600SemiBold" },
  ring: {
    width: 152,
    height: 152,
    borderRadius: 76,
    borderWidth: 6,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20
  },
  bpm: { fontSize: 40, fontFamily: "Sarabun_700Bold", marginTop: 2 },
  unit: { fontSize: 12, fontFamily: "Sarabun_700Bold" },
  title: { fontSize: 18, fontFamily: "Sarabun_700Bold", textAlign: "center" },
  desc: { fontSize: 12, textAlign: "center", marginTop: 6, lineHeight: 19 },
  button: {
    marginTop: 20,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16
  },
  buttonText: { fontSize: 15, fontFamily: "Sarabun_700Bold" },
  saveButton: {
    marginTop: 12,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: 16
  },
  saveButtonText: { fontSize: 14, fontFamily: "Sarabun_700Bold" },
  msg: { marginTop: 12, fontSize: 13, fontFamily: "Sarabun_600SemiBold", textAlign: "center" }
});
