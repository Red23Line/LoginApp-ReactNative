import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  getFirebaseAuthErrorMessage,
  loginWithEmail,
  registerWithEmail,
} from "../services/authService";

type FormMode = "login" | "register";

export default function Index() {
  const router = useRouter();

  const [mode, setMode] = useState<FormMode>("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const cleanUsername = username.trim();
    const cleanEmail = email.trim();

    if (!cleanEmail || !password.trim()) {
      setMessage("Email dan password wajib diisi.");
      return;
    }

    if (!cleanEmail.includes("@")) {
      setMessage("Format email tidak valid.");
      return;
    }

    if (mode === "register") {
      if (!cleanUsername) {
        setMessage("Username wajib diisi.");
        return;
      }
      if (password.length < 6) {
        setMessage("Password minimal 6 karakter.");
        return;
      }
      if (!confirmPassword.trim()) {
        setMessage("Konfirmasi password wajib diisi.");
        return;
      }
      if (password !== confirmPassword) {
        setMessage("Password dan konfirmasi tidak cocok.");
        return;
      }
    }

    try {
      setIsSubmitting(true);
      setMessage("");

      if (mode === "register") {
        await registerWithEmail(cleanUsername, cleanEmail, password);
        router.replace({
          pathname: "/home",
          params: { username: cleanUsername },
        });
      } else {
        const user = await loginWithEmail(cleanEmail, password);
        router.replace({
          pathname: "/home",
          params: {
            username: user.displayName || cleanEmail.split("@")[0],
          },
        });
      }
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code;
      setMessage(getFirebaseAuthErrorMessage(code));
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = (newMode: FormMode) => {
    setMode(newMode);
    setMessage("");
  };

  return (
    <LinearGradient
      colors={["#060911", "#0D1323", "#17153B"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Hero Header */}
          <View style={styles.heroHeader}>
            <View style={styles.brandBadge}>
              <Ionicons name="sparkles" size={14} color="#A78BFA" />
              <Text style={styles.brandBadgeText}>STUDYMATE WORKSPACE</Text>
            </View>

            <Text style={styles.heroTitle}>
              {mode === "login" ? "Welcome back." : "Start organizing."}
            </Text>
            <Text style={styles.heroSubtitle}>
              {mode === "login"
                ? "Masuk untuk melanjutkan progres tugas dan jadwal kuliahmu."
                : "Buat akun baru dan sinkronkan tugas di semua perangkat."}
            </Text>
          </View>

          {/* Dark Form Card */}
          <View style={styles.card}>
            {/* Segmented Switch */}
            <View style={styles.modeSwitch}>
              <Pressable
                style={[
                  styles.modeButton,
                  mode === "login" && styles.activeModeButton,
                ]}
                onPress={() => switchMode("login")}
              >
                <Ionicons
                  name="log-in-outline"
                  size={16}
                  color={mode === "login" ? "#A78BFA" : "#64748B"}
                />
                <Text
                  style={[
                    styles.modeText,
                    mode === "login" && styles.activeModeText,
                  ]}
                >
                  Masuk
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.modeButton,
                  mode === "register" && styles.activeModeButton,
                ]}
                onPress={() => switchMode("register")}
              >
                <Ionicons
                  name="person-add-outline"
                  size={16}
                  color={mode === "register" ? "#A78BFA" : "#64748B"}
                />
                <Text
                  style={[
                    styles.modeText,
                    mode === "register" && styles.activeModeText,
                  ]}
                >
                  Daftar
                </Text>
              </Pressable>
            </View>

            {/* Form Fields */}
            <View style={styles.form}>
              {mode === "register" && (
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Nama Panggilan</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons
                      name="person-outline"
                      size={18}
                      color="#64748B"
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="Contoh: Sean"
                      placeholderTextColor="#64748B"
                      value={username}
                      onChangeText={setUsername}
                    />
                  </View>
                </View>
              )}

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Alamat Email</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail-outline" size={18} color="#64748B" />
                  <TextInput
                    style={styles.input}
                    placeholder="nama@email.com"
                    placeholderTextColor="#64748B"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color="#64748B"
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Minimal 6 karakter"
                    placeholderTextColor="#64748B"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                  />
                  <Pressable
                    onPress={() => setShowPassword(!showPassword)}
                    hitSlop={8}
                  >
                    <Ionicons
                      name={showPassword ? "eye-off-outline" : "eye-outline"}
                      size={18}
                      color="#94A3B8"
                    />
                  </Pressable>
                </View>
              </View>

              {mode === "register" && (
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Konfirmasi Password</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons
                      name="shield-checkmark-outline"
                      size={18}
                      color="#64748B"
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="Ulangi password"
                      placeholderTextColor="#64748B"
                      secureTextEntry={!showConfirmPassword}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                    />
                    <Pressable
                      onPress={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      hitSlop={8}
                    >
                      <Ionicons
                        name={
                          showConfirmPassword
                            ? "eye-off-outline"
                            : "eye-outline"
                        }
                        size={18}
                        color="#94A3B8"
                      />
                    </Pressable>
                  </View>
                </View>
              )}

              {message !== "" && (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={16} color="#F87171" />
                  <Text style={styles.errorMessage}>{message}</Text>
                </View>
              )}

              <Pressable
                onPress={handleSubmit}
                disabled={isSubmitting}
                style={({ pressed }) => [
                  styles.submitWrapper,
                  pressed && styles.pressed,
                ]}
              >
                <LinearGradient
                  colors={["#6366F1", "#8B5CF6"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.submitButton}
                >
                  <Text style={styles.submitText}>
                    {isSubmitting
                      ? "Memproses..."
                      : mode === "login"
                      ? "Masuk ke Workspace"
                      : "Buat Akun Sekarang"}
                  </Text>
                  {!isSubmitting && (
                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                  )}
                </LinearGradient>
              </Pressable>
            </View>
          </View>

          <Text style={styles.footer}>
            Tersinkronisasi otomatis dengan Firebase Cloud
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
    paddingVertical: 40,
  },
  heroHeader: {
    width: "100%",
    maxWidth: 400,
    marginBottom: 24,
  },
  brandBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: "rgba(139, 92, 246, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(167, 139, 250, 0.28)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 14,
  },
  brandBadgeText: {
    color: "#C4B5FD",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: "#F8FAFC",
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 14,
    color: "#94A3B8",
    lineHeight: 21,
  },
  card: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#111827",
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: "#1F2937",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 10,
  },
  modeSwitch: {
    flexDirection: "row",
    backgroundColor: "#090D16",
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: "#1F2937",
    marginBottom: 22,
  },
  modeButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingVertical: 11,
    borderRadius: 11,
  },
  activeModeButton: {
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: "#334155",
  },
  modeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  activeModeText: {
    color: "#F8FAFC",
    fontWeight: "700",
  },
  form: {
    gap: 14,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#CBD5E1",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
  },
  input: {
    flex: 1,
    color: "#F8FAFC",
    fontSize: 14,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.3)",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  errorMessage: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: "#FCA5A5",
    lineHeight: 18,
  },
  submitWrapper: {
    marginTop: 6,
    borderRadius: 14,
    overflow: "hidden",
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.85,
  },
  footer: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 24,
    textAlign: "center",
  },
});