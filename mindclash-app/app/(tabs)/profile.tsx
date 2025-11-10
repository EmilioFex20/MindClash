import React, { useMemo, useState, useEffect } from "react";
import {
  ActivityIndicator,
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
  ImageSourcePropType,
} from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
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
import firestore from "@react-native-firebase/firestore";
import { useAuth } from "@/providers/AuthProvider";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useUserProgress } from "@/hooks/useUserProgress";
import { useNavigationTab } from "@/hooks/useNavigationTab";
import { Navbar } from "@/components/navbar";
import { LogOut } from "lucide-react-native";
import { computeLevel } from "@/utils/level-utils";
import { XP_PER_LEVEL } from "@/utils/level-utils";
import { AVATAR_OPTIONS } from "@/constants/user";

/* ---------- Design tokens ---------- */
const C = {
  bg: "#0B0B10",
  card: "#12131A",
  card2: "#151623",
  border: "rgba(255,255,255,0.08)",
  text: "#F6F7FB",
  textMuted: "rgba(246,247,251,0.65)",
  primary: "#E422DD",
  secondary: "#E422DD",
  success: "#37D67A",
  xp: "#E422DD",
  streak: "#FF5C5C",
  destructive: "#FF4D4F",
};

type LucideIcon = React.ComponentType<{ size?: number; color?: string }>;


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
            backgroundColor: active ? "rgba(228, 34, 221, 0.15)" : "transparent",
            borderColor: active ? "#E422DD" : C.border,
            borderWidth: 1,
            borderRadius: 12,
            paddingVertical: 10,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: active ? C.text : C.textMuted,
              fontWeight: "800",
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
  const { selectedTab: navTab, setSelectedTab: setNavTab } = useNavigationTab();
  const { uid, signOut } = useAuth();

  // Live Firestore reads
  const { profile, loading: profileLoading } = useUserProfile();
  const { progress, loading: progressLoading } = useUserProgress();
  const loading = profileLoading || progressLoading;

  // Local draft for editing fields (doesn't overwrite Firestore unless you Save)
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [selectedTab, setSelectedTab] = useState<
    "overview" | "stats" | "activity" | "settings"
  >("overview");

  const totalXp = (progress?.totalXp ?? profile?.xp ?? 0) as number;

  const { level, xpWithinLevel, xpToNext, progressPct } = computeLevel(totalXp);

  const [draft, setDraft] = useState({
    username: "",
    bio: "",
    avatarId: "ninja",
    contactEmail: "",
  });
  //Sign Out
  async function handleSignOut() {
    try {
      await signOut(); // calls firebase auth().signOut()
      router.replace("/(auth)/login"); // send them to your login route
    } catch (e: any) {
      console.error(e);
      Alert.alert("Sign out failed", e?.message ?? "Please try again.");
    }
  }

  // Sync draft from Firestore when it loads/changes
  useEffect(() => {
    if (!profile) return;
    setDraft((d) => ({
      ...d,
      username: profile.username ?? "",
      bio: profile.bio ?? "",
      avatarId: profile.selectedAvatar ?? "ninja",
      // pick your profile email field name; using contactEmail here
      contactEmail: (profile as any)?.contactEmail ?? "",
    }));
  }, [profile]);

  // Derived UI values
  const avatarEmoji = useMemo<ImageSourcePropType>(() => {
    return AVATAR_OPTIONS.find((a) => a.id === draft.avatarId)?.emojiSource ?? require("@/assets/emojis/robot.png");
  }, [draft.avatarId]);

  const rank = progress?.rank ?? profile?.rank ?? 999;
  const xp = (profile as any)?.xp ?? 0;
  const xpProgress = useMemo(
    () => (xp / Math.max(1, xpToNext)) * 100,
    [xp, xpToNext]
  );

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ActivityIndicator />
        </View>
      </View>
    );
  }

  // Save profile changes to Firestore
  async function handleSaveProfile() {
    try {
      if (!uid) throw new Error("No user id");
      await firestore().doc(`users/${uid}`).set(
        {
          username: draft.username.trim(),
          bio: draft.bio.trim(),
          selectedAvatar: draft.avatarId, // store the avatar *id*
          contactEmail: draft.contactEmail.trim(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
      setIsEditing(false);
      setIsEditingEmail(false);
      Alert.alert("Saved", "Profile updated successfully.");
    } catch (e: any) {
      console.error("Profile save error:", e);
      Alert.alert("Error", e?.message ?? "Could not save profile.");
    }
  }
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: 96,
          paddingHorizontal: 16,
          paddingTop: 12,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <GhostIconButton onPress={() => router.replace("/(tabs)/dashboard")}>
            <ArrowLeft size={18} color={C.text} />
          </GhostIconButton>
          <Text style={{ color: C.text, fontWeight: "800", fontSize: 18 }}>
            Profile
          </Text>
          <GhostIconButton
            onPress={() =>
              isEditing ? handleSaveProfile() : setIsEditing(true)
            }
          >
            {isEditing ? (
              <CheckCircle size={20} color={C.text} />
            ) : (
              <Edit2 size={20} color={C.text} />
            )}
          </GhostIconButton>
        </View>

        {/* Profile Header Card */}
        <Card tone="accent" style={{ gap: 12 }}>
          <View
            style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}
          >
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 24,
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
              <Image
                source={avatarEmoji}
                style={{ width: 64, height: 64 }}
                resizeMode="contain"
              />
            </View>

            <View style={{ flex: 1, gap: 6 }}>
              {isEditing ? (
                <TextInput
                  value={draft.username}
                  onChangeText={(t) => setDraft((d) => ({ ...d, username: t }))}
                  placeholder="Username"
                  placeholderTextColor={C.textMuted}
                  style={styles.inputBold}
                />
              ) : (
                <Text
                  style={{ color: C.text, fontSize: 22, fontWeight: "800" }}
                >
                  {draft.username || "Coder"}
                </Text>
              )}

              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <Badge>Level {level}</Badge>
                <Text style={{ color: C.textMuted }}>•</Text>
                <Text style={{ color: C.textMuted }}>Rank #{rank}</Text>
                {!!profile?.joinDate && (
                  <>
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
                        Joined{" "}
                        {/* You can format your Timestamp here if needed */}
                      </Text>
                    </View>
                  </>
                )}
              </View>

              {isEditing ? (
                <TextInput
                  value={draft.bio}
                  onChangeText={(t) => setDraft((d) => ({ ...d, bio: t }))}
                  placeholder="Tell us about yourself…"
                  placeholderTextColor={C.textMuted}
                  style={styles.input}
                />
              ) : (
                <Text style={{ color: C.textMuted, fontSize: 13 }}>
                  {draft.bio}
                </Text>
              )}
            </View>
          </View>

          {/* XP Progress (from profile fields xp/xpToNext if you store them there) */}
          <View style={{ gap: 6 }}>
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text style={{ color: C.text, fontWeight: "600", fontSize: 13 }}>
                Progress to Level {level + 1}
              </Text>
              <Text style={{ color: C.xp, fontWeight: "800" }}>
                {xpWithinLevel}/{xpToNext} XP
              </Text>
            </View>
            <ProgressBar value={progressPct} height={12} tint={C.xp} />
          </View>
        </Card>

        {/* Quick Stats Grid (from profile/progress as available) */}
        <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
          <Card style={styles.statCard}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: "rgba(255,92,92,0.12)" },
              ]}
            >
              <Flame size={18} color={C.streak} />
            </View>
            <Text style={styles.statValue}>{profile?.streak ?? 0}</Text>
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
            <Text style={styles.statValue}>{profile?.badgesEarned ?? 0}</Text>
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
            <Text style={styles.statValue}>{profile?.totalPoints ?? 0}</Text>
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
            <Text style={styles.statValue}>{profile?.hoursLearned ?? 0}</Text>
            <Text style={styles.statLabel}>Hours</Text>
          </Card>
        </View>

        {/* Tabs */}
        <View style={{ marginTop: 16 }}>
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

        {/* Overview (subject mastery: pull from progress doc if present) */}
        {selectedTab === "overview" && (
          <View style={{ marginTop: 16, gap: 12 }}>
            <Text style={styles.h3}>Subject Mastery</Text>
            {(
              [
                "programming",
                "algorithms",
                "databases",
                "networking",
                "ai",
                "security",
              ] as const
            ).map((id) => {
              const cfg = {
                programming: {
                  name: "Programming",
                  icon: Code,
                  color: "#3B82F6",
                },
                algorithms: {
                  name: "Algorithms",
                  icon: Target,
                  color: "#10B981",
                },
                databases: {
                  name: "Databases",
                  icon: Database,
                  color: "#A855F7",
                },
                networking: {
                  name: "Networking",
                  icon: Network,
                  color: "#F59E0B",
                },
                ai: { name: "AI/ML", icon: Brain, color: "#EC4899" },
                security: { name: "Security", icon: Shield, color: "#EF4444" },
              }[id];
              const Icon = cfg.icon as LucideIcon;
              const value = (progress as any)?.[`${id}Progress`] ?? 0; // 0..100 or 0..1 — normalize if needed
              const pct = value > 1 ? value : value * 100;

              return (
                <Card key={id} style={{ gap: 10 }}>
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
                          backgroundColor: cfg.color,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Icon size={18} color="#fff" />
                      </View>
                      <View>
                        <Text style={{ color: C.text, fontWeight: "700" }}>
                          {cfg.name}
                        </Text>
                        <Text style={styles.mutedSm}>
                          {pct >= 80
                            ? "Advanced"
                            : pct >= 50
                            ? "Intermediate"
                            : pct >= 25
                            ? "Beginner"
                            : "Novice"}
                        </Text>
                      </View>
                    </View>
                    <Text style={{ color: C.text, fontWeight: "800" }}>
                      {Math.round(pct)}%
                    </Text>
                  </View>
                  <ProgressBar value={pct} height={8} tint={cfg.color} />
                </Card>
              );
            })}
          </View>
        )}

        {/* Stats (simple example using totals) */}
        {selectedTab === "stats" && (
          <View style={{ marginTop: 16, gap: 12 }}>
            <Text style={styles.h3}>Detailed Statistics</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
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
                  {profile?.quizzesCompleted ?? 0}
                </Text>
                <View style={styles.trendRow}>
                  <TrendingUp size={12} color={C.success} />
                  <Text style={[styles.mutedXs, { color: C.success }]}>
                    Keep it up!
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
                <Text style={styles.tileValue}>
                  {profile?.duelsPlayed ?? 0}
                </Text>
                <View style={styles.trendRow}>
                  <TrendingUp size={12} color={C.success} />
                  <Text style={[styles.mutedXs, { color: C.success }]}>
                    Win more duels!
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
                  {profile?.badgesEarned ?? 0}
                </Text>
                <View style={styles.trendRow}>
                  <TrendingUp size={12} color={C.success} />
                  <Text style={[styles.mutedXs, { color: C.success }]}>
                    Nice streak!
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
                <Text style={styles.tileValue}>
                  {profile?.totalPoints ?? 0}
                </Text>
                <View style={styles.trendRow}>
                  <TrendingUp size={12} color={C.success} />
                  <Text style={[styles.mutedXs, { color: C.success }]}>
                    Grinding!
                  </Text>
                </View>
              </Card>
            </View>
          </View>
        )}

        {/* Activity (static for now; wire to your activity collection later) */}
        {selectedTab === "activity" && (
          <View style={{ marginTop: 16, gap: 8 }}>
            <Text style={styles.h3}>Recent Activity</Text>
            {/* Replace with your Firestore activity feed when ready */}
            <Card>
              <Text style={{ color: C.textMuted }}>
                Hook this to your activity collection.
              </Text>
            </Card>
          </View>
        )}

        {/* Settings (edit + save to Firestore) */}
        {selectedTab === "settings" && (
          <View style={{ marginTop: 16, gap: 12 }}>
            {isEditing && (
              <View style={{ gap: 8 }}>
                <Text style={styles.h3}>Choose Avatar</Text>
                <View
                  style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                >
                  {AVATAR_OPTIONS.map((av) => {
                    const active = draft.avatarId === av.id;
                    return (
                      <Pressable
                        key={av.id}
                        onPress={() =>
                          setDraft((d) => ({ ...d, avatarId: av.id }))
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
                        <Image 
                          source={av.emojiSource}
                          style={{ width: 32, height: 32 }}
                          resizeMode="contain"
                        />
                        <Text
                          style={{ color: C.text, fontSize: 12, marginTop: 6 }}
                        >
                          {av.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}

            <Text style={styles.h3}>Account Settings</Text>
            <Card style={{ gap: 14 }}>
              {/* Email in profile doc (contactEmail) */}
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
                      style={{ color: C.text, fontWeight: "700", fontSize: 13 }}
                    >
                      Email Address
                    </Text>
                  </View>
                  {isEditingEmail ? (
                    <TextInput
                      value={draft.contactEmail}
                      onChangeText={(t) =>
                        setDraft((d) => ({ ...d, contactEmail: t }))
                      }
                      placeholder="your.email@example.com"
                      placeholderTextColor={C.textMuted}
                      keyboardType="email-address"
                      style={[styles.input, { marginTop: 8 }]}
                    />
                  ) : (
                    <Text style={{ color: C.textMuted, marginTop: 6 }}>
                      {draft.contactEmail || "—"}
                    </Text>
                  )}
                </View>
                <View
                  style={{ alignItems: "flex-end", justifyContent: "center" }}
                >
                  <OutlineButton onPress={() => setIsEditingEmail((s) => !s)}>
                    {isEditingEmail ? (
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <Save size={16} color={C.text} />
                        <Text style={{ color: C.text }}>Done</Text>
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

              {/* Username & Bio visible in header; toggle via main edit button */}
              <Text style={styles.mutedXs}>
                Use the top-right edit/save button to update your username, bio
                & avatar.
              </Text>
            </Card>
            {/* --- Sign Out --- */}
            <Text style={styles.h3}>Account</Text>
            <Card style={{ gap: 10 }}>
              <Pressable
                onPress={handleSignOut}
                style={{
                  backgroundColor: "transparent",
                  borderColor: C.border,
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingVertical: 12,
                  alignItems: "center",
                  flexDirection: "row",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <LogOut size={16} color={C.text} />
                <Text style={{ color: C.text, fontWeight: "700" }}>
                  Sign Out
                </Text>
              </Pressable>
            </Card>

            {/* Danger Zone */}
            <Text
              style={{ color: C.destructive, fontWeight: "800", fontSize: 16 }}
            >
              Danger Zone
            </Text>
            <Card style={{ gap: 10 }}>
              <OutlineButton
                onPress={() =>
                  Alert.alert(
                    "Not implemented",
                    "Reset Progress is not implemented yet."
                  )
                }
              >
                <Text style={{ color: C.destructive }}>Reset Progress</Text>
              </OutlineButton>
              <Pressable
                style={{
                  backgroundColor: C.destructive,
                  paddingVertical: 12,
                  alignItems: "center",
                  borderRadius: 12,
                }}
                onPress={() =>
                  Alert.alert(
                    "Not implemented",
                    "Account deletion is not implemented yet."
                  )
                }
              >
                <Text style={{ color: "white", fontWeight: "700" }}>
                  Delete Account
                </Text>
              </Pressable>
            </Card>
          </View>
        )}
      </ScrollView>

      <Navbar selectedTab={navTab} onSelectTab={setNavTab} />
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
