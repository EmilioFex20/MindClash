import { useState } from "react";
import { View, TextInput, Pressable, Text } from "react-native";
import { useRouter, Link } from "expo-router";
import { useAuth } from "@/providers/AuthProvider";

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
      <TextInput
        placeholder="Email"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {err && <Text style={{ color: "red" }}>{err}</Text>}
      <Pressable onPress={onSubmit}>
        <Text>Sign in</Text>
      </Pressable>
      <Link href="/(auth)/register">Create account</Link>
    </View>
  );
}
