import React, { useEffect, useMemo, useState, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import firestore from "@react-native-firebase/firestore";
import auth from "@react-native-firebase/auth";
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  XCircle,
  Trophy,
  ChevronRight,
  Target,
  Zap,
} from "lucide-react-native";

const C = {
  bg: "#0B0B10",
  card: "#12131A",
  border: "rgba(255,255,255,0.08)",
  text: "#F6F7FB",
  muted: "rgba(246,247,251,0.65)",
  primary: "#6D8DFF",
  success: "#37D67A",
  destructive: "#FF4D4F",
  xp: "#FFB020",
};

type Question = {
  id: string;
  subject: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: "Easy" | "Medium" | "Hard";
  points: number;
};

type QuizDoc = {
  title: string;
  subject: string;
  difficulty: "Easy" | "Medium" | "Hard";
  timePerQuestion?: number; // default 30
  questionCount?: number; // optional cached metadata
  maxPoints?: number; // optional cached metadata
};

const SUBJECT_FIELD: Record<string, string> = {
  Programming: "programmingProgress",
  Algorithms: "algorithmsProgress",
  Databases: "databasesProgress",
  Networking: "networkingProgress",
  "AI/ML": "aiProgress",
  Security: "securityProgress",
};

const PROGRESS_DELTA_PER_CORRECT = 5; // pct points (tune this)
const MAX_PROGRESS = 100;

type QuizState = "start" | "playing" | "feedback" | "complete";

const Card = ({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: any;
}) => (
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
}: {
  onPress?: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    style={({ pressed }) => [
      {
        height: 48,
        borderRadius: 12,
        backgroundColor: disabled ? "rgba(109,141,255,0.4)" : C.primary,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 8,
        opacity: pressed ? 0.9 : 1,
      },
    ]}
  >
    <Text style={{ color: "#0B0B10", fontWeight: "700" }}>{children}</Text>
  </Pressable>
);
const OutlineButton = ({
  onPress,
  children,
}: {
  onPress?: () => void;
  children: React.ReactNode;
}) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      {
        height: 48,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: C.border,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 8,
        opacity: pressed ? 0.85 : 1,
      },
    ]}
  >
    <Text style={{ color: C.text, fontWeight: "700" }}>{children}</Text>
  </Pressable>
);
const GhostIconButton = ({
  onPress,
  children,
}: {
  onPress?: () => void;
  children: React.ReactNode;
}) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      {
        width: 36,
        height: 36,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: C.border,
        backgroundColor: pressed ? "rgba(255,255,255,0.06)" : "transparent",
      },
    ]}
  >
    {children}
  </Pressable>
);
const Badge = ({ children }: { children: React.ReactNode }) => (
  <View
    style={{
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: "rgba(255,255,255,0.08)",
    }}
  >
    <Text style={{ color: C.text, fontSize: 12, fontWeight: "700" }}>
      {children}
    </Text>
  </View>
);
const ProgressBar = ({ value }: { value: number }) => (
  <View
    style={{
      height: 8,
      backgroundColor: "rgba(255,255,255,0.08)",
      borderRadius: 8,
      overflow: "hidden",
    }}
  >
    <View
      style={{
        height: "100%",
        width: `${Math.min(100, Math.max(0, value))}%`,
        backgroundColor: C.primary,
      }}
    />
  </View>
);

const PROGRESS_DELTA_PER_PERFECT = 8; // tweak as you like

