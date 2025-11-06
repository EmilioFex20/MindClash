// app/onboarding/05-ready.tsx
import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Ready() {
  const finish = async () => {
    await AsyncStorage.setItem("onboardingCompleted", "true");
    // Si integraste registro en el onboarding y ya tienes token, ve directo a tabs:
    // router.replace("/(tabs)/dashboard");
    // Si quieres que después vaya a login/register:
    router.replace("/(auth)/login");
  };

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text>¡Listo para empezar!</Text>
      <Pressable onPress={finish} style={{ marginTop: 20 }}>
        <Text>Continuar</Text>
      </Pressable>
    </View>
  );
}
