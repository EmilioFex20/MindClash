import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import firestore from "@react-native-firebase/firestore";
import { BottomNavbar } from "@/components/bottom-navbar";

const C = {
  bg: "#0B0B10",
  text: "#F6F7FB",
  muted: "rgba(246,247,251,0.65)",
  card: "#12131A",
  border: "rgba(255,255,255,0.08)",
  primary: "#6D8DFF",
};

type QuizMeta = {
  title: string;
  subject: string;
  difficulty: "Easy" | "Medium" | "Hard";
  questionCount: number;
  maxPoints: number;
};

export default function QuizzesIndex() {
  const router = useRouter();
  const [items, setItems] = useState<{ id: string; data: QuizMeta }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = firestore()
      .collection("quizzes")
      .onSnapshot((snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          data: d.data() as QuizMeta,
        }));
        setItems(list);
        setLoading(false);
      });
    return unsub;
  }, []);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: C.bg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Text
          style={{
            color: C.text,
            fontSize: 24,
            fontWeight: "800",
            marginBottom: 12,
          }}
        >
          Quizzes
        </Text>
        {items.map(({ id, data }) => (
          <Pressable
            key={id}
            onPress={() => router.push(`/quizzes/${id}`)}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: C.card,
                borderColor: C.border,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.text, fontWeight: "800", fontSize: 16 }}>
                {data.title}
              </Text>
              <Text style={{ color: C.muted, marginTop: 4 }}>
                {data.subject} • {data.difficulty} • {data.questionCount}{" "}
                questions
              </Text>
            </View>
            <Text style={{ color: C.primary, fontWeight: "800" }}>
              {data.maxPoints} XP
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <BottomNavbar />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
});
