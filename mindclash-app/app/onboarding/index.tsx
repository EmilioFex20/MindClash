import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AVATAR_OPTIONS } from "@/constants/user";
import { useAuth } from "@/providers/AuthProvider"; // or "@/providers/AuthProvider" if that's your path
import { db } from "@/lib/firebase";
import { doc, setDoc, serverTimestamp } from "@react-native-firebase/firestore";

type Step = { id: string; title: string; progress: number };

const ONBOARDING_STEPS: Step[] = [
  { id: "welcome", title: "Welcome to MindClash!", progress: 25 },
  { id: "profile", title: "Create Your Profile", progress: 50 },
  { id: "goals", title: "Set Your Goals", progress: 75 },
  { id: "ready", title: "Ready to Start!", progress: 100 },
];

const LEARNING_GOALS = [
  {
    id: "beginner",
    title: "Just Starting",
    subtitle: "5–10 min/day",
    icon: "🌱",
  },
  {
    id: "casual",
    title: "Casual Learner",
    subtitle: "10–15 min/day",
    icon: "📚",
  },
  {
    id: "serious",
    title: "Serious Student",
    subtitle: "15–30 min/day",
    icon: "🎯",
  },
  { id: "intense", title: "Code Warrior", subtitle: "30+ min/day", icon: "⚡" },
];

