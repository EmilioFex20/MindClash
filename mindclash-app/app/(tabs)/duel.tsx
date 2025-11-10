import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  Share,
  Alert,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  Swords,
  ArrowLeft,
  Clock,
  Trophy,
  Star,
  Zap,
  Users,
  Play,
  Crown,
  CheckCircle,
  XCircle,
} from "lucide-react-native";
import { Navbar } from "@/components/navbar";
import { useAuth } from "@/providers/AuthProvider";
import {
  findOrCreateOpenMatch,
  submitAnswer,
  tryAdvance,
  awardDuelOnce,
  listenMatch,
  abandonIfStillWaiting,
  joinOpenMatch,
  createWaitingMatchForInvite, // <— add this
} from "@/lib/duel";
import { useMatch } from "@/hooks/useMatch";
import { useNavigationTab } from "@/hooks/useNavigationTab";
import firestore from "@react-native-firebase/firestore";
import { useLocalSearchParams } from "expo-router";
import * as Linking from "expo-linking";
import { usePresence } from "@/hooks/userPresence";
import { onlineUsersQuery } from "@/lib/presence"; // the query from above
import {
  sendInvite,
  listenIncomingInvites,
  acceptInvite,
  declineInvite,
} from "@/lib/invites";

/* ---------- Design tokens ---------- */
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
  xp: "#FFB020",
};

/* ---------- Sample Data ---------- */
const DUEL_QUESTIONS = [
  {
    id: 1,
    question: "What is the time complexity of quicksort in the average case?",
    options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
    correctAnswer: 1,
    subject: "Algorithms",
  },
  {
    id: 2,
    question: "Which HTTP method is used to update existing data?",
    options: ["GET", "POST", "PUT", "DELETE"],
    correctAnswer: 2,
    subject: "Networking",
  },
  {
    id: 3,
    question: "What does SQL stand for?",
    options: [
      "Structured Query Language",
      "Simple Query Language",
      "Standard Query Language",
      "System Query Language",
    ],
    correctAnswer: 0,
    subject: "Databases",
  },
];

const MOCK_OPPONENTS = [
  {
    id: 1,
    name: "AlgoMaster",
    avatar: "🤖",
    level: 6,
    winRate: 78,
    status: "online",
  },
  {
    id: 2,
    name: "CodeWizard",
    avatar: "🧙‍♂️",
    level: 4,
    winRate: 65,
    status: "online",
  },
  {
    id: 3,
    name: "DataNinja",
    avatar: "🥷",
    level: 7,
    winRate: 82,
    status: "online",
  },
  {
    id: 4,
    name: "ByteHunter",
    avatar: "🦸‍♀️",
    level: 5,
    winRate: 71,
    status: "online",
  },
];

/* ---------- Small UI primitives ---------- */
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
  style,
}: {
  onPress?: () => void;
  children: React.ReactNode;
  disabled?: boolean;
  style?: any;
}) => (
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
        flexDirection: "row",
        gap: 8,
        overflow: "hidden",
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
        borderColor: C.border,
        borderWidth: StyleSheet.hairlineWidth,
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
        backgroundColor: "#E422DD",
      }}
    />
  </View>
);

/* ---------- Screen ---------- */
type DuelState = "lobby" | "matchmaking" | "versus" | "playing" | "results";

