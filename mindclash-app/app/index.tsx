import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "@/providers/AuthProvider";

export default function Index() {
  const { uid, userProfile, loading } = useAuth();

  // Still loading auth state → show spinner
  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  // Not logged in → go to login
  if (!uid) {
    return <Redirect href="/(auth)/login" />;
  }

  // Logged in but onboarding/profile incomplete → go to onboarding
  if (
    !userProfile?.username ||
    !userProfile?.selectedAvatar ||
    !userProfile?.learningGoal
  ) {
    // tweak the route to your first onboarding screen
    return <Redirect href="/(tabs)" />;
  }

  // Logged in & profile complete → go to tabs
  return <Redirect href="/(tabs)/dashboard" />;
}
