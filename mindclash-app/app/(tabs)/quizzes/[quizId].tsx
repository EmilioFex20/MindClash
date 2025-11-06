// app/quizzes/[quizId].tsx
import { View, Text } from "react-native";
import { useLocalSearchParams } from "expo-router";

export default function QuizDetail() {
  const { quizId } = useLocalSearchParams<{ quizId: string }>();
  return (
    <View style={{ padding: 24 }}>
      <Text>Quiz: {quizId}</Text>
    </View>
  );
}
