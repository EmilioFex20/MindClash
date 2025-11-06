// app/onboarding/_layout.tsx
import { Stack } from "expo-router";

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, gestureEnabled: false }}>
      <Stack.Screen name="01-description" />
      <Stack.Screen name="02-welcome" />
      <Stack.Screen name="03-perfil" />
      <Stack.Screen name="04-register" />
      <Stack.Screen name="05-ready" />
    </Stack>
  );
}
