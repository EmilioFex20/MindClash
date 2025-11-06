// app/(auth)/register.tsx
import { View, Text, TextInput, Pressable, Alert } from "react-native";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { ensureUserDoc } from "@/lib/userDoc";
import { router } from "expo-router";
import { useState } from "react";

export default function Register() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState(""); // simple por ahora
  const [password, setPassword] = useState("");

  const onRegister = async () => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      // Opcional: set displayName en Auth
      await updateProfile(cred.user, { displayName: username });

      await ensureUserDoc(cred.user.uid, { email, username });

      router.replace("/(tabs)/dashboard");
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo registrar");
    }
  };

  return (
    <View style={{ padding: 24 }}>
      <Text>Crear cuenta</Text>
      <TextInput placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" />
      <TextInput placeholder="Username" value={username} onChangeText={setUsername} autoCapitalize="none" />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Pressable onPress={onRegister} style={{ marginTop: 16 }}>
        <Text>Registrarme</Text>
      </Pressable>
    </View>
  );
}
