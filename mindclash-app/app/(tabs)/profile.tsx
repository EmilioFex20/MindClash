import React, { useMemo, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Trophy,
  Star,
  Flame,
  Target,
  Swords,
  Edit2,
  Calendar,
  TrendingUp,
  Award,
  Clock,
  Zap,
  Code,
  Database,
  Network,
  Brain,
  Shield,
  BookOpen,
  CheckCircle,
  Mail,
  Save,
} from "lucide-react-native";
import { BottomNavbar } from "@/components/bottom-navbar";

/* ---------- Design tokens ---------- */
const C = {
  bg: "#0B0B10",
  card: "#12131A",
  card2: "#151623",
  border: "rgba(255,255,255,0.08)",
  text: "#F6F7FB",
  textMuted: "rgba(246,247,251,0.65)",
  primary: "#6D8DFF",
  secondary: "#8E88FF",
  success: "#37D67A",
  xp: "#FFB020",
  streak: "#FF5C5C",
  destructive: "#FF4D4F",
};

type LucideIcon = React.ComponentType<{ size?: number; color?: string }>;

const AVATAR_OPTIONS = [
  { id: "robot", emoji: "🤖", name: "Robo Coder" },
  { id: "wizard", emoji: "🧙‍♂️", name: "Code Wizard" },
  { id: "ninja", emoji: "🥷", name: "Bug Ninja" },
  { id: "scientist", emoji: "👩‍🔬", name: "Data Scientist" },
  { id: "astronaut", emoji: "👨‍🚀", name: "Space Explorer" },
  { id: "superhero", emoji: "🦸‍♀️", name: "Code Hero" },
];

const CS_SUBJECTS: Array<{
  id: string;
  name: string;
  icon: LucideIcon;
  color: string;
  progress: number;
  mastery: string;
}> = [
  {
    id: "programming",
    name: "Programming",
    icon: Code,
    color: "#3B82F6",
    progress: 65,
    mastery: "Advanced",
  },
  {
    id: "algorithms",
    name: "Algorithms",
    icon: Target,
    color: "#10B981",
    progress: 45,
    mastery: "Intermediate",
  },
  {
    id: "databases",
    name: "Databases",
    icon: Database,
    color: "#A855F7",
    progress: 30,
    mastery: "Beginner",
  },
  {
    id: "networking",
    name: "Networking",
    icon: Network,
    color: "#F59E0B",
    progress: 20,
    mastery: "Beginner",
  },
  {
    id: "ai",
    name: "AI/ML",
    icon: Brain,
    color: "#EC4899",
    progress: 15,
    mastery: "Novice",
  },
  {
    id: "security",
    name: "Security",
    icon: Shield,
    color: "#EF4444",
    progress: 10,
    mastery: "Novice",
  },
];

const RECENT_ACTIVITY = [
  {
    id: 1,
    type: "quiz",
    title: "Completed Array Algorithms Quiz",
    subject: "Programming",
    xp: 75,
    time: "2 hours ago",
    icon: "🎯",
  },
  {
    id: 2,
    type: "duel",
    title: "Won duel against CodeMaster99",
    subject: "Algorithms",
    xp: 100,
    time: "5 hours ago",
    icon: "⚔️",
  },
  {
    id: 3,
    type: "achievement",
    title: "Earned Week Warrior Badge",
    subject: "Streaks",
    xp: 100,
    time: "1 day ago",
    icon: "🔥",
  },
  {
    id: 4,
    type: "quiz",
    title: "Completed SQL Joins Quiz",
    subject: "Databases",
    xp: 50,
    time: "2 days ago",
    icon: "🎯",
  },
];

const STATS_HISTORY = [
  { week: "Week 1", xp: 450, quizzes: 8, duels: 3 },
  { week: "Week 2", xp: 620, quizzes: 12, duels: 5 },
  { week: "Week 3", xp: 580, quizzes: 10, duels: 4 },
  { week: "Week 4", xp: 720, quizzes: 15, duels: 6 },
];

