import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { HeartPulse } from "lucide-react-native";
import { useAuth } from "../context/AuthContext";
import { useAppPreferences } from "../context/AppPreferencesContext";

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const { darkMode, isEn, colors } = useAppPreferences();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password) {
      setError(isEn ? "Please fill in all fields" : "กรุณากรอกข้อมูลให้ครบทุกช่อง");
      return;
    }
    if (password.length < 6) {
      setError(
        isEn
          ? "Password must be at least 6 characters"
          : "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"
      );
      return;
    }
    if (password !== confirmPassword) {
      setError(
        isEn ? "Passwords do not match" : "รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน"
      );
      return;
    }

    try {
      setLoading(true);
      setError("");
      await register(name, email, password);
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
      <ScrollView contentContainerStyle={styles.scroll}>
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

          <Text style={[styles.title, { color: colors.text }]}>
            {isEn ? "Create Account" : "สมัครสมาชิก"}
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            {isEn
              ? "Register your personal wellness account to sync with your smartwatch."
              : "สร้างบัญชีผู้ใช้งานทั่วไปเพื่อติดตามสุขภาพและเชื่อมต่อนาฬิกา"}
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.muted }]}>
              {isEn ? "Full Name" : "ชื่อ-นามสกุล"}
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
              placeholder={isEn ? "Full name" : "สมหญิง ทดสอบ"}
              placeholderTextColor={colors.muted}
              value={name}
              onChangeText={setName}
            />
          </View>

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
              {isEn ? "Password (min 6 chars)" : "รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)"}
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

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.muted }]}>
              {isEn ? "Confirm Password" : "ยืนยันรหัสผ่าน"}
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
              value={confirmPassword}
              onChangeText={setConfirmPassword}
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
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.primaryText} />
            ) : (
              <Text style={[styles.buttonText, { color: colors.primaryText }]}>
                {isEn ? "Register" : "สมัครสมาชิก"}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={[styles.linkMuted, { color: colors.muted }]}>
              {isEn ? "Already have an account? " : "มีบัญชีอยู่แล้ว? "}
            </Text>
            <Text style={[styles.linkAccent, { color: colors.mint }]}>
              {isEn ? "Sign In" : "เข้าสู่ระบบ"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: "center", padding: 20 },
  card: { borderWidth: 1, borderRadius: 28, padding: 24 },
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
  fieldGroup: { marginBottom: 12 },
  label: { fontSize: 12, fontFamily: "Sarabun_600SemiBold", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15
  },
  error: { fontSize: 13, marginBottom: 12 },
  button: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 6
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { fontSize: 15, fontFamily: "Sarabun_700Bold" },
  linkRow: { flexDirection: "row", justifyContent: "center", marginTop: 18 },
  linkMuted: { fontSize: 13 },
  linkAccent: { fontSize: 13, fontFamily: "Sarabun_700Bold" }
});
