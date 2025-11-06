// app/_layout.tsx
import { Stack } from "expo-router";
import { BgGradient } from "@/components/ui/bg-gradient";
import { ThemeProvider, DefaultTheme } from "@react-navigation/native";
import { AuthProvider } from "@/providers/AuthProvider";

const TransparentTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "transparent", // <-- crucial
    card: "transparent", // helps with modals/cards
  },
};

export default function RootLayout() {
  return (
    <AuthProvider>
      <BgGradient>
        <ThemeProvider value={TransparentTheme}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: "transparent" },
            }}
          >
            <Stack.Screen name="onboarding" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen
              name="modal"
              options={{
                presentation: "modal",
                headerShown: true,
                title: "Modal",
              }}
            />
          </Stack>
        </ThemeProvider>
      </BgGradient>
    </AuthProvider>
  );
}