export default function OnboardingFlow() {
  const { uid } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [userData, setUserData] = useState({
    username: "",
    selectedAvatar: "",
    learningGoal: "",
  });

  const step = ONBOARDING_STEPS[currentStep];

  const canProceed = useMemo(() => {
    switch (currentStep) {
      case 0:
        return true;
      case 1:
        return (
          userData.username.trim().length >= 3 && !!userData.selectedAvatar
        );
      case 2:
        return !!userData.learningGoal;
      case 3:
        return true;
      default:
        return false;
    }
  }, [currentStep, userData]);

  const handleNext = async () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep((i) => i + 1);
      return;
    }

    // Final step: persist to Firestore
    try {
      if (!uid) {
        // Safety check: user must be logged in to write to /users/{uid}
        // You can also redirect to login here if needed
        throw new Error("Missing user id");
      }

      await setDoc(
        doc(db, "users", uid),
        {
          username: userData.username,
          selectedAvatar: userData.selectedAvatar,
          learningGoal: userData.learningGoal,
          // timestamps (createdAt set on first write, stays untouched on merge)
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true } // merge so re-running onboarding won't blow away other fields
      );

      // (Optional) also cache locally for instant reads
      // await AsyncStorage.multiSet([
      //   ["username", userData.username],
      //   ["selectedAvatar", userData.selectedAvatar],
      //   ["learningGoal", userData.learningGoal],
      // ]);

      router.replace("/(tabs)/dashboard");
    } catch (error) {
      console.error("Error saving onboarding:", error);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep((i) => i - 1);
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          disabled={currentStep === 0}
          style={({ pressed }) => [
            styles.iconButton,
            currentStep === 0 && { opacity: 0.4 },
            pressed && { opacity: 0.8 },
          ]}
        >
          <Ionicons name="chevron-back" color={Colors.titleText} size={20} />
        </Pressable>

        <Text style={styles.stepText}>
          {currentStep + 1} of {ONBOARDING_STEPS.length}
        </Text>
      </View>

      <View style={styles.progressWrap}>
        <ProgressBar value={step.progress} />
        <Text style={styles.stepTitle}>{step.title}</Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          {currentStep === 0 && (
            <View style={{ alignItems: "center", gap: 16 }}>
              <LinearGradient
                colors={["#6366F1", "#EC4899"]}
                style={styles.heroBadge}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name="sparkles" size={44} color="white" />
              </LinearGradient>
              <Text style={styles.h2}>Welcome to MindClash!</Text>
              <Text style={styles.muted}>
                Let's set up your learning adventure. This will only take a
                minute!
              </Text>
            </View>
          )}

          {currentStep === 1 && (
            <View style={{ gap: 20 }}>
              <View style={{ alignItems: "center", gap: 8 }}>
                <LinearGradient
                  colors={["#d936e2", "#9f5df6", "#496fff"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.badge}>
                  <Ionicons name="person" size={28} color="white" />
                </LinearGradient>
                <Text style={styles.h3}>Create Your Profile</Text>
                <Text style={styles.mutedSmall}>
                  Choose a username and avatar
                </Text>
              </View>

              <View style={{ gap: 8 }}>
                <Text style={styles.label}>Username</Text>
                <TextInput
                  placeholder="Enter your username"
                  placeholderTextColor="#6a6c88"
                  value={userData.username}
                  onChangeText={(t) =>
                    setUserData((s) => ({ ...s, username: t }))
                  }
                  style={styles.input}
                  autoCapitalize="none"
                />
              </View>

              <View style={{ gap: 20 }}>
                <Text style={styles.label}>Choose Your Avatar</Text>
                <View style={styles.grid}>
                  {AVATAR_OPTIONS.map((a) => {
                    const selected = userData.selectedAvatar === a.id;
                    return (
                      <Pressable
                        key={a.id}
                        onPress={() =>
                          setUserData((s) => ({ ...s, selectedAvatar: a.id }))
                        }
                        style={({ pressed }) => [
                          styles.avatarCard,
                          selected && styles.avatarCardSelected,
                          pressed && { transform: [{ scale: 0.98 }] },
                        ]}
                      >
                        <Image
                          source={a.emojiSource}
                          style={{ width: 42, height: 42, marginBottom: 8 }}
                          resizeMode="contain"
                        />
                        <Text style={styles.avatarName}>{a.name}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>
          )}

          {currentStep === 2 && (
            <View style={{ gap: 16 }}>
              <View style={{ alignItems: "center", gap: 8 }}>
                <View style={[styles.badge, { backgroundColor: "#F5E9FF" }]}>
                  <MaterialCommunityIcons
                    name="bullseye"
                    size={28}
                    color="#8B5CF6"
                  />
                </View>
                <Text style={styles.h3}>Set Your Goals</Text>
                <Text style={styles.mutedSmall}>
                  How much time can you dedicate daily?
                </Text>
              </View>

              <View style={{ gap: 10 }}>
                {LEARNING_GOALS.map((g) => {
                  const selected = userData.learningGoal === g.id;
                  return (
                    <Pressable
                      key={g.id}
                      onPress={() =>
                        setUserData((s) => ({ ...s, learningGoal: g.id }))
                      }
                      style={({ pressed }) => [
                        styles.goalCard,
                        selected && styles.goalCardSelected,
                        pressed && { transform: [{ scale: 0.995 }] },
                      ]}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <Text style={{ fontSize: 22 }}>{g.icon}</Text>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.goalTitle}>{g.title}</Text>
                          <Text style={styles.mutedSmall}>{g.subtitle}</Text>
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {currentStep === 3 && (
            <View style={{ alignItems: "center", gap: 16 }}>
              <LinearGradient
                colors={["#22C55E", "#06B6D4"]}
                style={styles.heroBadge}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Image
                  source={AVATAR_OPTIONS.find((a) => a.id === userData.selectedAvatar)
                    ?.emojiSource ?? require("@/assets/emojis/celebration.png")}
                  style={{ width: 72, height: 72 }}
                  resizeMode="contain"
                />
              </LinearGradient>

              <Text style={styles.h2}>
                You're All Set
                {userData.username ? `, ${userData.username}` : ""}!
              </Text>
              <Text style={styles.muted}>
                Ready to start your coding adventure? Let's begin with your
                first lesson!
              </Text>

              <View style={styles.summary}>
                <Text style={styles.summaryTitle}>Your Profile:</Text>
                <Text style={styles.mutedSmall}>
                  {
                    AVATAR_OPTIONS.find((a) => a.id === userData.selectedAvatar)
                      ?.name
                  }{" "}
                  •{" "}
                  {
                    LEARNING_GOALS.find((g) => g.id === userData.learningGoal)
                      ?.title
                  }
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          onPress={handleNext}
          disabled={!canProceed}
          style={({ pressed }) => [
            styles.cta,
            !canProceed && { opacity: 0.5 },
            pressed && { transform: [{ scale: 0.997 }] },
          ]}
        >
          <LinearGradient
            colors={["#6366F1", "#EC4899"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.ctaGradient}
          >
            <Text style={styles.ctaText}>
              {currentStep === ONBOARDING_STEPS.length - 1
                ? "Start Learning!"
                : "Continue"}
            </Text>
            <Ionicons name="chevron-forward" size={18} color="#fff" />
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

function ProgressBar({ value }: { value: number }) {
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${value}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconButton: {
    height: 36,
    width: 36,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.04)",
    alignItems: "center",
    justifyContent: "center",
  },
  stepText: { fontSize: 13, color: Colors.text, fontWeight: "600" },
  progressWrap: { paddingHorizontal: 16, paddingTop: 8, gap: 8 },
  stepTitle: { fontSize: 18, fontWeight: "700", color: Colors.titleText },

  card: {
    backgroundColor: "#00001C",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },

  heroBadge: {
    width: 96,
    height: 96,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  h2: {
    fontSize: 26,
    fontWeight: "700",
    color: Colors.titleText,
    textAlign: "center",
  },
  h3: { fontSize: 22, fontWeight: "700", color: Colors.titleText },
  muted: { fontSize: 20, color: Colors.text, textAlign: "center" },
  mutedSmall: { fontSize: 12, color: Colors.text },
  label: { fontSize: 15, fontWeight: "600", color: Colors.titleText },

  input: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: Colors.foreground,
    borderWidth: 1,
    borderColor: Colors.text,
    color: Colors.text,
  },

  badge: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: Colors.foreground,
    alignItems: "center",
    justifyContent: "center",
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    justifyContent: "center",
  },
  avatarCard: {
    width: "32%",
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: Colors.foreground,
    paddingVertical: 10,
    alignItems: "center",
  },
  avatarCardSelected: {
    borderColor: "#6366F1",
    backgroundColor: "rgba(99,102,241,0.08)",
  },
  avatarName: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
    textAlign: "center",
  },

  goalCard: {
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: Colors.foreground,
    padding: 12,
  },
  goalCardSelected: {
    borderColor: "#6366F1",
    backgroundColor: "rgba(99,102,241,0.08)",
  },
  goalTitle: { fontSize: 15, fontWeight: "700", color: Colors.titleText },

  summary: {
    width: "100%",
    backgroundColor: "#F3F4F6",
    borderRadius: 14,
    padding: 12,
    gap: 6,
  },
  summaryTitle: { fontSize: 13, fontWeight: "700", color: "#111827" },

  footer: { padding: 16 },
  cta: { width: "100%", borderRadius: 16, overflow: "hidden" },
  ctaGradient: {
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  ctaText: { color: "white", fontSize: 16, fontWeight: "700" },

  progressTrack: {
    height: 8,
    borderRadius: 8,
    backgroundColor: "#E5E7EB",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 8,
    backgroundColor: "#6366F1",
  },
});
