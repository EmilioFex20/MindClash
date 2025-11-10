// app/daily-quiz.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigationTab } from "@/hooks/useNavigationTab";
import {
  ArrowLeft,
  Target,
  Zap,
  Clock,
  Trophy,
  Star,
  Crown,
} from "lucide-react-native";
import { Navbar } from "@/components/navbar";
// import firestore from "@react-native-firebase/firestore"; // (uncomment when wiring stubs)

const C = {
  bg: "#0B0B10",
  card: "#12131A",
  card2: "#151623",
  border: "rgba(255,255,255,0.08)",
  text: "#F6F7FB",
  muted: "rgba(246,247,251,0.65)",
  primary: "#6D8DFF",
  secondary: "#8E88FF",
  success: "#37D67A",
  destructive: "#FF4D4F",
};

type QuizQuestion = {
  id: string;
  subject: string;
  text: string;
  options: string[];
  correct: number;
  points: number; // usually 100
};

const DAILY_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    subject: "Algorithms",
    text: "What’s the average-case time complexity of merge sort?",
    options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
    correct: 1,
    points: 100,
  },
  {
    id: "q2",
    subject: "Networking",
    text: "Which layer does TCP belong to?",
    options: ["Application", "Transport", "Network", "Link"],
    correct: 1,
    points: 100,
  },
  {
    id: "q3",
    subject: "Databases",
    text: "Which is a NoSQL DB?",
    options: ["MySQL", "PostgreSQL", "MongoDB", "SQLite"],
    correct: 2,
    points: 100,
  },
];

const PER_QUESTION_MS = 30000;

// --- optional firestore stubs you can wire later ---
async function hasTakenToday(/* uid: string */) {
  // const todayId = new Date().toISOString().slice(0,10);
  // const snap = await firestore().doc(`daily/${todayId}/claims/${uid}`).get();
  // return snap.exists;
  return false;
}
async function awardDailyOnce(/* uid: string, total: number */) {
  // write claim + increment xp
  return;
}

// --- tiny UI primitives (kept local for portability) ---
const Card = ({ children, style }: any) => (
  <View
    style={[
      {
        backgroundColor: C.card,
        borderColor: C.border,
        borderWidth: StyleSheet.hairlineWidth,
        borderRadius: 16,
        padding: 16,
      },
      style,
    ]}
  >
    {children}
  </View>
);

const PrimaryButton = ({
  onPress,
  children,
  disabled,
  style,
}: any) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    style={({ pressed }) => [
      {
        height: 48,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        opacity: pressed ? 0.9 : 1,
        overflow: "hidden",
        alignSelf: "stretch",
      },
      style,
    ]}
  >
    <LinearGradient
      colors={["#E83CAF", "#4B6AE8"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={StyleSheet.absoluteFill}
    />
    <View style={{ flexDirection: "row", gap: 8, opacity: disabled ? 0.4 : 1 }}>
      {children}
    </View>
  </Pressable>
);

const OutlineButton = ({ onPress, children }: any) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      {
        height: 48,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "transparent",
        borderColor: C.border,
        borderWidth: 1,
        opacity: pressed ? 0.85 : 1,
        flexDirection: "row",
        gap: 8,
      },
    ]}
  >
    {children}
  </Pressable>
);

const GhostIconButton = ({ onPress, children }: any) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      {
        width: 36,
        height: 36,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        borderColor: C.border,
        borderWidth: StyleSheet.hairlineWidth,
        backgroundColor: pressed ? "rgba(255,255,255,0.06)" : "transparent",
      },
    ]}
  >
    {children}
  </Pressable>
);

const Badge = ({ children }: any) => (
  <View
    style={{
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      borderColor: C.border,
      borderWidth: 1,
    }}
  >
    <Text style={{ color: C.text, fontSize: 12, fontWeight: "700" }}>
      {children}
    </Text>
  </View>
);

const ProgressBar = ({
  value,
  height = 8,
}: {
  value: number;
  height?: number;
}) => (
  <View
    style={{
      height,
      backgroundColor: "rgba(255,255,255,0.08)",
      borderRadius: height,
      overflow: "hidden",
    }}
  >
    <View
      style={{
        height: "100%",
        width: `${Math.max(0, Math.min(100, value))}%`,
        backgroundColor: C.primary,
      }}
    />
  </View>
);

