import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
  Image,
} from "react-native";
import { ProgressBar } from "react-native-paper";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@react-navigation/native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AVATAR_OPTIONS } from "@/constants/user";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useUserProgress } from "@/hooks/useUserProgress"; // or remove if not needed
import { avatarEmojiFromId } from "@/utils/avatar";

interface Subject {
  id: string;
  name: string;
  icon: string;
  color: string;
  progress: number;
}

interface Challenge {
  id: number;
  title: string;
  subject: string;
  xp: number;
  difficulty: "Easy" | "Medium" | "Hard";
  completed: boolean;
}

interface Achievement {
  id: number;
  title: string;
  description: string;
  icon: string;
  earned: string;
}

export default function Dashboard() {
  const theme = useTheme();
  const [selectedTab, setSelectedTab] = useState("home");
  const { profile, loading: profileLoading } = useUserProfile();
  const { progress, loading: progressLoading } = useUserProgress(); // or remove

  const username = profile?.username ?? "Coder";
  const avatarEmoji = avatarEmojiFromId(profile?.selectedAvatar); // you used selectedAvatar in onboarding

  const level = progress?.level ?? 1; // or profile?.level if you store it there
  const rank = progress?.rank ?? 999; // fallback while loading

  // User profile state (will come from authentication)
  const [userProfile, setUserProfile] = useState({
    username: "",
    avatar: "👤", // default avatar
  });

  // Game progress state
  const [userProgress, setUserProgress] = useState({
    level: 1,
    xp: 0,
    xpToNext: 100,
    streak: 0,
    totalPoints: 0,
    rank: 0,
    completedToday: 0,
    // Progress by subject (0 to 1)
    programmingProgress: 0,
    algorithmsProgress: 0,
    databasesProgress: 0,
    networkingProgress: 0,
    aiProgress: 0,
    securityProgress: 0,
  });

  // Function to calculate level based on XP
  const calculateLevel = (xp: number) => {
    // Each level requires 10% more XP than the previous one
    let level = 1;
    let xpForNextLevel = 100; // Initial XP for level 2
    let remainingXp = xp;

    while (remainingXp >= xpForNextLevel) {
      level++;
      remainingXp -= xpForNextLevel;
      xpForNextLevel = Math.floor(xpForNextLevel * 1.1); // 10% more XP for next level
    }

    return {
      level,
      currentXp: remainingXp,
      xpToNext: xpForNextLevel,
    };
  };

  // Function to update XP and recalculate level
  const updateProgress = (earnedXp: number) => {
    const newTotalXp = userProgress.xp + earnedXp;
    const newProgress = calculateLevel(newTotalXp);

    setUserProgress((prev) => ({
      ...prev,
      level: newProgress.level,
      xp: newProgress.currentXp,
      xpToNext: newProgress.xpToNext,
      totalPoints: prev.totalPoints + earnedXp,
    }));
  };

  // Effect to load user data when component mounts
  useEffect(() => {
    const loadUserData = async () => {
      try {
        // Load stored user data (this will come from your backend/authentication)
        const storedUsername = await AsyncStorage.getItem("username");
        const storedAvatar = await AsyncStorage.getItem("selectedAvatar");

        // Update user profile
        setUserProfile({
          username: storedUsername || "User",
          avatar: storedAvatar || "👤",
        });

        // Load user progress (this will come from your backend)
        const userProgressData = await AsyncStorage.getItem("userProgress");
        if (userProgressData) {
          const savedProgress = JSON.parse(userProgressData);
          const levelInfo = calculateLevel(savedProgress.totalXp || 0);

          setUserProgress((prev) => ({
            ...prev,
            ...savedProgress,
            level: levelInfo.level,
            xp: levelInfo.currentXp,
            xpToNext: levelInfo.xpToNext,
          }));
        }

        // Update profile with stored data if available
        if (storedUsername && storedAvatar) {
          const avatarSource =
            AVATAR_OPTIONS.find((a) => a.id === storedAvatar)?.emojiSource || require("@/assets/emojis/robot.png");
          setUserProfile({
            username: storedUsername,
            avatar: avatarEmoji,
          });
        }
      } catch (error) {
        // Handle error appropriately in production
        Alert.alert(
          "Error",
          "No se pudieron cargar los datos del usuario. Por favor, intenta de nuevo."
        );
      }
    };

    loadUserData();
  }, []);

  // Update subject progress from user state
  const CS_SUBJECTS: Subject[] = [
    {
      id: "programming",
      name: "Programming",
      icon: "code-tags",
      color: "#3B82F6",
      progress: userProgress.programmingProgress || 0,
    },
    {
      id: "algorithms",
      name: "Algorithms",
      icon: "chart-timeline-variant",
      color: "#22C55E",
      progress: userProgress.algorithmsProgress || 0,
    },
    {
      id: "databases",
      name: "Databases",
      icon: "database",
      color: "#A855F7",
      progress: userProgress.databasesProgress || 0,
    },
    {
      id: "networking",
      name: "Networking",
      icon: "access-point-network",
      color: "#FB923C",
      progress: userProgress.networkingProgress || 0,
    },
    {
      id: "ai",
      name: "AI/ML",
      icon: "brain",
      color: "#EC4899",
      progress: userProgress.aiProgress || 0,
    },
    {
      id: "security",
      name: "Security",
      icon: "shield-lock",
      color: "#EF4444",
      progress: userProgress.securityProgress || 0,
    },
  ];

  const DAILY_CHALLENGES: Challenge[] = [
    {
      id: 1,
      title: "Array Algorithms",
      subject: "Programming",
      xp: 50,
      difficulty: "Easy",
      completed: false,
    },
    {
      id: 2,
      title: "SQL Joins",
      subject: "Databases",
      xp: 75,
      difficulty: "Medium",
      completed: true,
    },
    {
      id: 3,
      title: "Network Protocols",
      subject: "Networking",
      xp: 100,
      difficulty: "Hard",
      completed: false,
    },
  ];

  const RECENT_ACHIEVEMENTS: Achievement[] = [
    {
      id: 1,
      title: "First Quiz Master",
      description: "Completed your first quiz",
      icon: "🏆",
      earned: "2 days ago",
    },
    {
      id: 2,
      title: "Week Warrior",
      description: "7-day learning streak",
      icon: "🔥",
      earned: "1 day ago",
    },
    {
      id: 3,
      title: "Code Crusher",
      description: "Solved 10 programming problems",
      icon: "💻",
      earned: "3 hours ago",
    },
  ];

  const getDifficultyColor = (difficulty: "Easy" | "Medium" | "Hard") => {
    switch (difficulty) {
      case "Easy":
        return { backgroundColor: "#dbfce7", color: "#488954" };
      case "Medium":
        return { backgroundColor: "#fef9c2", color: "#9b7a31" };
      case "Hard":
        return { backgroundColor: "#ffe2e2", color: "#b40935" };
      default:
        return { backgroundColor: "#E5E7EB", color: "#374151" };
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#0b0c16",
    },
    scrollView: {
      flex: 1,
      backgroundColor: "transparent",
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: 16,
    },
    userInfo: { flexDirection: "row", alignItems: "center" },
    avatarContainer: {
      marginRight: 12,
    },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
    },
    greeting: { fontWeight: "bold", fontSize: 16, color: "#FFFFFF" },
    subText: { color: "#9CA3AF", fontSize: 14 },
    headerIcons: {
      flexDirection: "row",
      paddingRight: 8,
    },
    statsContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 8,
    },
    statBox: {
      flex: 1,
      alignItems: "center",
      backgroundColor: "#131423",
      borderRadius: 12,
      paddingVertical: 22,
      marginHorizontal: 4,
      borderWidth: 1,
      borderColor: "#333463",
      height: 170,
      justifyContent: "space-between",
    },
    statValue: {
      color: "#FFFFFF",
      fontSize: 24,
      fontWeight: "bold",
      marginTop: 4,
    },
    statLabel: {
      color: "#9CA3AF",
      fontSize: 12,
      marginTop: 2,
    },
    card: {
      backgroundColor: "rgba(255, 255, 255, 0.05)",
      padding: 12,
      borderRadius: 12,
      marginVertical: 6,
      marginHorizontal: 16,
      elevation: 1,
      borderColor: "#31325e",
      borderWidth: 1,
    },
    progressCard: {
      padding: 20,
      paddingTop: 24,
      paddingBottom: 16,
      borderRadius: 12,
      marginVertical: 6,
      marginHorizontal: 16,
      elevation: 1,
      borderColor: "#6B156B",
      borderWidth: 0.2,
      minHeight: 160,
      overflow: "hidden",
      position: "relative",
    },
    progressContainer: {
      marginVertical: 6,
    },
    progressTitle: {
      color: "#FFFFFF",
      fontSize: 14,
    },
    levelProgressBar: {
      height: 16,
      borderRadius: 8,
      margin: 0,
    },
    levelProgressBarFill: {
      position: "absolute",
      height: "100%",
      borderRadius: 8,
    },
    progressMessage: {
      color: "#9CA3AF",
      fontSize: 12,
      flex: 1,
    },
    progressToGo: {
      color: "#FFFFFF",
      fontSize: 12,
      fontWeight: "600",
      marginLeft: 8,
    },
    section: { marginTop: 10 },
    sectionTitle: {
      fontWeight: "600",
      fontSize: 16,
      marginLeft: 16,
      marginBottom: 4,
      color: "#FFFFFF",
    },
    smallText: { fontSize: 12, color: "#FFFFFF" },
    muted: { fontSize: 11, color: "#9CA3AF" },
    row: { flexDirection: "row", alignItems: "center" },
    rowBetween: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    challengeTitle: { fontSize: 13, fontWeight: "700", color: "#FFFFFF" },
    subjectName: {
      fontSize: 13,
      fontWeight: "600",
      marginBottom: 4,
      color: "#FFFFFF",
    },
    subjectProgress: { fontSize: 12, color: "#9CA3AF" },
    playBtn: {
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: "#D023CB",
      alignItems: "center",
      justifyContent: "center",
    },
    timeText: { fontSize: 10, color: "#9CA3AF" },
    quickActionsContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      marginTop: 8,
    },
    quickActionButton: {
      flex: 1,
      backgroundColor: "rgba(255, 255, 255, 0.05)",
      borderRadius: 12,
      padding: 16,
      marginHorizontal: 4,
      alignItems: "center",
      borderWidth: 1,
      borderColor: "#31325e",
      elevation: 1,
    },
    quickActionIcon: {
      width: 48,
      height: 48,
      borderRadius: 12,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 8,
    },
    quickActionTitle: {
      fontSize: 16,
      fontWeight: "600",
      color: "#FFFFFF",
      marginBottom: 4,
    },
    quickActionSubtitle: {
      fontSize: 12,
      color: "#9CA3AF",
    },
    bottomNav: {
      flexDirection: "row",
      justifyContent: "space-around",
      borderTopWidth: 1,
      borderColor: "rgba(229, 231, 235, 0.1)",
      backgroundColor: "rgba(0, 0, 0, 0.95)",
      paddingVertical: 8,
      elevation: 8,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
    },
    navButton: {
      alignItems: "center",
      padding: 8,
    },
    navLabel: {
      fontSize: 10,
      marginTop: 4,
      color: "#9CA3AF",
      textAlign: "center",
    },
    activeNavIcon: {
      backgroundColor: "#e423dd",
      borderRadius: 8,
      padding: 8,
      flexDirection: "column",
      alignItems: "center",
      width: 56,
    },
    navIconContainer: {
      flexDirection: "column",
      alignItems: "center",
      padding: 8,
      width: 56,
    },
  });

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["rgba(11,12,22,0.8)", "rgba(11,12,22,0.95)"]}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.userInfo}>
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={["#d936e2", "#9f5df6", "#496fff"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatar}
              >
                <Image
                  source={avatarEmoji}
                  style={{ width: 42, height: 42 }}
                  resizeMode="contain"
                />
              </LinearGradient>
            </View>
            <View>
              <Text style={styles.greeting}>Hi, {username}!</Text>
              <Text style={styles.subText}>
                Level {level} • Rank #{rank}
              </Text>
            </View>
          </View>

          <View style={styles.headerIcons}>
            <Feather name="gift" size={16} color="#FFFFFF" />
            <Feather
              name="bell"
              size={16}
              color="#FFFFFF"
              style={{ marginLeft: 28 }}
            />
            <Feather
              name="settings"
              size={16}
              color="#FFFFFF"
              style={{ marginLeft: 28 }}
            />
          </View>
        </View>

        {/* Progress */}
        <View style={styles.progressCard}>
          <LinearGradient
            colors={["#200d28", "#1a142d", "#0f182f"]}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <View style={[styles.rowBetween, { marginBottom: 32 }]}>
            <Text style={[styles.progressTitle, { fontWeight: "bold" }]}>
              Progress to Level {userProgress.level + 1}
            </Text>
            <Text
              style={[
                styles.progressTitle,
                { fontWeight: "bold", color: "#D023CB" },
              ]}
            >
              {userProgress.xp}/{userProgress.xpToNext} XP
            </Text>
          </View>
          <View
            style={[styles.levelProgressBar, { backgroundColor: "#2a2c42" }]}
          >
            <LinearGradient
              colors={["#8270F1", "#13B5D4"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.levelProgressBarFill,
                {
                  width: `${(userProgress.xp / userProgress.xpToNext) * 100}%`,
                },
              ]}
            />
          </View>
          <View style={{ flex: 1, position: "relative", marginTop: 4 }}>
            <Text
              style={[
                styles.progressMessage,
                { position: "absolute", left: 0, bottom: 0 },
              ]}
            >
              Keep going! You're doing great
            </Text>
            <Text
              style={[
                styles.progressMessage,
                { position: "absolute", right: 0, bottom: 0 },
              ]}
            >
              {userProgress.xpToNext - userProgress.xp} XP to go
            </Text>
          </View>
        </View>

        {/* Stats Counters */}
        <View style={styles.statsContainer}>
          <Pressable
            style={({ pressed }) => [
              styles.statBox,
              pressed && { backgroundColor: "#1a1b2b" },
            ]}
          >
            <View
              style={{
                backgroundColor: "#2f2828",
                width: 40,
                height: 40,
                borderRadius: 10,
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <MaterialCommunityIcons name="fire" size={24} color="#e2930e" />
            </View>
            <Text style={styles.statValue}>{userProgress.streak}</Text>
            <Text style={styles.statLabel}>Streak</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.statBox,
              pressed && { backgroundColor: "#1a1b2b" },
            ]}
          >
            <View
              style={{
                backgroundColor: "#1a2d31",
                width: 40,
                height: 40,
                borderRadius: 10,
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <MaterialCommunityIcons
                name="medal-outline"
                size={24}
                color="#209c52"
              />
            </View>
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>Badges</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.statBox,
              pressed && { backgroundColor: "#1a1b2b" },
            ]}
          >
            <View
              style={{
                backgroundColor: "#281635",
                width: 40,
                height: 40,
                borderRadius: 10,
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <MaterialCommunityIcons name="trophy" size={24} color="#e423dd" />
            </View>
            <Text style={styles.statValue}>{userProgress.totalPoints}</Text>
            <Text style={styles.statLabel}>Points</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.statBox,
              pressed && { backgroundColor: "#1a1b2b" },
            ]}
          >
            <View
              style={{
                backgroundColor: "#111d3b",
                width: 40,
                height: 40,
                borderRadius: 10,
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <MaterialCommunityIcons
                name="clock-outline"
                size={24}
                color="#0072ff"
              />
            </View>
            <Text style={styles.statValue}>{userProgress.completedToday}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </Pressable>
        </View>

        {/* Daily Challenges */}
        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Daily Challenges</Text>
            <Text
              style={{ color: "#D023CB", marginRight: 32, fontWeight: "900" }}
            >
              View All ›
            </Text>
          </View>
          {DAILY_CHALLENGES.map((ch) => {
            const diffColor = getDifficultyColor(ch.difficulty);
            return (
              <View
                key={ch.id}
                style={[styles.card, { opacity: ch.completed ? 0.7 : 1 }]}
              >
                <View style={styles.row}>
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      backgroundColor: "#281635",
                      justifyContent: "center",
                      alignItems: "center",
                      marginRight: 10,
                    }}
                  >
                    <Ionicons
                      name={ch.completed ? "star" : ("book-outline" as any)}
                      size={22}
                      color="#e423dd"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        marginBottom: 2,
                      }}
                    >
                      <Text style={styles.challengeTitle}>{ch.title}</Text>
                      <View
                        style={{
                          paddingHorizontal: 6,
                          borderRadius: 6,
                          backgroundColor: diffColor.backgroundColor,
                          marginLeft: 8,
                        }}
                      >
                        <Text
                          style={{
                            color: diffColor.color,
                            fontSize: 10,
                            fontWeight: "700",
                          }}
                        >
                          {ch.difficulty}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.muted}>
                      {ch.subject} • +{ch.xp} XP
                    </Text>
                  </View>
                  {!ch.completed && (
                    <Pressable style={styles.playBtn}>
                      <Feather name="play" size={16} color="#fff" />
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Subjects */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Progress</Text>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              marginHorizontal: 12,
            }}
          >
            {CS_SUBJECTS.map((sub, index) => (
              <View
                key={sub.id}
                style={[
                  styles.card,
                  {
                    width: "47%",
                    marginHorizontal: "1.5%",
                    marginVertical: 6,
                    height: 95,
                    paddingVertical: 10,
                  },
                ]}
              >
                <View style={[styles.row, { alignItems: "flex-start" }]}>
                  <View
                    style={{
                      width: 35,
                      height: 35,
                      borderRadius: 8,
                      backgroundColor: sub.color,
                      justifyContent: "center",
                      alignItems: "center",
                      marginRight: 10,
                      marginTop: 2,
                    }}
                  >
                    <MaterialCommunityIcons
                      name={sub.icon as any}
                      size={18}
                      color="#fff"
                    />
                  </View>
                  <View style={{ flex: 1, marginBottom: 20 }}>
                    <Text style={styles.subjectName}>{sub.name}</Text>
                    <Text style={[styles.subjectProgress, { marginTop: 4 }]}>
                      {Math.round(sub.progress * 100)}%
                    </Text>
                  </View>
                </View>
                <ProgressBar
                  progress={sub.progress}
                  color="#e423dd"
                  style={{
                    height: 10,
                    borderRadius: 8,
                    marginTop: "auto",
                    backgroundColor: "#2a2c42",
                  }}
                />
              </View>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsContainer}>
            <Pressable style={styles.quickActionButton}>
              <View
                style={[styles.quickActionIcon, { backgroundColor: "#281635" }]}
              >
                <MaterialCommunityIcons
                  name="sword-cross"
                  size={24}
                  color="#e423dd"
                />
              </View>
              <Text style={styles.quickActionTitle}>1v1 Duel</Text>
              <Text style={styles.quickActionSubtitle}>Challenge friends</Text>
            </Pressable>

            <Pressable style={styles.quickActionButton}>
              <View
                style={[styles.quickActionIcon, { backgroundColor: "#111d3b" }]}
              >
                <MaterialCommunityIcons
                  name="trophy"
                  size={24}
                  color="#0072ff"
                />
              </View>
              <Text style={styles.quickActionTitle}>Leaderboard</Text>
              <Text style={styles.quickActionSubtitle}>See rankings</Text>
            </Pressable>
          </View>
        </View>

        {/* Achievements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Achievements</Text>
          {RECENT_ACHIEVEMENTS.map((a) => (
            <View
              key={a.id}
              style={[
                styles.card,
                {
                  backgroundColor: "#10161e",
                  borderColor: "#123728",
                  borderWidth: 1,
                },
              ]}
            >
              <View style={styles.row}>
                <Text style={{ fontSize: 22, marginRight: 10 }}>{a.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.challengeTitle}>{a.title}</Text>
                  <Text style={styles.muted}>{a.description}</Text>
                </View>
                <Text style={styles.timeText}>{a.earned}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <Pressable
          style={styles.navButton}
          onPress={() => setSelectedTab("home")}
        >
          <View
            style={
              selectedTab === "home"
                ? styles.activeNavIcon
                : styles.navIconContainer
            }
          >
            <Feather
              name="home"
              size={18}
              color={selectedTab === "home" ? "#FFFFFF" : "#9CA3AF"}
            />
            <Text
              style={[
                styles.navLabel,
                selectedTab === "home" && { color: "#FFFFFF" },
              ]}
            >
              Home
            </Text>
          </View>
        </Pressable>

        <Pressable
          style={styles.navButton}
          onPress={() => setSelectedTab("quiz")}
        >
          <View
            style={
              selectedTab === "quiz"
                ? styles.activeNavIcon
                : styles.navIconContainer
            }
          >
            <Feather
              name="help-circle"
              size={18}
              color={selectedTab === "quiz" ? "#FFFFFF" : "#9CA3AF"}
            />
            <Text
              style={[
                styles.navLabel,
                selectedTab === "quiz" && { color: "#FFFFFF" },
              ]}
            >
              Quiz
            </Text>
          </View>
        </Pressable>

        <Pressable
          style={styles.navButton}
          onPress={() => setSelectedTab("duel")}
        >
          <View
            style={
              selectedTab === "duel"
                ? styles.activeNavIcon
                : styles.navIconContainer
            }
          >
            <Feather
              name="zap"
              size={18}
              color={selectedTab === "duel" ? "#FFFFFF" : "#9CA3AF"}
            />
            <Text
              style={[
                styles.navLabel,
                selectedTab === "duel" && { color: "#FFFFFF" },
              ]}
            >
              Duel
            </Text>
          </View>
        </Pressable>

        <Pressable
          style={styles.navButton}
          onPress={() => {
            setSelectedTab("leaderboard");
            router.replace("/(tabs)/leaderboard");
          }}
        >
          <View
            style={
              selectedTab === "leaderboard"
                ? styles.activeNavIcon
                : styles.navIconContainer
            }
          >
            <Feather
              name="award"
              size={18}
              color={selectedTab === "leaderboard" ? "#FFFFFF" : "#9CA3AF"}
            />
            <Text
              style={[
                styles.navLabel,
                selectedTab === "leaderboard" && { color: "#FFFFFF" },
              ]}
            >
              Ranks
            </Text>
          </View>
        </Pressable>

        <Pressable
          style={styles.navButton}
          onPress={() => setSelectedTab("profile")}
        >
          <View
            style={
              selectedTab === "profile"
                ? styles.activeNavIcon
                : styles.navIconContainer
            }
          >
            <Feather
              name="user"
              size={18}
              color={selectedTab === "profile" ? "#FFFFFF" : "#9CA3AF"}
            />
            <Text
              style={[
                styles.navLabel,
                selectedTab === "profile" && { color: "#FFFFFF" },
              ]}
            >
              Profile
            </Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}
