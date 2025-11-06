// app/quizzes/index.tsx
import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";

export default function Quizzes() {
  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={() => router.push("/quizzes/abc123")}>
        <Text>Ir al Quiz abc123</Text>
      </Pressable>
    </View>
  );
}
