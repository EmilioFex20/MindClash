import { Image } from 'expo-image';
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";

import { HelloWave } from '@/components/hello-wave';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Link } from 'expo-router';

export default function HomeScreen() {
  const [isAnimating, setIsAnimating] = useState(false);
  const navigation = useNavigation();

  const handleGetStarted = () => {
    setIsAnimating(true);
    // Simulamos redirección, usando React Navigation
    setTimeout(() => {
      //navigation.navigate("Onboarding"); // Debe existir esta screen en tu stack
    }, 500);
  };

    const features = [
    {
      id: 1,
      title: "Daily Streaks",
      desc: "Keep learning every day",
      color: "#6366f1",
      icon: <Ionicons name="flash-outline" size={28} color="#6366f1" />,
    },
    {
      id: 2,
      title: "1v1 Duels",
      desc: "Challenge friends",
      color: "#ec4899",
      icon: <Ionicons name="people-outline" size={28} color="#ec4899" />,
    },
    {
      id: 3,
      title: "Smart Quizzes",
      desc: "Adaptive learning",
      color: "#10b981",
      icon: <MaterialCommunityIcons name="target" size={28} color="#10b981" />,
    },
    {
      id: 4,
      title: "Leaderboards",
      desc: "Compete globally",
      color: "#f59e0b",
      icon: <FontAwesome5 name="trophy" size={24} color="#f59e0b" />,
    },
  ];

  const subjects = ["Programming", "Algorithms", "Networking", "AI/ML", "Databases"];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <LinearGradient
        colors={["#eef2ff", "#fce7f3", "#ecfccb"]}
        style={styles.gradient}
      >
        {/* Logo y título */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <FontAwesome5 name="trophy" size={40} color="white" />
          </View>
          <Text style={styles.title}>CodeQuest</Text>
          <Text style={styles.subtitle}>
            Master Computer Science through fun, gamified learning
          </Text>
        </View>

        {/* Tarjetas */}
        <View style={styles.cardsContainer}>
          <FlatList
            data={features}
            numColumns={2}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={[styles.card, { borderColor: item.color + "33" }]}>
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: item.color + "22" },
                  ]}
                >
                  {item.icon}
                </View>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDesc}>{item.desc}</Text>
              </View>
            )}
            columnWrapperStyle={{ justifyContent: "space-between" }}
          />
        </View>

        {/* Botón principal */}
        <TouchableOpacity
          onPress={handleGetStarted}
          activeOpacity={0.8}
          style={[styles.startButton, isAnimating && { opacity: 0.8 }]}
        >
          <LinearGradient
            colors={["#6366f1", "#ec4899"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.startButtonGradient}
          >
            <Text style={styles.startButtonText}>Start Your Journey</Text>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Join thousands of students mastering CS concepts
        </Text>

        {/* Chips de materias */}
        <View style={styles.subjectsContainer}>
          {subjects.map((subject) => (
            <View key={subject} style={styles.subjectChip}>
              <Text style={styles.subjectText}>{subject}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  gradient: {
    flex: 1,
    padding: 20,
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    marginVertical: 20,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: "#6366f1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    elevation: 4,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#111827",
  },
  subtitle: {
    textAlign: "center",
    fontSize: 16,
    color: "#6b7280",
    marginTop: 6,
    lineHeight: 22,
  },
  cardsContainer: {
    width: "100%",
    marginVertical: 20,
  },
  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    alignItems: "center",
    borderWidth: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  cardTitle: {
    fontWeight: "600",
    fontSize: 14,
    color: "#111827",
  },
  cardDesc: {
    fontSize: 12,
    color: "#6b7280",
    textAlign: "center",
    marginTop: 4,
  },
  startButton: {
    width: "100%",
    borderRadius: 20,
    overflow: "hidden",
    marginTop: 10,
  },
  startButtonGradient: {
    paddingVertical: 16,
    alignItems: "center",
    borderRadius: 20,
  },
  startButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  footerText: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 10,
    textAlign: "center",
  },
  subjectsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 16,
  },
  subjectChip: {
    backgroundColor: "#f3f4f6",
    borderRadius: 50,
    paddingHorizontal: 10,
    paddingVertical: 6,
    margin: 4,
  },
  subjectText: {
    fontSize: 12,
    color: "#6b7280",
    fontWeight: "500",
  },
});