export async function awardQuizOnceAndUpdateProgress(opts: {
  uid: string;
  quizId: string | string[];
  points: number;
  subject?: string; // e.g., quiz.subject
  mirrorToProfile?: boolean; // true if you also keep xp on users/{uid}
}): Promise<boolean> {
  const { uid, quizId, points, subject, mirrorToProfile } = opts;
  const qid = Array.isArray(quizId) ? quizId[0] : quizId;

  const claimRef = firestore().doc(`users/${uid}/claims/quiz_${qid}`);
  const progressRef = firestore().doc(`users/${uid}/meta/progress`);
  const profileRef = firestore().doc(`users/${uid}`);

  // normalize subject mapping, ignore unknown labels
  const subjField =
    subject && SUBJECT_FIELD[subject.trim() as keyof typeof SUBJECT_FIELD];

  let awarded = false;

  await firestore().runTransaction(async (tx) => {
    // 1) Only once per quiz
    const claimSnap = await tx.get(claimRef);
    if (claimSnap.exists()) return; // already awarded before

    // 2) Create claim (immutable audit)
    tx.set(claimRef, {
      type: "quiz_award",
      quizId: qid,
      points,
      createdAt: firestore.FieldValue.serverTimestamp(),
    });

    // 3) Update progress totals
    const progSnap = await tx.get(progressRef);
    const curr = progSnap.exists() ? (progSnap.data() as any) : {};

    const update: any = {
      totalXp: firestore.FieldValue.increment(points),
      quizzesCompleted: firestore.FieldValue.increment(1),
      updatedAt: firestore.FieldValue.serverTimestamp(),
    };

    if (subjField) {
      const currentVal = Number(curr[subjField] ?? 0);
      update[subjField] = Math.min(
        MAX_PROGRESS,
        currentVal + PROGRESS_DELTA_PER_PERFECT
      );
    }

    tx.set(progressRef, update, { merge: true });

    // 4) (optional) mirror to users/{uid}
    if (mirrorToProfile) {
      tx.set(
        profileRef,
        {
          xp: firestore.FieldValue.increment(points),
          totalPoints: firestore.FieldValue.increment(points),
          updatedAt: firestore.FieldValue.serverTimestamp(),
          quizzesCompleted: firestore.FieldValue.increment(1),
        },
        { merge: true }
      );
    }

    awarded = true;
  });

  return awarded;
}