const TOP_BADGES = [
  {
    id: 1,
    title: "Week Warrior",
    icon: "🔥",
    rarity: "uncommon",
    earned: "1 day ago",
  },
  {
    id: 2,
    title: "Quiz Master",
    icon: "🏆",
    rarity: "rare",
    earned: "3 days ago",
  },
  {
    id: 3,
    title: "First Steps",
    icon: "🎯",
    rarity: "common",
    earned: "1 week ago",
  },
];

/* ---------- Small UI primitives (Card, Badge, Button, Progress, Tabs) ---------- */

const Card: React.FC<{
  style?: any;
  children: React.ReactNode;
  tone?: "default" | "accent" | "success" | "danger";
}> = ({ style, children, tone = "default" }) => {
  const bg =
    tone === "accent"
      ? C.card2
      : tone === "success"
      ? "rgba(55,214,122,0.06)"
      : tone === "danger"
      ? "rgba(255,77,79,0.06)"
      : C.card;
  return (
    <View
      style={[
        {
          backgroundColor: bg,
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
};

const Badge: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View
    style={{
      borderColor: C.border,
      borderWidth: 1,
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 4,
    }}
  >
    <Text style={{ color: C.text, fontSize: 12 }}>{children}</Text>
  </View>
);

const GhostIconButton: React.FC<{
  onPress?: () => void;
  children: React.ReactNode;
  width?: number;
  height?: number;
}> = ({ onPress, children, width = 36, height = 36 }) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      {
        width,
        height,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: pressed ? "rgba(255,255,255,0.06)" : "transparent",
        borderColor: C.border,
        borderWidth: StyleSheet.hairlineWidth,
      },
    ]}
  >
    {children}
  </Pressable>
);

const SolidButton: React.FC<{
  onPress?: () => void;
  children: React.ReactNode;
}> = ({ onPress, children }) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      {
        backgroundColor: C.primary,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        opacity: pressed ? 0.85 : 1,
      },
    ]}
  >
    <Text style={{ color: "#0B0B10", fontWeight: "600" }}>{children}</Text>
  </Pressable>
);

const OutlineButton: React.FC<{
  onPress?: () => void;
  children: React.ReactNode;
}> = ({ onPress, children }) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      {
        backgroundColor: "transparent",
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        borderColor: C.border,
        borderWidth: 1,
        opacity: pressed ? 0.85 : 1,
      },
    ]}
  >
    <Text style={{ color: C.text }}>{children}</Text>
  </Pressable>
);

const ProgressBar: React.FC<{
  value: number;
  height?: number;
  tint?: string;
  track?: string;
}> = ({
  value,
  height = 10,
  tint = C.primary,
  track = "rgba(255,255,255,0.08)",
}) => (
  <View
    style={{
      height,
      backgroundColor: track,
      borderRadius: height,
      overflow: "hidden",
    }}
  >
    <View
      style={{
        height: "100%",
        width: `${Math.max(0, Math.min(100, value))}%`,
        backgroundColor: tint,
      }}
    />
  </View>
);

