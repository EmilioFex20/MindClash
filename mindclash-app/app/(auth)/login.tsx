import { useState } from "react";
import { View, TextInput, Pressable, Text, StyleSheet } from "react-native";
import { useRouter, Link } from "expo-router";
import { useAuth } from "@/providers/AuthProvider";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/theme";
import { black } from "react-native-paper/lib/typescript/styles/themes/v2/colors";

export default function Login() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);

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
            <Ionicons name="person" size={28} color="#6366F1" />
          </View>
          <Text style={styles.h3}>Login</Text>
          <Text style={styles.mutedSmall}>Enter email and password</Text>
        </View>
        {err && <Text style={{ color: "red" }}>{err}</Text>}
        <View style={{ gap: 8 }}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            placeholder="Email"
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
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={styles.container}
          />
        </View>
        <Link href="/(auth)/register" style={styles.h3}>
          Create account
        </Link>
        <Pressable onPress={onSubmit}>
          <Text style={styles.h3}>Sign in</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    borderRadius: 10,
  },
  h2: {
    fontSize: 26,
    fontWeight: "700",
    color: Colors.titleText,
    textAlign: "center",
  },
  h3: { fontSize: 22, fontWeight: "700", color: Colors.titleText },
  muted: { fontSize: 20, color: Colors.text, textAlign: "center" },
  mutedSmall: { fontSize: 12, color: Colors.text },
  label: { fontSize: 15, fontWeight: "600", color: Colors.titleText },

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
    backgroundColor: Colors.foreground,
    alignItems: "center",
    justifyContent: "center",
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