// --- screen ---
type QuizState = "start" | "playing" | "results";

export default function DailyQuizScreen() {
  const router = useRouter();
  const { selectedTab, setSelectedTab } = useNavigationTab();
  const [state, setState] = useState<QuizState>("start");
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [remainingMs, setRemainingMs] = useState(PER_QUESTION_MS);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);

  const totalPoints = useMemo(
    () => DAILY_QUESTIONS.reduce((s, q) => s + q.points, 0),
    []
  );
  const q = DAILY_QUESTIONS[idx];
  const timePct = Math.max(
    0,
    Math.min(100, (remainingMs / PER_QUESTION_MS) * 100)
  );
  const progressPct = Math.max(
    0,
    Math.min(100, ((idx + 1) / DAILY_QUESTIONS.length) * 100)
  );

  // preload / eligibility
  useEffect(() => {
    (async () => {
      try {
        // const already = await hasTakenToday(/* uid */);
        const already = await hasTakenToday();
        if (already) {
          Alert.alert(
            "Already completed",
            "Come back tomorrow for a new daily quiz."
          );
          // Optionally navigate away:
          // router.back();
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // per-question timer
  useEffect(() => {
    if (state !== "playing") return;
    setRemainingMs(PER_QUESTION_MS);
    const int = setInterval(() => {
      setRemainingMs((ms) => {
        if (ms <= 1000) {
          clearInterval(int);
          handleAnswerTimeout();
          return 0;
        }
        return ms - 1000;
      });
    }, 1000);
    return () => clearInterval(int);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, idx]);

  function startQuiz() {
    setState("playing");
    setIdx(0);
    setScore(0);
    setSelected(null);
    setRemainingMs(PER_QUESTION_MS);
  }

  function handleAnswer(choice: number) {
    if (state !== "playing" || selected !== null) return;
    setSelected(choice);
    const correct = choice === q.correct;
    if (correct) setScore((s) => s + q.points);
    setTimeout(nextStep, 450); // small feedback delay
  }

  function handleAnswerTimeout() {
    if (selected !== null) return;
    setSelected(-1); // “no answer”
    setTimeout(nextStep, 200);
  }

  function nextStep() {
    if (idx + 1 >= DAILY_QUESTIONS.length) {
      setState("results");
      // awardDailyOnce(/* uid, */ score).catch(() => {});
      return;
    }
    setIdx((i) => i + 1);
    setSelected(null);
  }

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: C.bg,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        {/* Top bar */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <GhostIconButton onPress={() => router.replace("/(tabs)/dashboard")}>
            <ArrowLeft size={18} color={C.text} />
          </GhostIconButton>
          {state === "playing" && (
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <Clock size={16} color={C.muted} />
              <Text
                style={{
                  color: timePct <= 20 ? C.destructive : C.text,
                  fontWeight: "800",
                }}
              >
                {Math.ceil(remainingMs / 1000)}s
              </Text>
            </View>
          )}
        </View>

        {/* START */}
        {state === "start" && (
          <Card className="p-6" style={{ 
              alignItems: "center", 
              gap: 24, 
              paddingVertical: 32,
              borderWidth: 1,
              borderColor: "#989CBE",
            }}>
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 20,
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                marginBottom: 8,
              }}
            >
              <LinearGradient
                colors={["#E83CAF", "#4B6AE8"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <Target size={36} color="#fff" />
            </View>

            <View style={{ alignItems: "center", gap: 8 }}>
              <Text style={{ color: C.text, fontSize: 24, fontWeight: "800" }}>
                Daily Quiz Challenge
              </Text>
              <Text style={{ color: C.muted, textAlign: "center", fontSize: 16 }}>
                Test your CS knowledge across multiple subjects
              </Text>
            </View>

            <View style={{ alignSelf: "stretch", gap: 12, marginVertical: 16 }}>
              <Row label="Questions:" value={String(DAILY_QUESTIONS.length)} />
              <Row label="Time per question:" value="30 seconds" />
              <Row label="Max points:" value={`${totalPoints} XP`} />
            </View>

            <PrimaryButton onPress={startQuiz} style={{ marginTop: 8 }}>
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}>
                Start Quiz
              </Text>
              <Zap size={18} color="#fff" />
            </PrimaryButton>
          </Card>
        )}

        {/* PLAYING */}
        {state === "playing" && (
          <>
            <View style={{ gap: 12, marginBottom: 12 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ color: C.muted }}>
                  Question {idx + 1}/{DAILY_QUESTIONS.length}
                </Text>
                <Text style={{ color: C.text, fontWeight: "800" }}>
                  {score} XP
                </Text>
              </View>
              <ProgressBar value={progressPct} />
            </View>

            <Card>
              <View style={{ alignItems: "center", gap: 6 }}>
                <Badge>{q.subject}</Badge>
                <Text
                  style={{
                    color: C.text,
                    fontWeight: "800",
                    fontSize: 16,
                    textAlign: "center",
                  }}
                >
                  {q.text}
                </Text>
              </View>
            </Card>

            <View style={{ height: 12 }} />
            <Card style={{ backgroundColor: C.card2 }}>
              <Text style={{ color: C.muted, marginBottom: 8 }}>
                Time remaining
              </Text>
              <ProgressBar value={(remainingMs / PER_QUESTION_MS) * 100} />
            </Card>

            <View style={{ height: 12 }} />
            <View style={{ gap: 10 }}>
              {q.options.map((opt, i) => {
                const isActive = selected === i;
                const isCorrect = selected !== null && i === q.correct;
                const isWrong =
                  selected !== null && i === selected && i !== q.correct;
                return (
                  <Pressable
                    key={i}
                    onPress={() => handleAnswer(i)}
                    disabled={selected !== null}
                    style={({ pressed }) => [
                      {
                        borderWidth: 1,
                        borderColor: isActive
                          ? C.primary
                          : isCorrect
                          ? "rgba(55,214,122,0.6)"
                          : isWrong
                          ? "rgba(255,77,79,0.6)"
                          : "rgba(255,255,255,0.12)",
                        backgroundColor: isActive
                          ? "rgba(109,141,255,0.12)"
                          : pressed
                          ? "rgba(255,255,255,0.04)"
                          : "transparent",
                        borderRadius: 12,
                        paddingVertical: 14,
                        paddingHorizontal: 12,
                      },
                    ]}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <View
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 999,
                          backgroundColor: "rgba(255,255,255,0.08)",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Text
                          style={{
                            color: C.text,
                            fontWeight: "800",
                            fontSize: 12,
                          }}
                        >
                          {String.fromCharCode(65 + i)}
                        </Text>
                      </View>
                      <Text style={{ color: C.text }}>{opt}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        {/* RESULTS */}
        {state === "results" && (
          <Card style={{ alignItems: "center", gap: 16 }}>
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 20,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor:
                  score > totalPoints * 0.6 ? C.success : "#EAB308",
              }}
            >
              {score > totalPoints * 0.6 ? (
                <Crown size={36} color="#fff" />
              ) : (
                <Star size={36} color="#fff" />
              )}
            </View>

            <View style={{ alignItems: "center" }}>
              <Text style={{ color: C.text, fontSize: 22, fontWeight: "800" }}>
                {score > totalPoints * 0.6 ? "Awesome!" : "Nice try!"}
              </Text>
              <Text style={{ color: C.muted, textAlign: "center" }}>
                You scored {score} / {totalPoints} XP
              </Text>
            </View>

            <View style={{ alignSelf: "stretch", gap: 8 }}>
              <Row label="Questions" value={String(DAILY_QUESTIONS.length)} />
              <Row label="Time per question" value="30s" />
              <Row label="Max points" value={`${totalPoints} XP`} />
            </View>

            <PrimaryButton onPress={startQuiz}>
              <Text style={{ color: "#0B0B10", fontWeight: "800" }}>
                Try Again
              </Text>
              <Zap size={18} color="#0B0B10" />
            </PrimaryButton>
            <OutlineButton onPress={() => router.back()}>
              <Text style={{ color: C.text, fontWeight: "800" }}>Back</Text>
            </OutlineButton>
          </Card>
        )}
      </ScrollView>
      <Navbar selectedTab={selectedTab} onSelectTab={setSelectedTab} />
    </View>
  );
}

function Row({
  label,
  value,
  valueColor = C.text,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <Text style={{ color: C.muted }}>{label}</Text>
      <Text style={{ color: valueColor, fontWeight: "800" }}>{value}</Text>
    </View>
  );
}
