import { useState } from "react";
import { View, TextInput, Pressable, Text, StyleSheet } from "react-native";
import { useRouter, Link } from "expo-router";
import { useAuth } from "@/providers/AuthProvider";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/theme";
import { LinearGradient } from "expo-linear-gradient";
import { black } from "react-native-paper/lib/typescript/styles/themes/v2/colors";

export default function Login() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const isLoginMode = true; // Ya que estamos en la página de login

  async function onSubmit() {
    setErr(null);
    try {
      await signIn(email, password);
      router.replace("/(tabs)");
    } catch (e: any) {
      setErr(e?.message ?? "Login failed");
    }
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12, justifyContent: "center" }}>
      <View style={{ gap: 20 }}>
        <View style={{ alignItems: "center", gap: 8 }}>
          <View style={styles.badge}>
            <LinearGradient
              colors={["#d936e2", "#9f5df6", "#496fff"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Ionicons name="person" size={28} color="white" />
          </View>
          <Text style={styles.h3}>Login</Text>
          <Text style={styles.mutedSmall}>Enter email and password</Text>
        </View>
        {err && <Text style={{ color: "red" }}>{err}</Text>}
        <View style={{ gap: 8 }}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            placeholder="Email"
            placeholderTextColor="#6a6c88"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            style={styles.container}
          />
        </View>
        <View style={{ gap: 8 }}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            placeholder="Password"
            placeholderTextColor="#6a6c88"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={styles.container}
          />
        </View>
        <View style={styles.buttonsContainer}>
          <Pressable style={styles.buttonContainer} onPress={() => router.push("/(auth)/register")}>
            <View style={[styles.button, styles.inactiveButton]}>
              <Text style={[styles.buttonText, styles.inactiveButtonText]}>Create account</Text>
            </View>
          </Pressable>

          <Pressable style={styles.buttonContainer} onPress={onSubmit}>
            <LinearGradient
              colors={["#d936e2", "#8e54e9"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.button}
            >
              <Text style={styles.buttonText}>Sign in</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#101123",
    borderRadius: 10,
    color: "white",
    padding: 10,
    borderWidth: 1,
    borderColor: "#6a6c88",
  },
  buttonsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 20,
  },
  buttonContainer: {
    width: 140,
    height: 48,
    borderRadius: 12,
    overflow: "hidden",
    marginVertical: 8,
  },
  button: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },
  inactiveButton: {
    backgroundColor: "#1f2037",
    borderWidth: 1,
    borderColor: "#2a2b46",
  },
  inactiveButtonText: {
    color: "#6a6c88",
  },
  h2: {
    fontSize: 26,
    fontWeight: "700",
    color: Colors.titleText,
    textAlign: "center",
  },
  h3: { fontSize: 22, fontWeight: "700", color: "white" },
  muted: { fontSize: 20, color: Colors.text, textAlign: "center" },
  mutedSmall: { fontSize: 12, color: Colors.text },
  label: { fontSize: 15, fontWeight: "600", color: "white" },

  input: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: Colors.foreground,
    borderWidth: 1,
    borderColor: Colors.text,
    color: Colors.text,
  },

  badge: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#590655",
    overflow: "hidden",
    position: "relative",
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    justifyContent: "center",
  },
  avatarCard: {
    width: "32%",
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: Colors.foreground,
    paddingVertical: 10,
    alignItems: "center",
  },
  avatarCardSelected: {
    borderColor: "#6366F1",
    backgroundColor: "rgba(99,102,241,0.08)",
  },
  avatarName: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
    textAlign: "center",
  },

  goalCard: {
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: Colors.foreground,
    padding: 12,
  },
  goalCardSelected: {
    borderColor: "#6366F1",
    backgroundColor: "rgba(99,102,241,0.08)",
  },
  goalTitle: { fontSize: 15, fontWeight: "700", color: Colors.titleText },

  summary: {
    width: "100%",
    backgroundColor: "#F3F4F6",
    borderRadius: 14,
    padding: 12,
    gap: 6,
  },
  summaryTitle: { fontSize: 13, fontWeight: "700", color: "#111827" },

  footer: { padding: 16 },
  cta: { width: "100%", borderRadius: 16, overflow: "hidden" },
  ctaGradient: {
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  ctaText: { color: "white", fontSize: 16, fontWeight: "700" },

  progressTrack: {
    height: 8,
    borderRadius: 8,
    backgroundColor: "#E5E7EB",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 8,
    backgroundColor: "#6366F1",
  },
});
