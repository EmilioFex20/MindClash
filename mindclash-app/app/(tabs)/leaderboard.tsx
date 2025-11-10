import React, { useMemo, useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { useNavigationTab } from "@/hooks/useNavigationTab";
import {
  GlobalLeaderboardEntry,
  FriendsLeaderboardEntry,
  WeeklyLeaderEntry,
  SubjectLeaders,
} from "@/types/leaderboard";
import {
  Crown,
  Medal,
  Star,
  Users,
  Globe,
  ArrowLeft,
  TrendingUp,
  Flame,
  Target,
} from "lucide-react-native";
import { Navbar } from "@/components/navbar";

/* ---------- Theme ---------- */
const C = {
  bg: "#0B0B10",
  card: "#12131A",
  border: "rgba(255,255,255,0.08)",
  text: "#F6F7FB",
  muted: "rgba(246,247,251,0.65)",
  primary: "#E422DD",
  secondary: "#E422DD",
  success: "#37D67A",
  destructive: "#FF4D4F",
  streak: "#FF5C5C",
};

/* ---------- Mock Data (same structure) ---------- */
const GLOBAL_LEADERBOARD: GlobalLeaderboardEntry[] = [
  {
    rank: 1,
    username: "AlgoMaster",
    avatar: require("@/assets/emojis/robot.png"),
    level: 12,
    xp: 8750,
    streak: 45,
    badges: 28,
    country: "US",
    isCurrentUser: false,
  },
  {
    rank: 2,
    username: "CodeWizard",
    avatar: require("@/assets/emojis/wizard.png"),
    level: 11,
    xp: 8200,
    streak: 32,
    badges: 25,
    country: "CA",
    isCurrentUser: false,
  },
  {
    rank: 3,
    username: "DataNinja",
    avatar: require("@/assets/emojis/ninja.png"),
    level: 10,
    xp: 7890,
    streak: 28,
    badges: 23,
    country: "UK",
    isCurrentUser: false,
  },
  {
    rank: 4,
    username: "ByteHunter",
    avatar: require("@/assets/emojis/superhero.png"),
    level: 10,
    xp: 7650,
    streak: 21,
    badges: 22,
    country: "DE",
    isCurrentUser: false,
  },
  {
    rank: 5,
    username: "StackOverflow",
    avatar: require("@/assets/emojis/scientist.png"),
    level: 9,
    xp: 7200,
    streak: 19,
    badges: 20,
    country: "FR",
    isCurrentUser: false,
  },
  {
    rank: 42,
    username: "CodeNinja",
    avatar: require("@/assets/emojis/ninja.png"),
    level: 5,
    xp: 3420,
    streak: 7,
    badges: 12,
    country: "US",
    isCurrentUser: true,
  },
];

const FRIENDS_LEADERBOARD: FriendsLeaderboardEntry[] = [
  {
    rank: 1,
    username: "CodeNinja",
    avatar: require("@/assets/emojis/ninja.png"),
    level: 5,
    xp: 3420,
    streak: 7,
    badges: 12,
    isCurrentUser: true,
  },
  {
    rank: 2,
    username: "DevFriend1",
    avatar: require("@/assets/emojis/wizard.png"),
    level: 4,
    xp: 2890,
    streak: 5,
    badges: 9,
    isCurrentUser: false,
  },
  {
    rank: 3,
    username: "StudyBuddy",
    avatar: require("@/assets/emojis/scientist.png"),
    level: 4,
    xp: 2650,
    streak: 12,
    badges: 11,
    isCurrentUser: false,
  },
  {
    rank: 4,
    username: "JSExplorer",
    avatar: require("@/assets/emojis/robot.png"),
    level: 3,
    xp: 2100,
    streak: 3,
    badges: 7,
    isCurrentUser: false,
  },
];

const WEEKLY_LEADERS: WeeklyLeaderEntry[] = [
  {
    rank: 1,
    username: "AlgoBrain",
    avatar: require("@/assets/emojis/robot.png"),
    weeklyXP: 950,
    change: "+5",
  },
  {
    rank: 2,
    username: "CodeNinja",
    avatar: require("@/assets/emojis/ninja.png"),
    weeklyXP: 720,
    change: "+12",
    isCurrentUser: true,
  },
  {
    rank: 3,
    username: "QuizMaster",
    avatar: require("@/assets/emojis/scientist.png"),
    weeklyXP: 680,
    change: "-1",
  },
];

const SUBJECT_LEADERS: SubjectLeaders = {
  programming: [
    { rank: 1, username: "CodeGuru", avatar: require("@/assets/emojis/wizard.png"), score: 95 },
    {
      rank: 2,
      username: "CodeNinja",
      avatar: require("@/assets/emojis/ninja.png"),
      score: 87,
      isCurrentUser: true,
    },
    { rank: 3, username: "DevMaster", avatar: require("@/assets/emojis/superhero.png"), score: 82 },
  ],
  algorithms: [
    { rank: 1, username: "AlgoKing", avatar: require("@/assets/emojis/wizard.png"), score: 98 },
    { rank: 2, username: "SortMaster", avatar: require("@/assets/emojis/scientist.png"), score: 91 },
    {
      rank: 3,
      username: "CodeNinja",
      avatar: require("@/assets/emojis/ninja.png"),
      score: 76,
      isCurrentUser: true,
    },
  ],
} as const;

/* ---------- Tiny UI primitives ---------- */
const Card = ({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: any;
}) => <View style={[styles.card, style]}>{children}</View>;

const Badge = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.badge}>
    <Text style={{ color: C.text, fontSize: 12, fontWeight: "700" }}>
      {children}
    </Text>
  </View>
);