export default function QuizByIdScreen() {
  const router = useRouter();
  const { quizId } = useLocalSearchParams<{ quizId: string }>();

  const [quiz, setQuiz] = useState<QuizDoc | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [perfectSoFar, setPerfectSoFar] = useState(true);

  // quiz state
  const [state, setState] = useState<QuizState>("start");
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const awardRanRef = useRef(false);
  const q = questions[qIndex];
  const progress = ((qIndex + 1) / Math.max(1, questions.length)) * 100;
  const timePer = quiz?.timePerQuestion ?? 30;
  useEffect(() => {
    // only when the results screen is showing
    if (state !== "complete") {
      awardRanRef.current = false; // reset guard if they leave results and retry
      return;
    }

    const totalQuestions = questions.length;
    const isPerfect = perfectSoFar && correctCount === totalQuestions;
    if (!isPerfect) return;

    if (awardRanRef.current) return; // already attempted
    awardRanRef.current = true;

    const uid = auth().currentUser?.uid;
    if (!uid) return;

    const totalQuizPoints = questions.reduce((s, q) => s + q.points, 0);

    awardQuizOnceAndUpdateProgress({
      uid,
      quizId: String(quizId),
      points: totalQuizPoints,
      subject: quiz?.subject, // optional: bumps that subject bar
      mirrorToProfile: true,
    }).catch(() => {
      // if it failed (e.g., offline), allow a retry on next render
      awardRanRef.current = false;
    });
  }, [state, perfectSoFar, correctCount, questions, quizId, quiz?.subject]);

    // Load quiz meta + questions
  useEffect(() => {
    if (!quizId) {
      console.log("No quizId provided");
      return;
    }
    console.log("Loading quiz with ID:", quizId);
    
    const ref = firestore().doc(`quizzes/${quizId}`);
    const unsubQuiz = ref.onSnapshot((snap) => {
      console.log("Quiz doc exists:", snap.exists);
      if (!snap.exists) {
        console.log("Quiz not found in Firebase");
        Alert.alert("Not found", "This quiz no longer exists.");
        router.back();
        return;
      }
      const data = snap.data() as QuizDoc;
      console.log("Quiz data:", data);
      setQuiz(data);
    });    console.log("Loading questions for quiz:", quizId);
    const unsubQs = firestore()
      .collection(`quizzes/${quizId}/questions`)
      .orderBy("order", "asc") // if you store an 'order' field
      .onSnapshot((snap) => {
        console.log("Questions snapshot size:", snap.size);
        const list: Question[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Question, "id">),
        }));
        setQuestions(list);
        setLoading(false);
      });

    return () => {
      unsubQuiz();
      unsubQs();
    };
  }, [quizId]);

  // Timer
  useEffect(() => {
    if (state !== "playing") return;
    if (timeLeft <= 0) {
      handleTimeUp();
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [state, timeLeft]);

  const startQuiz = () => {
    if (!questions.length) return;
    setState("playing");
    setQIndex(0);
    setScore(0);
    setCorrectCount(0);
    setSelected(null);
    setAnswers([]);
    setTimeLeft(timePer);
  };

  // when answering:
  const handleAnswer = (idx: number) => {
    if (selected !== null || state !== "playing") return;
    setSelected(idx);

    const isCorrect = idx === q.correctAnswer;
    if (!isCorrect) setPerfectSoFar(false);

    if (isCorrect) {
      setScore((s) => s + q.points);
      setCorrectCount((c) => c + 1);
    }

    setAnswers((arr) => [...arr, isCorrect]);
    setState("feedback");
  };

  // when time runs out, that’s also not perfect
  const handleTimeUp = () => {
    if (state !== "playing") return;
    setSelected(-1);
    setPerfectSoFar(false);
    setAnswers((arr) => [...arr, false]);
    setState("feedback");
  };

  // when restarting a new attempt, reset flag
  const restart = () => {
    setState("start");
    setQIndex(0);
    setSelected(null);
    setScore(0);
    setCorrectCount(0);
    setAnswers([]);
    setTimeLeft(timePer);
    setPerfectSoFar(true);
  };

  const nextQuestion = () => {
    if (qIndex < questions.length - 1) {
      setQIndex((i) => i + 1);
      setSelected(null);
      setTimeLeft(timePer);
      setState("playing");
    } else {
      setState("complete");
    }
  };

  const rating = useMemo(() => {
    const pct = (correctCount / Math.max(1, questions.length)) * 100;
    if (pct >= 90)
      return { label: "Excellent!", emoji: "🏆", color: "#FFB020" };
    if (pct >= 70)
      return { label: "Great Job!", emoji: "⭐", color: "#6D8DFF" };
    if (pct >= 50)
      return { label: "Good Work!", emoji: "👍", color: "#37D67A" };
    return { label: "Keep Practicing!", emoji: "💪", color: "#FF8C42" };
  }, [correctCount, questions.length]);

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

  if (!quiz || !questions.length) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: C.bg,
          alignItems: "center",
          justifyContent: "center",
          padding: 16,
        }}
      >
        <Text style={{ color: C.muted, textAlign: "center" }}>
          This quiz is empty.
        </Text>
      </View>
    );
  }

  // --- START screen
  if (state === "start") {
    const maxPoints = 100;
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          <Pressable
            onPress={() => router.replace("/(tabs)/daily-quiz")}
            style={{ marginBottom: 12, alignSelf: "flex-start" }}
          >
            <GhostIconButton>
              <ArrowLeft size={18} color={C.text} />
            </GhostIconButton>
          </Pressable>

          <Card style={{ alignItems: "center", gap: 16 }}>
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 20,
                backgroundColor: C.primary,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Target size={36} color="#fff" />
            </View>

            <View style={{ alignItems: "center", gap: 4 }}>
              <Text style={{ color: C.text, fontSize: 22, fontWeight: "800" }}>
                {quiz.title}
              </Text>
              <Text style={{ color: C.muted }}>
                {quiz.subject} • {quiz.difficulty}
              </Text>
            </View>

            <InfoRow label="Questions:" value={`${questions.length}`} />
            <InfoRow label="Time per question:" value={`${timePer} seconds`} />
            <InfoRow label="Max points:" value={`${maxPoints} XP`} />

            <PrimaryButton onPress={startQuiz}>
              <Text style={{ color: "#0B0B10", fontWeight: "700" }}>
                Start Quiz
              </Text>
              <Zap size={18} color="#0B0B10" />
            </PrimaryButton>
          </Card>
        </ScrollView>
      </View>
    );
  }

  // --- PLAYING screen
  if (state === "playing") {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          <View style={{ gap: 12, marginBottom: 12 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <GhostIconButton onPress={() => setState("start")}>
                <ArrowLeft size={18} color={C.text} />
              </GhostIconButton>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <Clock size={16} color={C.muted} />
                <Text
                  style={{
                    color: timeLeft <= 10 ? C.destructive : C.text,
                    fontWeight: "800",
                  }}
                >
                  {timeLeft}s
                </Text>
              </View>
            </View>

            <View style={{ gap: 6 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={{ color: C.muted }}>
                  Question {qIndex + 1} of {questions.length}
                </Text>
                <Badge>{q.difficulty}</Badge>
              </View>
              <ProgressBar value={progress} />
            </View>
          </View>

          <Card style={{ gap: 10 }}>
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
                {q.question}
              </Text>
            </View>
          </Card>

          <View style={{ marginTop: 12, gap: 8 }}>
            {q.options.map((opt, idx) => (
              <Pressable
                key={idx}
                onPress={() => handleAnswer(idx)}
                disabled={selected !== null}
                style={({ pressed }) => [
                  {
                    borderWidth: 1,
                    borderColor: "rgba(255,255,255,0.12)",
                    borderRadius: 12,
                    paddingVertical: 14,
                    paddingHorizontal: 12,
                    backgroundColor: pressed
                      ? "rgba(109,141,255,0.12)"
                      : "transparent",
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
                      style={{ color: C.text, fontWeight: "800", fontSize: 12 }}
                    >
                      {String.fromCharCode(65 + idx)}
                    </Text>
                  </View>
                  <Text style={{ color: C.text, fontSize: 14 }}>{opt}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  }

  // --- FEEDBACK screen
  if (state === "feedback") {
    const isCorrect = selected === q.correctAnswer;
    const isTimeUp = selected === -1;
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          <Card
            style={{
              gap: 12,
              backgroundColor: isCorrect
                ? "rgba(55,214,122,0.06)"
                : "rgba(255,77,79,0.06)",
              borderColor: isCorrect
                ? "rgba(55,214,122,0.25)"
                : "rgba(255,77,79,0.25)",
            }}
          >
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 999,
                alignSelf: "center",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isCorrect
                  ? "rgba(55,214,122,0.2)"
                  : "rgba(255,77,79,0.2)",
              }}
            >
              {isTimeUp ? (
                <Clock size={28} color={C.destructive} />
              ) : isCorrect ? (
                <CheckCircle size={28} color={C.success} />
              ) : (
                <XCircle size={28} color={C.destructive} />
              )}
            </View>
            <View style={{ alignItems: "center", gap: 4 }}>
              <Text
                style={{
                  color: isCorrect ? C.success : C.destructive,
                  fontSize: 20,
                  fontWeight: "800",
                }}
              >
                {isTimeUp
                  ? "Time’s Up!"
                  : isCorrect
                  ? "Correct!"
                  : "Incorrect!"}
              </Text>
              {isCorrect && (
                <Text style={{ color: C.success, fontWeight: "700" }}>
                  +{q.points} XP
                </Text>
              )}
            </View>
            <View style={{ gap: 6 }}>
              <Text style={{ color: C.text, fontWeight: "700" }}>
                Correct Answer:
              </Text>
              <Text style={{ color: C.muted }}>
                {String.fromCharCode(65 + q.correctAnswer)}.{" "}
                {q.options[q.correctAnswer]}
              </Text>
            </View>
            <View style={{ gap: 6 }}>
              <Text style={{ color: C.text, fontWeight: "700" }}>
                Explanation:
              </Text>
              <Text style={{ color: C.muted }}>{q.explanation}</Text>
            </View>
          </Card>

          <View style={{ height: 12 }} />
          <PrimaryButton onPress={nextQuestion}>
            <Text style={{ color: "#0B0B10", fontWeight: "700" }}>
              {qIndex < questions.length - 1 ? "Next Question" : "View Results"}
            </Text>
            <ChevronRight size={18} color="#0B0B10" />
          </PrimaryButton>
        </ScrollView>
      </View>
    );
  }

  // --- COMPLETE screen
  if (state === "complete") {
    const pct = Math.round(
      (correctCount / Math.max(1, questions.length)) * 100
    );
    const isPerfect = perfectSoFar && correctCount === questions.length;
    const rating =
      pct >= 90
        ? { text: "Excellent!", emoji: "🏆", color: "#FFB020" }
        : pct >= 70
        ? { text: "Great Job!", emoji: "⭐", color: "#6D8DFF" }
        : pct >= 50
        ? { text: "Good Work!", emoji: "👍", color: "#37D67A" }
        : { text: "Keep Practicing!", emoji: "💪", color: "#FF8C42" };

    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          <Card style={{ alignItems: "center", gap: 16 }}>
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 20,
                backgroundColor: C.success,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Trophy size={36} color="#fff" />
            </View>

            <View style={{ alignItems: "center", gap: 4 }}>
              <Text style={{ color: C.text, fontSize: 22, fontWeight: "800" }}>
                Quiz Complete!
              </Text>
              <Text
                style={{ color: rating.color, fontSize: 18, fontWeight: "800" }}
              >
                {rating.emoji} {rating.text}
              </Text>
            </View>

            <View style={{ alignSelf: "stretch", gap: 12 }}>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Stat title="Total XP" value={String(score)} />
                <Stat title="Accuracy" value={`${pct}%`} />
              </View>
              <View style={{ alignItems: "center" }}>
                <Text
                  style={{ color: C.text, fontWeight: "800", fontSize: 18 }}
                >
                  {correctCount}/{questions.length}
                </Text>
                <Text style={{ color: C.muted }}>Correct Answers</Text>
              </View>
            </View>

            <View style={{ alignSelf: "stretch", gap: 10 }}>
              <PrimaryButton onPress={restart}>
                <Text style={{ color: "#0B0B10", fontWeight: "700" }}>
                  Try Again
                </Text>
              </PrimaryButton>
              <OutlineButton
                onPress={() => router.replace("/(tabs)/dashboard")}
              >
                <Text style={{ color: C.text, fontWeight: "700" }}>
                  Back to Dashboard
                </Text>
              </OutlineButton>
            </View>
          </Card>
        </ScrollView>
      </View>
    );
  }

  return null;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{
        alignSelf: "stretch",
        flexDirection: "row",
        justifyContent: "space-between",
      }}
    >
      <Text style={{ color: C.muted, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: C.text, fontWeight: "700" }}>{value}</Text>
    </View>
  );
}
function Stat({ title, value }: { title: string; value: string }) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        paddingVertical: 8,
        borderRadius: 12,
        backgroundColor: "rgba(255,255,255,0.05)",
      }}
    >
      <Text style={{ color: C.text, fontSize: 20, fontWeight: "800" }}>
        {value}
      </Text>
      <Text style={{ color: C.muted, fontSize: 12 }}>{title}</Text>
    </View>
  );
}
