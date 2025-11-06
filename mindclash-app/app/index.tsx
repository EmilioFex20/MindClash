// app/index.tsx
import { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Redirect } from "expo-router";

export default function Index() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [onboardingDone, setOnboardingDone] = useState<boolean>(false);

  useEffect(() => {
    let unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });

    (async () => {
      const flag = await AsyncStorage.getItem("onboardingCompleted");
      setOnboardingDone(flag === "true");
      setReady(true);
    })();

    return () => unsub();
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  if (user) return <Redirect href="/(tabs)/dashboard" />;
  if (!onboardingDone) return <Redirect href="/onboarding/01-description" />;
  return <Redirect href="/(auth)/login" />;
}