const Segmented = ({
  value,
  onChange,
  items,
}: {
  value: string;
  onChange: (v: string) => void;
  items: { key: string; label: string }[];
}) => (
  <View style={styles.segmentedRow}>
    {items.map((it) => {
      const active = value === it.key;
      return (
        <Pressable
          key={it.key}
          onPress={() => onChange(it.key)}
          style={[styles.segment, active && styles.segmentActive]}
        >
          <Text
            style={{
              color: active ? C.text : C.muted,
              fontWeight: active ? "800" : "600",
            }}
          >
            {it.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

/* ---------- Helpers ---------- */
function RankIcon({ rank }: { rank: number }) {
  if (rank === 1) return <Crown size={18} color="#EAB308" />;
  if (rank === 2) return <Medal size={18} color="#9CA3AF" />;
  if (rank === 3) return <Medal size={18} color="#D97706" />;
  return <Text style={{ color: C.muted, fontWeight: "800" }}>#{rank}</Text>;
}
function rankBadgeStyle(rank: number) {
  if (rank === 1) return { backgroundColor: "rgba(234,179,8,0.25)" };
  if (rank === 2) return { backgroundColor: "rgba(156,163,175,0.25)" };
  if (rank === 3) return { backgroundColor: "rgba(217,119,6,0.25)" };
  return { backgroundColor: "rgba(255,255,255,0.05)" };
}
function changeColor(change: string) {
  if (change.startsWith("+")) return C.success;
  if (change.startsWith("-")) return C.destructive;
  return C.muted;
}

/* ---------- Screen ---------- */
export default function LeaderboardScreen() {
  const router = useRouter();
  const { selectedTab: navTab, setSelectedTab: setNavTab } = useNavigationTab();
  const [selectedSection, setSelectedSection] = useState<
    "global" | "friends" | "weekly" | "subjects"
  >("global");
  const [selectedSubject, setSelectedSubject] = useState<
    "programming" | "algorithms"
  >("programming");

  const handleSectionChange = (section: string) => {
    setSelectedSection(section as "global" | "friends" | "weekly" | "subjects");
  };

  useEffect(() => {
    // Ensure the initial section is set to global when component mounts
    setSelectedSection("global");
  }, []);

  const currentUser = useMemo(
    () => GLOBAL_LEADERBOARD.find((u) => u.isCurrentUser),
    []
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 28 }}>
        {/* Header */}
        <View style={styles.headerRow}>
          <Pressable 
            onPress={() => router.replace("/(tabs)/dashboard")} 
            style={styles.iconBtn}
          >
            <ArrowLeft size={18} color={C.text} />
          </Pressable>
          <Text style={styles.title}>Leaderboard</Text>
          <View style={{ width: 36 }} />
        </View>

        {/* Current user card */}
        {currentUser && (
          <Card
            style={{
              marginBottom: 12,
              borderColor: "#E422DD",
              backgroundColor: "rgba(228, 34, 221, 0.08)",
            }}
          >
            <View style={styles.row}>
              <View
                style={[styles.avatarBox, rankBadgeStyle(currentUser.rank)]}
              >
                <Image source={currentUser.avatar} style={{ width: 40, height: 40 }} resizeMode="contain" />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.row}>
                  <Text style={styles.username}>{currentUser.username}</Text>
                  <Badge>You</Badge>
                </View>
                <Text style={{ color: C.muted, fontSize: 12 }}>
                  Rank #{currentUser.rank} • Level {currentUser.level} •{" "}
                  {currentUser.xp} XP
                </Text>
              </View>
              <RankIcon rank={currentUser.rank} />
            </View>
          </Card>
        )}

        {/* Segmented tabs */}
        <Segmented
          value={selectedSection}
          onChange={(v) => setSelectedSection(v as any)}
          items={[
            { key: "global", label: "Global" },
            { key: "friends", label: "Friends" },
            { key: "weekly", label: "Weekly" },
            { key: "subjects", label: "Subjects" },
          ]}
        />

        <View style={{ height: 14 }} />

        {/* Global */}
        {selectedSection === "global" && (
          <>
            <View style={styles.sectionTitleRow}>
              <Globe size={18} color={C.primary} />
              <Text style={styles.sectionTitle}>Global Rankings</Text>
            </View>

            <View style={{ gap: 10 }}>
              {GLOBAL_LEADERBOARD.slice(0, 10).map((user) => (
                <Card
                  key={user.rank}
                  style={[
                    user.isCurrentUser && {
                      backgroundColor: "rgba(228, 34, 221, 0.08)",
                      borderColor: "#E422DD",
                    },
                    user.rank === 1 && {
                      borderColor: "#EAB308",
                      borderWidth: 1,
                      backgroundColor: "rgba(234,179,8,0.1)",
                    },
                    user.rank === 2 && {
                      borderColor: "#9CA3AF",
                      borderWidth: 1,
                      backgroundColor: "rgba(156,163,175,0.1)",
                    },
                    user.rank === 3 && {
                      borderColor: "#D97706",
                      borderWidth: 1,
                      backgroundColor: "rgba(217,119,6,0.1)",
                    },
                  ]}
                >
                  <View style={styles.row}>
                    <View style={[styles.avatarBox, rankBadgeStyle(user.rank)]}>
                      <Image source={user.avatar} style={{ width: 40, height: 40 }} resizeMode="contain" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={[styles.row, { marginBottom: 2 }]}>
                        <Text style={styles.username}>{user.username}</Text>
                        {user.isCurrentUser && <Badge>You</Badge>}
                        <Text style={{ color: C.muted, fontSize: 12 }}>
                          {user.country}
                        </Text>
                      </View>
                      <View style={[styles.row, { gap: 14 }]}>
                        <Text style={styles.mutedSmall}>
                          Level {user.level}
                        </Text>
                        <Text style={styles.mutedSmall}>{user.xp} XP</Text>
                        <View style={styles.row}>
                          <Flame size={12} color={C.streak} />
                          <Text style={[styles.mutedSmall, { marginLeft: 4 }]}>
                            {user.streak}
                          </Text>
                        </View>
                        <View style={styles.row}>
                          <Star size={12} color={C.success} />
                          <Text style={[styles.mutedSmall, { marginLeft: 4 }]}>
                            {user.badges}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <RankIcon rank={user.rank} />
                  </View>
                </Card>
              ))}
            </View>
          </>
        )}

        {/* Friends */}
        {selectedSection === "friends" && (
          <>
            <View
              style={[
                styles.row,
                { justifyContent: "space-between", marginBottom: 10 },
              ]}
            >
              <View style={styles.row}>
                <Users size={18} color={C.secondary} />
                <Text style={styles.sectionTitle}>Friends Rankings</Text>
              </View>
              <Pressable style={styles.outlineBtn}>
                <Text style={{ color: C.text, fontWeight: "700" }}>
                  Add Friends
                </Text>
              </Pressable>
            </View>

            <View style={{ gap: 10 }}>
              {FRIENDS_LEADERBOARD.map((user) => (
                <Card
                  key={user.rank}
                  style={[
                    user.isCurrentUser && {
                      backgroundColor: "rgba(109,141,255,0.08)",
                      borderColor: "rgba(109,141,255,0.25)",
                    },
                  ]}
                >
                  <View style={styles.row}>
                    <View style={[styles.avatarBox, rankBadgeStyle(user.rank)]}>
                      <Image source={user.avatar} style={{ width: 40, height: 40 }} resizeMode="contain" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={[styles.row, { marginBottom: 2 }]}>
                        <Text style={styles.username}>{user.username}</Text>
                        {user.isCurrentUser && <Badge>You</Badge>}
                      </View>
                      <View style={[styles.row, { gap: 14 }]}>
                        <Text style={styles.mutedSmall}>
                          Level {user.level}
                        </Text>
                        <Text style={styles.mutedSmall}>{user.xp} XP</Text>
                        <View style={styles.row}>
                          <Flame size={12} color={C.streak} />
                          <Text style={[styles.mutedSmall, { marginLeft: 4 }]}>
                            {user.streak}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <RankIcon rank={user.rank} />
                  </View>
                </Card>
              ))}
            </View>
          </>
        )}

        {/* Weekly */}
        {selectedSection === "weekly" && (
          <>
            <View style={styles.sectionTitleRow}>
              <TrendingUp size={18} color={C.secondary} />
              <Text style={styles.sectionTitle}>
                This Week's Top Performers
              </Text>
            </View>

            <Card
              style={{
                backgroundColor: "rgba(142,136,255,0.08)",
                borderColor: "rgba(142,136,255,0.25)",
              }}
            >
              <View style={{ alignItems: "center", gap: 6 }}>
                <Text style={{ color: C.muted, fontSize: 12 }}>
                  Week ends in
                </Text>
                <Text
                  style={{ color: C.text, fontWeight: "800", fontSize: 18 }}
                >
                  2 days
                </Text>
                <Text style={{ color: C.muted, fontSize: 12 }}>
                  Keep learning to climb higher!
                </Text>
              </View>
            </Card>

            <View style={{ gap: 10, marginTop: 10 }}>
              {WEEKLY_LEADERS.map((user) => (
                <Card
                  key={user.rank}
                  style={[
                    user.isCurrentUser && {
                      backgroundColor: "rgba(109,141,255,0.08)",
                      borderColor: "rgba(109,141,255,0.25)",
                    },
                  ]}
                >
                  <View style={styles.row}>
                    <View style={[styles.avatarBox, rankBadgeStyle(user.rank)]}>
                      <Image source={user.avatar} style={{ width: 40, height: 40 }} resizeMode="contain" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={[styles.row, { marginBottom: 2 }]}>
                        <Text style={styles.username}>{user.username}</Text>
                        {user.isCurrentUser && <Badge>You</Badge>}
                      </View>
                      <View style={[styles.row, { gap: 14 }]}>
                        <Text style={styles.mutedSmall}>
                          {user.weeklyXP} XP this week
                        </Text>
                        <Text
                          style={[
                            styles.mutedSmall,
                            { color: changeColor(user.change) },
                          ]}
                        >
                          {user.change} positions
                        </Text>
                      </View>
                    </View>
                    <RankIcon rank={user.rank} />
                  </View>
                </Card>
              ))}
            </View>
          </>
        )}

        {/* Subjects */}
        {selectedSection === "subjects" && (
          <>
            <View style={styles.sectionTitleRow}>
              <Target size={18} color={C.primary} />
              <Text style={styles.sectionTitle}>Subject Rankings</Text>
            </View>

            <View style={[styles.row, { gap: 8, marginBottom: 10 }]}>
              <Pressable
                onPress={() => setSelectedSubject("programming")}
                style={[
                  styles.pill,
                  selectedSubject === "programming" && styles.pillActive,
                ]}
              >
                <Text
                  style={{
                    color: selectedSubject === "programming" ? C.text : C.muted,
                    fontWeight: "800",
                  }}
                >
                  Programming
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setSelectedSubject("algorithms")}
                style={[
                  styles.pill,
                  selectedSubject === "algorithms" && styles.pillActive,
                ]}
              >
                <Text
                  style={{
                    color: selectedSubject === "algorithms" ? C.text : C.muted,
                    fontWeight: "800",
                  }}
                >
                  Algorithms
                </Text>
              </Pressable>
            </View>

            <View style={{ gap: 10 }}>
              {SUBJECT_LEADERS[selectedSubject].map((user) => (
                <Card
                  key={user.rank}
                  style={[
                    user && {
                      backgroundColor: "rgba(109,141,255,0.08)",
                      borderColor: "rgba(109,141,255,0.25)",
                    },
                  ]}
                >
                  <View style={styles.row}>
                    <View style={[styles.avatarBox, rankBadgeStyle(user.rank)]}>
                      <Image source={user.avatar} style={{ width: 40, height: 40 }} resizeMode="contain" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={[styles.row, { marginBottom: 2 }]}>
                        <Text style={styles.username}>{user.username}</Text>
                        {user && <Badge>You</Badge>}
                      </View>
                      <Text style={styles.mutedSmall}>
                        Average Score: {user.score}%
                      </Text>
                    </View>
                    <RankIcon rank={user.rank} />
                  </View>
                </Card>
              ))}
            </View>
          </>
        )}
      </ScrollView>
      <Navbar selectedTab={navTab} onSelectTab={setNavTab} />
    </View>
  );
}

/* ---------- Styles ---------- */
const styles = StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderColor: C.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    padding: 14,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderColor: C.border,
    borderWidth: StyleSheet.hairlineWidth,
  },
  title: { color: C.text, fontWeight: "800", fontSize: 18 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  avatarBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 6,
  },
  username: { color: C.text, fontWeight: "800" },
  mutedSmall: { color: C.muted, fontSize: 12 },
  badge: {
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  segmentedRow: { flexDirection: "row", gap: 8 },
  segment: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 12,
    borderColor: C.border,
    borderWidth: 1,
  },
  segmentActive: {
    backgroundColor: "rgba(228, 34, 221, 0.15)",
    borderColor: "#E422DD",
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  sectionTitle: { color: C.text, fontWeight: "800", fontSize: 16 },
  outlineBtn: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderColor: C.border,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderColor: C.border,
    borderWidth: 1,
  },
  pillActive: {
    backgroundColor: "rgba(228, 34, 221, 0.15)",
    borderColor: "#E422DD",
  },
});