const TabsHeader: React.FC<{
  value: string;
  onChange: (v: string) => void;
  items: { key: string; label: string }[];
}> = ({ value, onChange, items }) => (
  <View style={{ flexDirection: "row", gap: 8 }}>
    {items.map((it) => {
      const active = it.key === value;
      return (
        <Pressable
          key={it.key}
          onPress={() => onChange(it.key)}
          style={{
            flex: 1,
            backgroundColor: active ? "rgba(109,141,255,0.15)" : "transparent",
            borderColor: active ? C.primary : C.border,
            borderWidth: 1,
            borderRadius: 12,
            paddingVertical: 10,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: active ? C.text : C.textMuted,
              fontWeight: active ? "700" : "500",
            }}
          >
            {it.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

/* ---------- Screen ---------- */

export default function ProfileSystem() {
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState<
    "overview" | "stats" | "activity" | "settings"
  >("overview");
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingEmail, setIsEditingEmail] = useState(false);

  const [userData, setUserData] = useState({
    username: "CodeNinja",
    avatar: "ninja",
    email: "codeninja@example.com",
    bio: "Passionate CS learner on a quest to master algorithms and data structures!",
    level: 5,
    xp: 1250,
    xpToNext: 1500,
    streak: 7,
    totalPoints: 3420,
    rank: 42,
    joinDate: "Jan 2025",
    quizzesCompleted: 45,
    duelsWon: 18,
    duelsPlayed: 25,
    badgesEarned: 12,
    hoursLearned: 24,
  });

  const winRate = useMemo(
    () =>
      Math.round((userData.duelsWon / Math.max(1, userData.duelsPlayed)) * 100),
    [userData.duelsWon, userData.duelsPlayed]
  );
  const xpProgress = useMemo(
    () => (userData.xp / Math.max(1, userData.xpToNext)) * 100,
    [userData.xp, userData.xpToNext]
  );
  const selectedAvatarData = AVATAR_OPTIONS.find(
    (a) => a.id === userData.avatar
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 28 }}>
        {/* Header */}
        <View style={{ paddingHorizontal: 16, paddingTop: 8, gap: 16 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <GhostIconButton onPress={() => router.back()}>
              <ArrowLeft size={18} color={C.text} />
            </GhostIconButton>
            <Text style={{ color: C.text, fontWeight: "800", fontSize: 18 }}>
              Profile
            </Text>
            <GhostIconButton onPress={() => setIsEditing((s) => !s)}>
              {isEditing ? (
                <CheckCircle size={20} color={C.text} />
              ) : (
                <Edit2 size={20} color={C.text} />
              )}
            </GhostIconButton>
          </View>

          {/* Profile Header Card */}
          <Card style={{ gap: 12 }} tone="accent">
            <View
              style={{
                flexDirection: "row",
                gap: 12,
                alignItems: "flex-start",
              }}
            >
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
                <Text style={{ fontSize: 28 }}>
                  {selectedAvatarData?.emoji}
                </Text>
              </View>

              <View style={{ flex: 1, gap: 6 }}>
                {isEditing ? (
                  <TextInput
                    value={userData.username}
                    onChangeText={(t) =>
                      setUserData({ ...userData, username: t })
                    }
                    placeholder="Username"
                    placeholderTextColor={C.textMuted}
                    style={styles.inputBold}
                  />
                ) : (
                  <Text
                    style={{ color: C.text, fontSize: 22, fontWeight: "800" }}
                  >
                    {userData.username}
                  </Text>
                )}

                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <Badge>Level {userData.level}</Badge>
                  <Text style={{ color: C.textMuted }}>•</Text>
                  <Text style={{ color: C.textMuted }}>
                    Rank #{userData.rank}
                  </Text>
                  <Text style={{ color: C.textMuted }}>•</Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Calendar size={14} color={C.textMuted} />
                    <Text style={{ color: C.textMuted }}>
                      Joined {userData.joinDate}
                    </Text>
                  </View>
                </View>

                {isEditing ? (
                  <TextInput
                    value={userData.bio}
                    onChangeText={(t) => setUserData({ ...userData, bio: t })}
                    placeholder="Tell us about yourself…"
                    placeholderTextColor={C.textMuted}
                    style={styles.input}
                  />
                ) : (
                  <Text style={{ color: C.textMuted, fontSize: 13 }}>
                    {userData.bio}
                  </Text>
                )}
              </View>
            </View>

            {/* XP Progress */}
            <View style={{ gap: 6 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text
                  style={{ color: C.text, fontWeight: "600", fontSize: 13 }}
                >
                  Progress to Level {userData.level + 1}
                </Text>
                <Text style={{ color: C.primary, fontWeight: "800" }}>
                  {userData.xp}/{userData.xpToNext} XP
                </Text>
              </View>
              <ProgressBar value={xpProgress} height={12} tint={C.xp} />
            </View>
          </Card>

          {/* Quick Stats Grid */}
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Card style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: "rgba(255,92,92,0.12)" },
                ]}
              >
                <Flame size={18} color={C.streak} />
              </View>
              <Text style={styles.statValue}>{userData.streak}</Text>
              <Text style={styles.statLabel}>Streak</Text>
            </Card>

            <Card style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: "rgba(55,214,122,0.12)" },
                ]}
              >
                <Star size={18} color={C.success} />
              </View>
              <Text style={styles.statValue}>{userData.badgesEarned}</Text>
              <Text style={styles.statLabel}>Badges</Text>
            </Card>

            <Card style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: "rgba(109,141,255,0.12)" },
                ]}
              >
                <Trophy size={18} color={C.primary} />
              </View>
              <Text style={styles.statValue}>{userData.totalPoints}</Text>
              <Text style={styles.statLabel}>Points</Text>
            </Card>

            <Card style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: "rgba(142,136,255,0.12)" },
                ]}
              >
                <Clock size={18} color={C.secondary} />
              </View>
              <Text style={styles.statValue}>{userData.hoursLearned}</Text>
              <Text style={styles.statLabel}>Hours</Text>
            </Card>
          </View>

          {/* Tabs */}
          <TabsHeader
            value={selectedTab}
            onChange={(v) => setSelectedTab(v as any)}
            items={[
              { key: "overview", label: "Overview" },
              { key: "stats", label: "Stats" },
              { key: "activity", label: "Activity" },
              { key: "settings", label: "Settings" },
            ]}
          />
        </View>

        {/* Tab Content */}
        <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 24 }}>
          {selectedTab === "overview" && (
            <>
              {/* Performance Overview */}
              <View style={{ gap: 8 }}>
                <Text style={styles.h3}>Performance Overview</Text>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <Card style={{ flex: 1, gap: 8 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <View style={styles.kpiIcon}>
                          <Target size={18} color={C.primary} />
                        </View>
                        <View>
                          <Text style={styles.mutedSm}>Quizzes</Text>
                          <Text style={styles.kpiValue}>
                            {userData.quizzesCompleted}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <Text style={styles.kpiFoot}>Completed</Text>
                  </Card>

                  <Card style={{ flex: 1, gap: 8 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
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
                          style={[
                            styles.kpiIcon,
                            { backgroundColor: "rgba(142,136,255,0.12)" },
                          ]}
                        >
                          <Swords size={18} color={C.secondary} />
                        </View>
                        <View>
                          <Text style={styles.mutedSm}>Win Rate</Text>
                          <Text style={styles.kpiValue}>{winRate}%</Text>
                        </View>
                      </View>
                    </View>
                    <Text style={styles.kpiFoot}>
                      {userData.duelsWon}/{userData.duelsPlayed} Duels
                    </Text>
                  </Card>
                </View>
              </View>

              {/* Subject Mastery */}
              <View style={{ gap: 8 }}>
                <Text style={styles.h3}>Subject Mastery</Text>
                <View style={{ gap: 10 }}>
                  {CS_SUBJECTS.map((s) => {
                    const Icon = s.icon;
                    return (
                      <Card key={s.id} style={{ gap: 10 }}>
                        <View
                          style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            alignItems: "center",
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
                                borderRadius: 10,
                                backgroundColor: s.color,
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <Icon size={18} color="#fff" />
                            </View>
                            <View>
                              <Text
                                style={{ color: C.text, fontWeight: "700" }}
                              >
                                {s.name}
                              </Text>
                              <Text style={styles.mutedSm}>{s.mastery}</Text>
                            </View>
                          </View>
                          <Text style={{ color: C.text, fontWeight: "800" }}>
                            {s.progress}%
                          </Text>
                        </View>
                        <ProgressBar
                          value={s.progress}
                          height={8}
                          tint={s.color}
                        />
                      </Card>
                    );
                  })}
                </View>
              </View>

              {/* Top Badges */}
              <View style={{ gap: 8 }}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Text style={styles.h3}>Top Badges</Text>
                  <OutlineButton onPress={() => router.push("/rewards")}>
                    View All
                  </OutlineButton>
                </View>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  {TOP_BADGES.map((b) => (
                    <Card
                      key={b.id}
                      tone="success"
                      style={{ flex: 1, alignItems: "center", gap: 6 }}
                    >
                      <Text style={{ fontSize: 22 }}>{b.icon}</Text>
                      <View style={{ alignItems: "center" }}>
                        <Text
                          style={{
                            color: C.text,
                            fontWeight: "700",
                            fontSize: 12,
                          }}
                        >
                          {b.title}
                        </Text>
                        <Text style={{ color: C.textMuted, fontSize: 10 }}>
                          {b.earned}
                        </Text>
                      </View>
                    </Card>
                  ))}
                </View>
              </View>
            </>
          )}

          {selectedTab === "stats" && (
            <>
              {/* Weekly Progress */}
              <View style={{ gap: 8 }}>
                <Text style={styles.h3}>Weekly Progress</Text>
                <Card style={{ gap: 14 }}>
                  {STATS_HISTORY.map((w, idx) => (
                    <View key={w.week} style={{ gap: 8 }}>
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Text style={{ color: C.text, fontWeight: "600" }}>
                          {w.week}
                        </Text>
                        <View style={{ flexDirection: "row", gap: 12 }}>
                          <Text style={styles.mutedXs}>{w.xp} XP</Text>
                          <Text style={styles.mutedXs}>•</Text>
                          <Text style={styles.mutedXs}>
                            {w.quizzes} Quizzes
                          </Text>
                          <Text style={styles.mutedXs}>•</Text>
                          <Text style={styles.mutedXs}>{w.duels} Duels</Text>
                        </View>
                      </View>
                      <ProgressBar value={(w.xp / 800) * 100} height={8} />
                      {idx < STATS_HISTORY.length - 1 && (
                        <View
                          style={{ height: 1, backgroundColor: C.border }}
                        />
                      )}
                    </View>
                  ))}
                </Card>
              </View>

              {/* Detailed Stats */}
              <View style={{ gap: 8 }}>
                <Text style={styles.h3}>Detailed Statistics</Text>
                <View
                  style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                >
                  <Card style={styles.statTile}>
                    <View style={styles.tileHead}>
                      <View
                        style={[
                          styles.tileIcon,
                          { backgroundColor: "rgba(109,141,255,0.12)" },
                        ]}
                      >
                        <BookOpen size={16} color={C.primary} />
                      </View>
                      <Text style={styles.mutedSm}>Total Quizzes</Text>
                    </View>
                    <Text style={styles.tileValue}>
                      {userData.quizzesCompleted}
                    </Text>
                    <View style={styles.trendRow}>
                      <TrendingUp size={12} color={C.success} />
                      <Text style={[styles.mutedXs, { color: C.success }]}>
                        +12 this week
                      </Text>
                    </View>
                  </Card>

                  <Card style={styles.statTile}>
                    <View style={styles.tileHead}>
                      <View
                        style={[
                          styles.tileIcon,
                          { backgroundColor: "rgba(142,136,255,0.12)" },
                        ]}
                      >
                        <Swords size={16} color={C.secondary} />
                      </View>
                      <Text style={styles.mutedSm}>Total Duels</Text>
                    </View>
                    <Text style={styles.tileValue}>{userData.duelsPlayed}</Text>
                    <View style={styles.trendRow}>
                      <TrendingUp size={12} color={C.success} />
                      <Text style={[styles.mutedXs, { color: C.success }]}>
                        +5 this week
                      </Text>
                    </View>
                  </Card>

                  <Card style={styles.statTile}>
                    <View style={styles.tileHead}>
                      <View
                        style={[
                          styles.tileIcon,
                          { backgroundColor: "rgba(55,214,122,0.12)" },
                        ]}
                      >
                        <Award size={16} color={C.success} />
                      </View>
                      <Text style={styles.mutedSm}>Achievements</Text>
                    </View>
                    <Text style={styles.tileValue}>
                      {userData.badgesEarned}
                    </Text>
                    <View style={styles.trendRow}>
                      <TrendingUp size={12} color={C.success} />
                      <Text style={[styles.mutedXs, { color: C.success }]}>
                        +2 this week
                      </Text>
                    </View>
                  </Card>

                  <Card style={styles.statTile}>
                    <View style={styles.tileHead}>
                      <View
                        style={[
                          styles.tileIcon,
                          { backgroundColor: "rgba(255,176,32,0.12)" },
                        ]}
                      >
                        <Zap size={16} color={C.xp} />
                      </View>
                      <Text style={styles.mutedSm}>Total XP</Text>
                    </View>
                    <Text style={styles.tileValue}>{userData.totalPoints}</Text>
                    <View style={styles.trendRow}>
                      <TrendingUp size={12} color={C.success} />
                      <Text style={[styles.mutedXs, { color: C.success }]}>
                        +720 this week
                      </Text>
                    </View>
                  </Card>
                </View>
              </View>
            </>
          )}

          {selectedTab === "activity" && (
            <View style={{ gap: 8 }}>
              <Text style={styles.h3}>Recent Activity</Text>
              <View style={{ gap: 8 }}>
                {RECENT_ACTIVITY.map((a) => (
                  <Card key={a.id}>
                    <View
                      style={{
                        flexDirection: "row",
                        gap: 12,
                        alignItems: "center",
                      }}
                    >
                      <View
                        style={{
                          width: 52,
                          height: 52,
                          borderRadius: 12,
                          backgroundColor: "rgba(109,141,255,0.12)",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Text style={{ fontSize: 22 }}>{a.icon}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text
                          numberOfLines={1}
                          style={{ color: C.text, fontWeight: "700" }}
                        >
                          {a.title}
                        </Text>
                        <View style={{ flexDirection: "row", gap: 8 }}>
                          <Text style={styles.mutedXs}>{a.subject}</Text>
                          <Text style={styles.mutedXs}>•</Text>
                          <Text style={styles.mutedXs}>+{a.xp} XP</Text>
                          <Text style={styles.mutedXs}>•</Text>
                          <Text style={styles.mutedXs}>{a.time}</Text>
                        </View>
                      </View>
                    </View>
                  </Card>
                ))}
              </View>
            </View>
          )}

          {selectedTab === "settings" && (
            <>
              {/* Avatar selection (only while editing) */}
              {isEditing && (
                <View style={{ gap: 8 }}>
                  <Text style={styles.h3}>Choose Avatar</Text>
                  <View
                    style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                  >
                    {AVATAR_OPTIONS.map((av) => {
                      const active = userData.avatar === av.id;
                      return (
                        <Pressable
                          key={av.id}
                          onPress={() =>
                            setUserData({ ...userData, avatar: av.id })
                          }
                          style={{
                            width: "31%",
                            borderRadius: 14,
                            paddingVertical: 14,
                            alignItems: "center",
                            borderWidth: 2,
                            borderColor: active ? C.primary : "transparent",
                            backgroundColor: active
                              ? "rgba(109,141,255,0.08)"
                              : C.card,
                          }}
                        >
                          <Text style={{ fontSize: 22 }}>{av.emoji}</Text>
                          <Text
                            style={{
                              color: C.text,
                              fontSize: 12,
                              marginTop: 6,
                            }}
                          >
                            {av.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* Account Settings */}
              <View style={{ gap: 8 }}>
                <Text style={styles.h3}>Account Settings</Text>
                <Card style={{ gap: 14 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <Mail size={16} color={C.text} />
                        <Text
                          style={{
                            color: C.text,
                            fontWeight: "700",
                            fontSize: 13,
                          }}
                        >
                          Email Address
                        </Text>
                      </View>
                      {isEditingEmail ? (
                        <TextInput
                          value={userData.email}
                          onChangeText={(t) =>
                            setUserData({ ...userData, email: t })
                          }
                          placeholder="your.email@example.com"
                          placeholderTextColor={C.textMuted}
                          keyboardType="email-address"
                          style={[styles.input, { marginTop: 8 }]}
                        />
                      ) : (
                        <Text style={{ color: C.textMuted, marginTop: 6 }}>
                          {userData.email}
                        </Text>
                      )}
                    </View>
                    <View
                      style={{
                        alignItems: "flex-end",
                        justifyContent: "center",
                      }}
                    >
                      <OutlineButton
                        onPress={() => setIsEditingEmail((s) => !s)}
                      >
                        {isEditingEmail ? (
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            <Save size={16} color={C.text} />
                            <Text style={{ color: C.text }}>Save</Text>
                          </View>
                        ) : (
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            <Edit2 size={16} color={C.text} />
                            <Text style={{ color: C.text }}>Edit</Text>
                          </View>
                        )}
                      </OutlineButton>
                    </View>
                  </View>

                  <View style={{ height: 1, backgroundColor: C.border }} />

                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <View>
                      <Text
                        style={{
                          color: C.text,
                          fontWeight: "700",
                          fontSize: 13,
                        }}
                      >
                        Notifications
                      </Text>
                      <Text style={styles.mutedXs}>
                        Receive daily reminders
                      </Text>
                    </View>
                    <OutlineButton>Enable</OutlineButton>
                  </View>

                  <View style={{ height: 1, backgroundColor: C.border }} />

                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <View>
                      <Text
                        style={{
                          color: C.text,
                          fontWeight: "700",
                          fontSize: 13,
                        }}
                      >
                        Privacy
                      </Text>
                      <Text style={styles.mutedXs}>
                        Control who sees your profile
                      </Text>
                    </View>
                    <OutlineButton>Public</OutlineButton>
                  </View>

                  <View style={{ height: 1, backgroundColor: C.border }} />

                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <View>
                      <Text
                        style={{
                          color: C.text,
                          fontWeight: "700",
                          fontSize: 13,
                        }}
                      >
                        Theme
                      </Text>
                      <Text style={styles.mutedXs}>Arcade neon theme</Text>
                    </View>
                    <OutlineButton>Change</OutlineButton>
                  </View>
                </Card>
              </View>

              {/* Danger Zone */}
              <View style={{ gap: 8 }}>
                <Text
                  style={{
                    color: C.destructive,
                    fontWeight: "800",
                    fontSize: 16,
                  }}
                >
                  Danger Zone
                </Text>
                <Card style={{ gap: 10 }}>
                  <OutlineButton>
                    <Text style={{ color: C.destructive }}>Reset Progress</Text>
                  </OutlineButton>
                  <Pressable
                    style={{
                      backgroundColor: C.destructive,
                      paddingVertical: 12,
                      alignItems: "center",
                      borderRadius: 12,
                    }}
                  >
                    <Text style={{ color: "white", fontWeight: "700" }}>
                      Delete Account
                    </Text>
                  </Pressable>
                </Card>
              </View>
            </>
          )}
        </View>
      </ScrollView>
      {/* Bottom Navigation */}
      <BottomNavbar
        routeMap={{
          home: "/dashboard",
          quiz: "/quiz",
          duel: "/pvp",
          leaderboard: "/leaderboard",
          profile: "/profile",
        }}
      />
    </View>
  );
}

/* ---------- Styles ---------- */
const styles = StyleSheet.create({
  input: {
    backgroundColor: "rgba(255,255,255,0.06)",
    color: C.text,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  inputBold: {
    backgroundColor: "rgba(255,255,255,0.06)",
    color: C.text,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: C.border,
    fontWeight: "800",
    fontSize: 18,
  },
  h3: { color: C.text, fontWeight: "800", fontSize: 16 },
  mutedSm: { color: C.textMuted, fontSize: 12 },
  mutedXs: { color: C.textMuted, fontSize: 11 },
  statCard: { flex: 1, alignItems: "center", paddingVertical: 12, gap: 4 },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: { color: C.text, fontWeight: "800", fontSize: 18 },
  statLabel: { color: C.textMuted, fontSize: 10 },
  kpiIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "rgba(109,141,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  kpiValue: { color: C.text, fontWeight: "800", fontSize: 22 },
  kpiFoot: { color: C.textMuted, fontSize: 12 },
  statTile: { width: "48%", gap: 8 },
  tileHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  tileIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  tileValue: { color: C.text, fontWeight: "800", fontSize: 22 },
  trendRow: { flexDirection: "row", alignItems: "center", gap: 6 },
});
