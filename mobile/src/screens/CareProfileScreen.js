import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { LogOut, UserRound } from "lucide-react-native";
import { useAuth } from "../context/AuthContext";
import api from "../config/api";

export default function CareProfileScreen() {
  const { user, logout } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [followUps, setFollowUps] = useState([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get("/my/recommendations", { params: { status: "active" } }),
      api.get("/my/follow-ups", { params: { status: "pending" } })
    ])
      .then(([recRes, fuRes]) => {
        if (cancelled) return;
        setRecommendations(recRes.data?.recommendations || []);
        setFollowUps(fuRes.data?.followUps || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <UserRound size={26} color="#2563EB" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.name || "ผู้ใช้งาน"}</Text>
          <Text style={styles.email}>{user?.email || "—"}</Text>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>
          รายการติดตามผลจากแพทย์ ({followUps.length})
        </Text>
        {followUps.length === 0 ? (
          <Text style={styles.empty}>ยังไม่มีรายการติดตามผล</Text>
        ) : (
          followUps.map((fu) => (
            <View key={fu._id} style={styles.item}>
              <Text style={styles.itemTitle}>
                {fu.note || "นัดติดตามอาการ"}
              </Text>
              <Text style={styles.itemSub}>
                กำหนด: {new Date(fu.dueDate).toLocaleDateString("th-TH")}
              </Text>
            </View>
          ))
        )}
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>
          คำแนะนำจากแพทย์ ({recommendations.length})
        </Text>
        {recommendations.length === 0 ? (
          <Text style={styles.empty}>ยังไม่มีคำแนะนำจากแพทย์</Text>
        ) : (
          recommendations.map((rec) => (
            <View key={rec._id} style={styles.item}>
              <Text style={styles.itemTitle}>{rec.title}</Text>
              <Text style={styles.itemSub}>{rec.detail}</Text>
            </View>
          ))
        )}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <LogOut size={18} color="#FFFFFF" />
        <Text style={styles.logoutText}>ออกจากระบบ</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F6F8" },
  content: { padding: 20, paddingBottom: 40, gap: 14 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,
    elevation: 2
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center"
  },
  name: { fontSize: 18, fontWeight: "700", color: "#0F172A" },
  email: { fontSize: 13, color: "#64748B", marginTop: 2 },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,
    elevation: 2
  },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: "#0F172A", marginBottom: 10 },
  empty: { fontSize: 13, color: "#94A3B8" },
  item: {
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    padding: 12,
    marginBottom: 8
  },
  itemTitle: { fontSize: 14, fontWeight: "600", color: "#0F172A" },
  itemSub: { fontSize: 12, color: "#64748B", marginTop: 3 },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#EF4444",
    borderRadius: 14,
    paddingVertical: 14
  },
  logoutText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" }
});
