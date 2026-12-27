import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { HeartPulse, Moon, Sun } from "lucide-react-native";
import { useAuth } from "../context/AuthContext";
import { useAppPreferences } from "../context/AppPreferencesContext";

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const { darkMode, toggleTheme, language, toggleLanguage, isEn, colors } =
    useAppPreferences();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError(isEn ? "Please enter email and password" : "กรุณากรอกอีเมลและรหัสผ่าน");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await login(email, password);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `${isEn ? "Connection failed" : "เชื่อมต่อไม่ได้"}: ${err.message || "Network Error"}`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Top Bar: TH/EN & Dark/Light toggle */}
      <View style={styles.topControls}>
        <TouchableOpacity
          style={[
            styles.ctrlPill,
            { backgroundColor: colors.card, borderColor: colors.border }
          ]}
          onPress={toggleLanguage}
        >
          <Text style={[styles.ctrlText, { color: colors.text }]}>
            {language === "th" ? "TH → EN" : "EN → TH"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.ctrlIcon,
            { backgroundColor: colors.card, borderColor: colors.border }
          ]}
          onPress={toggleTheme}
        >
          {darkMode ? (
            <Sun size={18} color={colors.yellow} />
          ) : (
            <Moon size={18} color={colors.text} />
          )}
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border }
        ]}
      >
        <View
          style={[
            styles.logoWrap,
            { backgroundColor: darkMode ? "rgba(168,230,207,0.14)" : "#2563EB" }
          ]}
        >
          <HeartPulse size={28} color={darkMode ? colors.mint : "#FFFFFF"} />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>Personal Health</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          {isEn
            ? "Sign in with your account to track wellness and sync your smartwatch."
            : "เข้าสู่ระบบด้วยบัญชีเดียวกับเว็บเพื่อติดตามสุขภาพและเชื่อมต่อนาฬิกา"}
        </Text>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.muted }]}>
            {isEn ? "Email" : "อีเมล"}
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text
              }
            ]}
            placeholder="you@example.com"
            placeholderTextColor={colors.muted}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.muted }]}>
            {isEn ? "Password" : "รหัสผ่าน"}
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text
              }
            ]}
            placeholder="••••••••"
            placeholderTextColor={colors.muted}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>

        {error ? (
          <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
        ) : null}

        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: colors.primaryBg },
            loading && styles.buttonDisabled
          ]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.primaryText} />
          ) : (
            <Text style={[styles.buttonText, { color: colors.primaryText }]}>
              {isEn ? "Sign In" : "เข้าสู่ระบบ"}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkRow}
          onPress={() => navigation.navigate("Register")}
        >
          <Text style={[styles.linkMuted, { color: colors.muted }]}>
            {isEn ? "Don't have an account? " : "ยังไม่มีบัญชี? "}
          </Text>
          <Text style={[styles.linkAccent, { color: colors.mint }]}>
            {isEn ? "Register" : "สมัครสมาชิก"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  topControls: {
    position: "absolute",
    top: 48,
    right: 20,
    flexDirection: "row",
    gap: 8
  },
  ctrlPill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: "center"
  },
  ctrlIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  ctrlText: { fontSize: 12, fontFamily: "Sarabun_700Bold" },
  card: {
    borderWidth: 1,
    borderRadius: 28,
    padding: 24
  },
  logoWrap: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16
  },
  title: { fontSize: 24, fontFamily: "Sarabun_700Bold" },
  subtitle: { fontSize: 13, marginTop: 6, marginBottom: 20, lineHeight: 20 },
  fieldGroup: { marginBottom: 14 },
  label: { fontSize: 12, fontFamily: "Sarabun_600SemiBold", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15
  },
  error: { fontSize: 13, marginBottom: 12 },
  button: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { fontSize: 15, fontFamily: "Sarabun_700Bold" },
  linkRow: { flexDirection: "row", justifyContent: "center", marginTop: 18 },
  linkMuted: { fontSize: 13 },
  linkAccent: { fontSize: 13, fontFamily: "Sarabun_700Bold" }
});