export default function DuelScreen() {
  const router = useRouter();
  const { selectedTab, setSelectedTab } = useNavigationTab();

  const [matchId, setMatchId] = useState<string | null>(null);
  const [finding, setFinding] = useState(false);
  const [promptedInviteIds, setPromptedInviteIds] = useState<Set<string>>(
    new Set()
  );

  function showInviteAlert(inv: {
    id: string;
    fromUid: string;
    matchId: string;
  }) {
    console.log("[Invites] showInviteAlert", inv);
    const senderName = inv.fromUid;
    Alert.alert(
      "Duel Invite",
      `${senderName} challenged you to a 1v1. Accept?`,
      [
        {
          text: "Decline",
          style: "destructive",
          onPress: async () => {
            try {
              await declineInvite({ toUid: uid!, inviteId: inv.id });
            } catch (e) {
              console.warn("declineInvite failed", e);
            }
          },
        },
        {
          text: "Accept",
          onPress: async () => {
            try {
              await acceptInvite({ toUid: uid!, inviteId: inv.id });
              setMatchId(inv.matchId);
            } catch (e) {
              console.warn("acceptInvite failed", e);
              Alert.alert(
                "Invite expired",
                "That invite is no longer available."
              );
            }
          },
        },
        { text: "Later", style: "cancel" },
      ],
      { cancelable: true }
    );
  }

  // 1) after user presses Quick Match:
  const { uid } = useAuth();

  async function onQuickMatch() {
    if (!uid || finding) return;
    try {
      setFinding(true);
      const qIds = DUEL_QUESTIONS.map((_, i) => `q${i + 1}`);
      const id = await findOrCreateOpenMatch(uid, qIds, 15000);
      setMatchId(id); // <— this makes your UI react
    } finally {
      setFinding(false);
    }
  }

  // 2) subscribe
  const { match, remainingMs } = useMatch(matchId || undefined);

  // 3) send answer
  async function onSelectAnswer(choiceIndex: number) {
    if (!match || match.status !== "active" || !uid) return;
    const idx = match.currentIndex;
    await submitAnswer({
      matchId: match.id,
      uid,
      index: idx,
      choice: choiceIndex,
      correctChoice: correctChoiceFor(idx),
      points: 100,
    });
    // Nudge advancement (also handled by timer effect below)
    tryAdvance(match.id);
  }

  const { matchId: paramMatchId } = useLocalSearchParams<{
    matchId?: string;
  }>();
  usePresence(uid);

  // online users list
  const [onlineUsers, setOnlineUsers] = useState<any[]>([]);

  useEffect(() => {
    const q = onlineUsersQuery(); // make sure it returns a Firestore Query
    const unsub = q.onSnapshot(
      (snap) => {
        const docs = snap?.docs ?? [];
        const rows = docs
          .map((d) => ({ uid: d.id, ...(d.data() as any) }))
          .filter((u) => u.uid && u.uid !== uid);
        setOnlineUsers(rows);
      },
      (err) => {
        console.warn("onlineUsers onSnapshot error:", err);
        setOnlineUsers([]);
      }
    );
    return unsub;
  }, [uid]);

  /*async function inviteUser(targetUid: string) {
    if (!uid) return;
    try {
      await sendInvite({
        fromUid: uid,
        toUid: targetUid,
        questionIds: DUEL_QUESTIONS.map((_, i) => `q${i + 1}`),
        perQuestionMs: 15000,
      });
      Alert.alert("Invite sent", "They’ll get a prompt to join your duel.");
    } catch (e) {
      console.warn("sendInvite failed", e);
      Alert.alert("Invite failed", "Please try again.");
    }
  }*/
  // If opened via deep link (e.g. codequest://duel/ABC123), seed matchId once
  useEffect(() => {
    if (paramMatchId && !matchId) setMatchId(String(paramMatchId));
  }, [paramMatchId, matchId]);

  // If we landed in a waiting match as guest, attempt to join it.
  useEffect(() => {
    (async () => {
      if (!uid || !match || !matchId) return;
      const youAreHost = match.hostUid === uid;
      if (match.status === "waiting" && !youAreHost && !match.opponentUid) {
        try {
          const ok = await joinOpenMatch(matchId, uid);
          if (!ok) {
            // Someone else joined already or not waiting
            // You can show a small toast or auto-return
            console.log("Unable to join match");
          }
        } catch (e) {
          console.warn("joinOpenMatch failed", e);
        }
      }
    })();
  }, [match?.status, match?.opponentUid, match?.hostUid, matchId, uid]);

  // Subscribe to the match when we have an id
  const questionIds = DUEL_QUESTIONS.map((_, i) => `q${i + 1}`);
  function correctChoiceFor(index: number) {
    return DUEL_QUESTIONS[index]?.correctAnswer ?? 0;
  }

  const [duelState, setDuelState] = useState<DuelState>("lobby");
  const [selectedOpponent, setSelectedOpponent] = useState<
    (typeof MOCK_OPPONENTS)[0] | null
  >(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [playerScore, setPlayerScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [playerAnswers, setPlayerAnswers] = useState<boolean[]>([]);
  const [opponentAnswers, setOpponentAnswers] = useState<boolean[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(15);
  const [showResults, setShowResults] = useState(false);

  const q = DUEL_QUESTIONS[currentQuestion];
  const progress = ((currentQuestion + 1) / DUEL_QUESTIONS.length) * 100;

  //NEW LISTENER FOR INVITES
  const [pendingInvites, setPendingInvites] = useState<
    Array<{ id: string; fromUid: string; matchId: string }>
  >([]);
  const seenInvitesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!uid) return;
    const unsub = listenIncomingInvites(uid, (invites) => {
      console.log("[Invites] UI got", invites.length);
      const fresh = invites.filter((i) => !seenInvitesRef.current.has(i.id));
      if (fresh.length) {
        fresh.forEach((i) => seenInvitesRef.current.add(i.id));
        setPendingInvites((prev) => [...fresh, ...prev]);
      }
    });
    return unsub;
  }, [uid]);

  async function handleAcceptInvite(inv: { id: string; matchId: string }) {
    if (!uid) return;
    try {
      const acceptedMatchId = await acceptInvite({
        toUid: uid,
        inviteId: inv.id,
      });
      setMatchId(acceptedMatchId); // immediately subscribe to the match
    } catch (e) {
      console.warn("acceptInvite failed", e);
      Alert.alert("Invite expired", "That invite is no longer available.");
    } finally {
      setPendingInvites((arr) => arr.filter((x) => x.id !== inv.id));
    }
  }

  async function handleDeclineInvite(inv: { id: string }) {
    if (!uid) return;
    try {
      await declineInvite({ toUid: uid, inviteId: inv.id });
    } catch (e) {
      console.warn("declineInvite failed", e);
    } finally {
      setPendingInvites((arr) => arr.filter((x) => x.id !== inv.id));
    }
  }

  // 4) auto-advance by timer (optional small interval)
  useEffect(() => {
    if (!match || match.status !== "active") return;
    if ((remainingMs ?? 0) <= 0) {
      tryAdvance(match.id);
    }
  }, [remainingMs, match?.status]);
  // 5) award once when finished
  useEffect(() => {
    if (!match || match.status !== "finished" || !uid) return;
    const youWon = match.winnerUid === uid;
    const xp = youWon ? 300 : 100; // your values
    awardDuelOnce({
      uid,
      matchId: match.id,
      points: xp,
      mirrorToProfile: true,
    });
  }, [match?.status]);

  const WAIT_MS = 15000;
  const botTimerRef = useRef<number | null>(null);

  /* ---------- Renders ---------- */
  useEffect(() => {
    const isWaiting = matchId && match?.status === "waiting";
    const isHost = match && uid && match.hostUid === uid;

    return () => {
      if (botTimerRef.current) {
        clearTimeout(botTimerRef.current);
        botTimerRef.current = null;
      }
    };
  }, [matchId, match?.status, match?.hostUid, uid]);

  // reset the local selection when server advances the question
  useEffect(() => {
    setSelectedAnswer(null);
  }, [match?.currentIndex]);

  // compute stage for one-return rendering
  const stage: "lobby" | "waiting" | "active" | "finished" = !matchId
    ? "lobby"
    : (match?.status as any) ?? "waiting";

  // (optional) log to see the flow working
  useEffect(() => {
    console.log("stage:", stage, "matchId:", matchId, "status:", match?.status);
  }, [stage, matchId, match?.status]);

  // progress from the match doc (not local currentQuestion)
  const progressPct = match?.questionIds?.length
    ? ((match.currentIndex + 1) / match.questionIds.length) * 100
    : 0;

  // at top-level of the component
  const shownInvitesRef = useRef<Set<string>>(new Set());

  // single, definitive invite subscription
  /*useEffect(() => {
    if (!uid) return;

    const unsub = listenIncomingInvites(uid, (invites) => {
      // newest first (your query should already orderBy createdAt desc)
      const latest = invites?.[0];
      if (!latest) return;

      // don't spam: guard by ID using a ref (no stale closure issues)
      if (shownInvitesRef.current.has(latest.id)) return;

      // if you're busy in a match, you may want to ignore/queue
      const localStage: "lobby" | "waiting" | "active" | "finished" = !matchId
        ? "lobby"
        : (match?.status as any) ?? "waiting";

      if (localStage === "active" || localStage === "finished") {
        // optionally queue instead of ignoring
        return;
      }

      shownInvitesRef.current.add(latest.id);
      // (optional) log so you know the listener fired
      console.log("[Invites] prompting for", latest.id, "from", latest.fromUid);

      // your existing modal
      showInviteAlert(latest);
    });

    return unsub;
  }, [uid, match?.status, matchId]);*/

  const [invitingUid, setInvitingUid] = useState<string | null>(null);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {/* --- Invite overlay lives at the root, not inside ScrollView --- */}
      {pendingInvites.length > 0 && (
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 16,
            paddingHorizontal: 16,
            zIndex: 1000, // iOS
            elevation: 1000, // Android
          }}
          pointerEvents="box-none"
        >
          <Card style={{ backgroundColor: C.card2, borderColor: C.border }}>
            {(() => {
              const inv = pendingInvites[0];
              return (
                <View style={{ gap: 10 }}>
                  <Text
                    style={{ color: C.text, fontWeight: "800", fontSize: 16 }}
                  >
                    Duel Invite
                  </Text>
                  <Text style={{ color: C.muted }}>
                    {inv.fromUid} challenged you to a 1v1. Accept?
                  </Text>

                  <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                    <OutlineButton onPress={() => handleDeclineInvite(inv)}>
                      <Text style={{ color: C.text, fontWeight: "800" }}>
                        Decline
                      </Text>
                    </OutlineButton>

                    <PrimaryButton onPress={() => handleAcceptInvite(inv)}>
                      <Text style={{ color: "white", fontWeight: "800" }}>
                        Accept
                      </Text>
                    </PrimaryButton>
                  </View>
                </View>
              );
            })()}
          </Card>
        </View>
      )}
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        {/* -------- LOBBY -------- */}
        {stage === "lobby" && (
          <>
            {/* Top bar */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <GhostIconButton onPress={() => router.replace("/(tabs)/dashboard")}>
                <ArrowLeft size={18} color={C.text} />
              </GhostIconButton>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: C.success,
                  }}
                />
                <Text style={{ color: C.success, fontWeight: "700" }}>
                  Online
                </Text>
              </View>
            </View>

            {/* Header */}
            <View style={{ alignItems: "center", gap: 10, marginTop: 16 }}>
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 20,
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden"
                }}
              >
                <LinearGradient
                  colors={["#E83CAF", "#4B6AE8"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <Swords size={36} color="#fff" />
              </View>
              <View style={{ alignItems: "center" }}>
                <Text
                  style={{ color: C.text, fontSize: 22, fontWeight: "800" }}
                >
                  1v1 Duel Arena
                </Text>
                <Text style={{ color: C.muted }}>
                  Challenge other players in real time
                </Text>
              </View>
            </View>

            <View style={{ height: 12 }} />

            {/* How it works */}
            <Card>
              <Text
                style={{ color: C.text, fontWeight: "700", marginBottom: 8 }}
              >
                How it works:
              </Text>
              {[
                "Answer questions faster than your opponent",
                "Each correct answer gives you 100 points",
                "Highest score wins the duel!",
              ].map((t, i) => (
                <View
                  key={i}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 8,
                  }}
                >
                  <View
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 999,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "rgba(228, 34, 221, 0.15)",
                    }}
                  >
                    <Text
                      style={{
                        color: "#E422DD",
                        fontWeight: "800",
                        fontSize: 12,
                      }}
                    >
                      {i + 1}
                    </Text>
                  </View>
                  <Text style={{ color: C.muted }}>{t}</Text>
                </View>
              ))}
            </Card>

            <View style={{ height: 16 }} />

            {/* Online players */}
            <Text
              style={{
                color: C.text,
                fontWeight: "700",
                marginBottom: 8,
                fontSize: 16,
              }}
            >
              Online players
            </Text>

            <View style={{ gap: 10 }}>
              {onlineUsers.length === 0 ? (
                <Card>
                  <Text style={{ color: C.muted }}>
                    No one’s online right now. Try Quick Match or invite a
                    friend later.
                  </Text>
                </Card>
              ) : (
                onlineUsers.map((u) => (
                  <Card key={u.uid} style={{ padding: 12 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                      }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <View
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 12,
                            backgroundColor: C.secondary,
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Image
                            source={u.avatar ?? require("@/assets/emojis/robot.png")}
                            style={{ width: 32, height: 32 }}
                            resizeMode="contain"
                          />
                        </View>
                        <View>
                          <Text style={{ color: C.text, fontWeight: "800" }}>
                            {u.username ?? u.uid}
                          </Text>
                          <Text style={{ color: C.muted, fontSize: 12 }}>
                            {u.status ?? "online"}
                          </Text>
                        </View>
                      </View>

                      <PrimaryButton
                        style={{ minWidth: 100 }}
                        disabled={invitingUid === u.uid}
                        onPress={async () => {
                          if (!uid) return;
                          setInvitingUid(u.uid);
                          try {
                            const result = await sendInvite({
                              fromUid: uid,
                              toUid: u.uid,
                              questionIds: DUEL_QUESTIONS.map(
                                (_, i) => `q${i + 1}`
                              ),
                              perQuestionMs: 15000,
                            });
                            // sendInvite may return a string (matchId) or an object; normalize it
                            const mId =
                              typeof result === "string"
                                ? result
                                : (result as any)?.matchId ?? null;
                            if (mId) {
                              // subscribe to THAT match immediately
                              setMatchId(mId);
                            }
                          } catch (e) {
                            console.warn("sendInvite failed", e);
                          } finally {
                            setInvitingUid(null);
                          }
                        }}
                      >
                        <Text style={{ color: "white", fontWeight: "800" }}>
                          {invitingUid === u.uid ? "Inviting..." : "Invite"}
                        </Text>
                      </PrimaryButton>
                    </View>
                  </Card>
                ))
              )}
            </View>

            <View style={{ height: 16 }} />

            <PrimaryButton onPress={onQuickMatch} disabled={finding}>
              <Text style={{ color: "white", fontWeight: "800" }}>
                {finding ? "Matching..." : "Quick Match"}
              </Text>
              <Zap size={18} color="white" />
            </PrimaryButton>
          </>
        )}

        {/* -------- MATCHMAKING (WAITING) -------- */}
        {stage === "waiting" && (
          <Card style={{ alignItems: "center", padding: 24, gap: 10 }}>
            <Text style={{ color: "#F6F7FB", fontWeight: "800", fontSize: 18 }}>
              Finding Opponent...
            </Text>
            <Text style={{ color: "#9CA3AF", textAlign: "center" }}>
              No other players yet. You can wait, invite a friend, or practice
              vs a bot.
            </Text>
            <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
              <OutlineButton
                onPress={async () => {
                  try {
                    if (uid && matchId) {
                      await abandonIfStillWaiting(matchId, uid);
                    }
                  } catch (e) {
                    console.warn("abandon failed", e);
                  } finally {
                    setMatchId(null); // drop subscription + go back to lobby
                  }
                }}
              >
                <Text style={{ color: "#F6F7FB", fontWeight: "800" }}>
                  Cancel
                </Text>
              </OutlineButton>
              <OutlineButton>
                <Text style={{ color: "#F6F7FB", fontWeight: "800" }}>
                  Invite
                </Text>
              </OutlineButton>
              <PrimaryButton>
                <Text style={{ color: "white", fontWeight: "800" }}>
                  Practice vs Bot
                </Text>
              </PrimaryButton>
            </View>
          </Card>
        )}

        {/* -------- ACTIVE (PLAYING) -------- */}
        {stage === "active" && match && (
          <>
            {/* Header */}
            <View style={{ gap: 12, marginBottom: 12 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
                >
                  <Clock size={16} color={C.muted} />
                  <Text
                    style={{
                      color:
                        (remainingMs ?? 0) <= 5000 ? C.destructive : C.text,
                      fontWeight: "800",
                    }}
                  >
                    {Math.ceil((remainingMs ?? 0) / 1000)}s
                  </Text>
                </View>
                <Text style={{ color: C.muted }}>
                  Question {match.currentIndex + 1}/{match.questionIds.length}
                </Text>
              </View>

              {/* Score cards */}
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Card
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(228, 34, 221, 0.08)",
                    borderColor: "rgba(228, 34, 221, 0.25)",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        backgroundColor: "rgba(228, 34, 221, 0.25)",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text style={{ color: C.text, fontSize: 12 }}>🥷</Text>
                    </View>
                    <View>
                      <Text style={{ color: C.muted, fontSize: 12 }}>You</Text>
                      <Text style={{ color: C.text, fontWeight: "800" }}>
                        {match.scores[uid!] ?? 0}
                      </Text>
                    </View>
                  </View>
                </Card>

                <Card
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(142,136,255,0.08)",
                    borderColor: "rgba(142,136,255,0.25)",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        backgroundColor: "rgba(142,136,255,0.25)",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text style={{ color: C.text, fontSize: 12 }}>🎮</Text>
                    </View>
                    <View>
                      <Text style={{ color: C.muted, fontSize: 12 }}>
                        Opponent
                      </Text>
                      <Text style={{ color: C.text, fontWeight: "800" }}>
                        {match.opponentUid
                          ? match.scores[match.opponentUid] ?? 0
                          : 0}
                      </Text>
                    </View>
                  </View>
                </Card>
              </View>

              <ProgressBar value={progressPct} />
            </View>

            {/* Question */}
            <Card>
              <View style={{ alignItems: "center", gap: 6 }}>
                <Badge>{DUEL_QUESTIONS[match.currentIndex].subject}</Badge>
                <Text
                  style={{
                    color: C.text,
                    fontWeight: "800",
                    fontSize: 16,
                    textAlign: "center",
                  }}
                >
                  {DUEL_QUESTIONS[match.currentIndex].question}
                </Text>
              </View>
            </Card>

            {/* Options */}
            <View style={{ marginTop: 12, gap: 10 }}>
              {DUEL_QUESTIONS[match.currentIndex].options.map((opt, idx) => {
                const active = selectedAnswer === idx;
                return (
                  <Pressable
                    key={idx}
                    onPress={async () => {
                      setSelectedAnswer(idx);
                      await onSelectAnswer(idx);
                    }}
                    disabled={selectedAnswer !== null}
                    style={({ pressed }) => [
                      {
                        borderWidth: 1,
                        borderColor: active
                          ? "#E422DD"
                          : "rgba(255,255,255,0.12)",
                        backgroundColor: active
                          ? "rgba(228, 34, 221, 0.12)"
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
                          {String.fromCharCode(65 + idx)}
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

        {/* -------- FINISHED -------- */}
        {stage === "finished" &&
          match &&
          (() => {
            const you = uid!;
            const oppUid =
              match.hostUid === you
                ? match.opponentUid ?? null
                : match.hostUid ?? null;
            const yourScore = match.scores?.[you] ?? 0;
            const oppScore = oppUid ? match.scores?.[oppUid] ?? 0 : 0;
            const playerWon =
              match.winnerUid != null
                ? match.winnerUid === you
                : yourScore > oppScore;
            const isDraw = match.winnerUid == null && yourScore === oppScore;

            const yourAnswers = match.answers?.[you] ?? {};
            const totalQuestions =
              match.questionIds?.length ?? DUEL_QUESTIONS.length;
            const yourCorrectCount = Object.entries(yourAnswers).reduce(
              (acc, [k, v]: any) => {
                const idx = Number(k);
                const correct = DUEL_QUESTIONS[idx]?.correctAnswer;
                return acc + (v?.choice === correct ? 1 : 0);
              },
              0
            );
            const xpEarned = yourScore;

            const Row = ({
              label,
              value,
              valueColor,
            }: {
              label: string;
              value: string;
              valueColor?: string;
            }) => (
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ color: C.muted }}>{label}</Text>
                <Text
                  style={{ color: valueColor ?? C.text, fontWeight: "800" }}
                >
                  {value}
                </Text>
              </View>
            );

            return (
              <Card style={{ alignItems: "center", gap: 16 }}>
                <View
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 20,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: playerWon
                      ? C.success
                      : isDraw
                      ? "#EAB308"
                      : C.destructive,
                  }}
                >
                  {playerWon ? (
                    <Crown size={36} color="#fff" />
                  ) : isDraw ? (
                    <Star size={36} color="#fff" />
                  ) : (
                    <Trophy size={36} color="#fff" />
                  )}
                </View>

                <View style={{ alignItems: "center" }}>
                  <Text
                    style={{
                      color: playerWon
                        ? C.success
                        : isDraw
                        ? "#EAB308"
                        : C.destructive,
                      fontSize: 22,
                      fontWeight: "800",
                    }}
                  >
                    {playerWon ? "Victory!" : isDraw ? "Draw!" : "Defeat!"}
                  </Text>
                  <Text style={{ color: C.muted, textAlign: "center" }}>
                    {playerWon
                      ? "Great job! You outplayed your opponent."
                      : isDraw
                      ? "Evenly matched! Try again for a decisive win."
                      : "Better luck next time! Keep practicing."}
                  </Text>
                </View>

                {/* Scores */}
                <View
                  style={{
                    flexDirection: "row",
                    gap: 12,
                    alignSelf: "stretch",
                  }}
                >
                  <View
                    style={{
                      flex: 1,
                      padding: 12,
                      borderRadius: 12,
                      backgroundColor: playerWon
                        ? "rgba(55,214,122,0.1)"
                        : "rgba(255,255,255,0.05)",
                      borderColor: playerWon
                        ? "rgba(55,214,122,0.25)"
                        : C.border,
                      borderWidth: StyleSheet.hairlineWidth,
                    }}
                  >
                    <View style={{ alignItems: "center", gap: 6 }}>
                      <Text style={{ fontSize: 22 }}>🥷</Text>
                      <Text style={{ color: C.text, fontWeight: "800" }}>
                        {yourScore}
                      </Text>
                      <Text style={{ color: C.muted, fontSize: 12 }}>You</Text>
                    </View>
                  </View>

                  <View
                    style={{
                      flex: 1,
                      padding: 12,
                      borderRadius: 12,
                      backgroundColor:
                        !playerWon && !isDraw
                          ? "rgba(55,214,122,0.1)"
                          : "rgba(255,255,255,0.05)",
                      borderColor:
                        !playerWon && !isDraw
                          ? "rgba(55,214,122,0.25)"
                          : C.border,
                      borderWidth: StyleSheet.hairlineWidth,
                    }}
                  >
                    <View style={{ alignItems: "center", gap: 6 }}>
                      <Text style={{ fontSize: 22 }}>🎮</Text>
                      <Text style={{ color: C.text, fontWeight: "800" }}>
                        {oppScore}
                      </Text>
                      <Text style={{ color: C.muted, fontSize: 12 }}>
                        {oppUid ? "Opponent" : "Waiting"}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Stats */}
                <View style={{ alignSelf: "stretch", gap: 6 }}>
                  <Row
                    label="Correct Answers:"
                    value={`${yourCorrectCount}/${totalQuestions}`}
                  />
                  <Row
                    label="XP Earned:"
                    value={`+${xpEarned} XP`}
                    valueColor="#E422DD"
                  />
                </View>

                {/* Actions */}
                <View style={{ alignSelf: "stretch", gap: 10 }}>
                  <PrimaryButton
                    onPress={() => {
                      setMatchId(null);
                    }}
                  >
                    <Text style={{ color: "white", fontWeight: "800" }}>
                      Play Again
                    </Text>
                  </PrimaryButton>
                  <OutlineButton
                    onPress={() => router.replace("/(tabs)/dashboard")}
                  >
                    <Text style={{ color: C.text, fontWeight: "800" }}>
                      Back to Dashboard
                    </Text>
                  </OutlineButton>
                </View>
              </Card>
            );
          })()}
      </ScrollView>
      <Navbar selectedTab={selectedTab} onSelectTab={setSelectedTab} />
    </View>
  );

  return null;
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
