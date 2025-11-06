// app/(auth)/login.tsx
import { View, Text, TextInput, Pressable, Alert } from "react-native";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { ensureUserDoc } from "@/lib/userDoc";
import { router } from "expo-router";
import { useState } from "react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onLogin = async () => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await ensureUserDoc(cred.user.uid, { email }); // por si faltara
      router.replace("/(tabs)/dashboard");
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo iniciar sesión");
    }
  };

  return (
    <View style={{ padding: 24 }}>
      <Text>Inicia sesión</Text>
      <TextInput placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Pressable onPress={onLogin} style={{ marginTop: 16 }}>
        <Text>Entrar</Text>
      </Pressable>
    </View>
  );
}
