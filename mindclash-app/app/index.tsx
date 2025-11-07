// app/index.tsx
import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "@/providers/AuthProvider";

export default function Index() {
  const { uid, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!uid) return <Redirect href="/(auth)/login" />;

  const incomplete =
    !userProfile?.username ||
    !userProfile?.selectedAvatar ||
    !userProfile?.learningGoal;

  if (incomplete) return <Redirect href="/onboarding" />; // ✅ was "/(tabs)" by mistake

  return <Redirect href="/(tabs)/dashboard" />;
}
