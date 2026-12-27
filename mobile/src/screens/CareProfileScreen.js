import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Globe, LogOut, Moon, Sun, UserRound } from "lucide-react-native";
import { useAuth } from "../context/AuthContext";
import { useAppPreferences } from "../context/AppPreferencesContext";
import api from "../config/api";

export default function CareProfileScreen() {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme, language, toggleLanguage, isEn, colors } =
    useAppPreferences();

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
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg }]}
      contentContainerStyle={styles.content}
    >
      {/* Profile Card */}
      <View
        style={[
          styles.profileCard,
          { backgroundColor: colors.card, borderColor: colors.border }
        ]}
      >
        <View
          style={[
            styles.avatar,
            { backgroundColor: darkMode ? "rgba(168,230,207,0.14)" : "#EFF6FF" }
          ]}
        >
          <UserRound size={26} color={colors.mint} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: colors.text }]}>
            {user?.name || (isEn ? "User" : "ผู้ใช้งาน")}
          </Text>
          <Text style={[styles.email, { color: colors.muted }]}>
            {user?.email || "—"}
          </Text>
        </View>
      </View>

      {/* Appearance & Language Controls */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderColor: colors.border }
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {isEn ? "Preferences" : "ตั้งค่าการแสดงผล"}
        </Text>

        <View style={styles.prefRow}>
          <TouchableOpacity
            style={[
              styles.prefBtn,
              { backgroundColor: colors.surface, borderColor: colors.border }
            ]}
            onPress={toggleTheme}
          >
            {darkMode ? (
              <Sun size={18} color={colors.yellow} />
            ) : (
              <Moon size={18} color={colors.text} />
            )}
            <Text style={[styles.prefBtnText, { color: colors.text }]}>
              {darkMode
                ? isEn
                  ? "Dark Wellness"
                  : "โหมดมืด (Wellness)"
                : isEn
                  ? "Light Mode"
                  : "โหมดสว่าง"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.prefBtn,
              { backgroundColor: colors.surface, borderColor: colors.border }
            ]}
            onPress={toggleLanguage}
          >
            <Globe size={18} color={colors.mint} />
            <Text style={[styles.prefBtnText, { color: colors.text }]}>
              {language === "th" ? "ภาษาไทย (TH)" : "English (EN)"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Follow-ups */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderColor: colors.border }
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {isEn
            ? `Doctor Follow-ups (${followUps.length})`
            : `รายการติดตามผลจากแพทย์ (${followUps.length})`}
        </Text>
        {followUps.length === 0 ? (
          <Text style={[styles.empty, { color: colors.muted }]}>
            {isEn ? "No pending follow-ups" : "ยังไม่มีรายการติดตามผล"}
          </Text>
        ) : (
          followUps.map((fu) => (
            <View
              key={fu._id}
              style={[styles.item, { backgroundColor: colors.surface }]}
            >
              <Text style={[styles.itemTitle, { color: colors.text }]}>
                {fu.note || (isEn ? "Scheduled Follow-up" : "นัดติดตามอาการ")}
              </Text>
              <Text style={[styles.itemSub, { color: colors.yellow }]}>
                {isEn ? "Due:" : "กำหนด:"}{" "}
                {new Date(fu.dueDate).toLocaleDateString(isEn ? "en-GB" : "th-TH")}
              </Text>
            </View>
          ))
        )}
      </View>

      {/* Recommendations */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderColor: colors.border }
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {isEn
            ? `Doctor Recommendations (${recommendations.length})`
            : `คำแนะนำจากแพทย์ (${recommendations.length})`}
        </Text>
        {recommendations.length === 0 ? (
          <Text style={[styles.empty, { color: colors.muted }]}>
            {isEn ? "No recommendations yet" : "ยังไม่มีคำแนะนำจากแพทย์"}
          </Text>
        ) : (
          recommendations.map((rec) => (
            <View
              key={rec._id}
              style={[styles.item, { backgroundColor: colors.surface }]}
            >
              <Text style={[styles.itemTitle, { color: colors.text }]}>
                {rec.title}
              </Text>
              <Text style={[styles.itemSub, { color: colors.muted }]}>
                {rec.detail}
              </Text>
            </View>
          ))
        )}
      </View>

      <TouchableOpacity
        style={[
          styles.logoutBtn,
          { backgroundColor: colors.dangerBg, borderColor: colors.danger }
        ]}
        onPress={logout}
      >
        <LogOut size={18} color={colors.danger} />
        <Text style={[styles.logoutText, { color: colors.danger }]}>
          {isEn ? "Sign Out" : "ออกจากระบบ"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40, gap: 14 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderWidth: 1,
    borderRadius: 24,
    padding: 18
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center"
  },
  name: { fontSize: 18, fontFamily: "Sarabun_700Bold" },
  email: { fontSize: 13, marginTop: 2 },
  sectionCard: { borderWidth: 1, borderRadius: 24, padding: 18 },
  sectionTitle: { fontSize: 15, fontFamily: "Sarabun_700Bold", marginBottom: 12 },
  prefRow: { flexDirection: "row", gap: 10 },
  prefBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 10
  },
  prefBtnText: { fontSize: 12, fontFamily: "Sarabun_700Bold" },
  empty: { fontSize: 13 },
  item: { borderRadius: 16, padding: 12, marginBottom: 8 },
  itemTitle: { fontSize: 14, fontFamily: "Sarabun_600SemiBold" },
  itemSub: { fontSize: 12, marginTop: 3 },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14
  },
  logoutText: { fontSize: 15, fontFamily: "Sarabun_700Bold" }
});
