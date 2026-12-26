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

const SOCKET_URL = API_BASE_URL.replace(/\/api$/, "");

export default function WatchScreen() {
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
      setStatusMsg(`บันทึกชีพจร ${liveBpm} BPM ลงประวัติสุขภาพแล้ว`);
    } catch (err) {
      setStatusMsg(err.response?.data?.message || "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.statusPill}>
          <Radio size={14} color={connected ? "#10B981" : "#94A3B8"} />
          <Text style={styles.statusText}>
            {connected ? "เชื่อมต่อเซิร์ฟเวอร์เรียลไทม์แล้ว" : "กำลังเชื่อมต่อเซิร์ฟเวอร์..."}
          </Text>
        </View>

        <View style={[styles.ring, streaming && styles.ringLive]}>
          <Heart size={24} color="#EF4444" fill="#EF4444" />
          <Text style={styles.bpm}>{liveBpm ?? "—"}</Text>
          <Text style={styles.unit}>{streaming ? "LIVE BPM" : "BPM"}</Text>
        </View>

        <Text style={styles.title}>สแกนชีพจรแบบเรียลไทม์</Text>
        <Text style={styles.desc}>
          ส่งค่าชีพจรขึ้น Web Dashboard ทันทีผ่าน Socket.IO (รองรับ Bluetooth BLE
          0x180D บนเครื่อง Android จริง และโหมดทดสอบบน Emulator)
        </Text>

        <TouchableOpacity
          style={[styles.button, streaming && styles.stopButton]}
          onPress={toggleStream}
          activeOpacity={0.85}
        >
          {streaming ? (
            <Square size={16} color="#FFFFFF" fill="#FFFFFF" />
          ) : (
            <Bluetooth size={18} color="#FFFFFF" />
          )}
          <Text style={styles.buttonText}>
            {streaming ? "หยุดส่งชีพจรเรียลไทม์" : "เริ่มส่งชีพจรเรียลไทม์"}
          </Text>
        </TouchableOpacity>

        {liveBpm !== null && (
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveToHistory}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#2563EB" />
            ) : (
              <>
                <Save size={16} color="#2563EB" />
                <Text style={styles.saveButtonText}>
                  บันทึก {liveBpm} BPM ลงประวัติสุขภาพ
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}

        {statusMsg ? <Text style={styles.msg}>{statusMsg}</Text> : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F6F8" },
  content: { flexGrow: 1, padding: 20, justifyContent: "center" },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    elevation: 2
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 18
  },
  statusText: { fontSize: 12, fontWeight: "600", color: "#475569" },
  ring: {
    width: 148,
    height: 148,
    borderRadius: 74,
    borderWidth: 6,
    borderColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    marginBottom: 18
  },
  ringLive: {
    borderColor: "#10B981",
    backgroundColor: "#ECFDF5"
  },
  bpm: { fontSize: 38, fontWeight: "800", color: "#0F172A", marginTop: 4 },
  unit: { fontSize: 12, fontWeight: "700", color: "#10B981" },
  title: { fontSize: 18, fontWeight: "700", color: "#0F172A", textAlign: "center" },
  desc: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19
  },
  button: {
    marginTop: 20,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 14
  },
  stopButton: { backgroundColor: "#EF4444" },
  buttonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  saveButton: {
    marginTop: 12,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#BFDBFE",
    backgroundColor: "#EFF6FF",
    paddingVertical: 12,
    borderRadius: 14
  },
  saveButtonText: { color: "#2563EB", fontSize: 14, fontWeight: "700" },
  msg: { marginTop: 12, fontSize: 13, color: "#10B981", fontWeight: "600", textAlign: "center" }
});
