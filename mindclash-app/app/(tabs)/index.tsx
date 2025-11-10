import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  StatusBar,
  Image,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  Ionicons,
  MaterialCommunityIcons,
  FontAwesome5,
} from "@expo/vector-icons";
import { Colors } from "@/constants/theme";

export default function HomeScreen() {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleGetStarted = () => {
    setIsAnimating(true);
    setTimeout(() => {
      router.push("/onboarding");
    }, 500);
  };

  const features = [
    {
      id: 1,
      title: "Daily Streaks",
      desc: "Keep learning every day",
      color: "#E83CAF",
      icon: <Ionicons name="flash-outline" size={28} color="#BD1D90" />,
    },
    {
      id: 2,
      title: "1v1 Duels",
      desc: "Challenge friends",
      color: "#4B6AE8",
      icon: <Ionicons name="people-outline" size={28} color="#5D7EFF" />,
    },
    {
      id: 3,
      title: "Smart Quizzes",
      desc: "Adaptive learning",
      color: "#10b981",
      icon: <MaterialCommunityIcons name="target" size={28} color="#3AEC61" />,
    },
    {
      id: 4,
      title: "Leaderboards",
      desc: "Compete globally",
      color: "#E6D840",
      icon: <FontAwesome5 name="trophy" size={24} color="#FFF151" />,
    },
  ];

  const subjects = [
    "Programming",
    "Algorithms",
    "Networking",
    "AI/ML",
    "Databases",
  ];

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View>
          {/* Logo y título */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Image
                source={require("@/assets/images/MClogo.png")} // Logo import
                style={styles.image}
              />
            </View>
            <Text style={styles.title}>MindClash</Text>
            <Text style={styles.subtitle}>
              Master Computer Science through fun, gamified learning
            </Text>
          </View>

          {/* Tarjetas */}
          <View style={styles.cardsContainer}>
            <FlatList
              scrollEnabled={false}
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
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 80, // Aumentado el padding inferior
  },
  image: {
    width: 200,
    height: 200,
    resizeMode: "contain",
  },
  container: {
    flex: 1,
    backgroundColor: "#0B0B10",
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
    width: 100,
    height: 100,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 40,
    marginBottom: 40,
    elevation: 4,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: Colors.titleText,
  },
  subtitle: {
    textAlign: "center",
    fontSize: 16,
    color: Colors.text,
    marginTop: 6,
    lineHeight: 22,
    marginHorizontal: 20,
  },
  cardsContainer: {
    width: "90%",
    marginVertical: 20,
    alignSelf: "center",
  },
  card: {
    flex: 1,
    backgroundColor: Colors.foreground,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    marginHorizontal: 8,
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
    color: Colors.titleText,
  },
  cardDesc: {
    fontSize: 12,
    color: Colors.text,
    textAlign: "center",
    marginTop: 35,
  },
  startButton: {
    width: "90%",
    borderRadius: 20,
    overflow: "hidden",
    marginTop: 10,
    alignSelf: "center",
  },
  startButtonGradient: {
    paddingVertical: 16,
    alignItems: "center",
    borderRadius: 20,
  },
  startButtonText: {
    color: Colors.textButton,
    fontSize: 18,
    fontWeight: "600",
  },
  footerText: {
    fontSize: 13,
    color: Colors.text,
    marginTop: 10,
    textAlign: "center",
  },
  subjectsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 16,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  subjectChip: {
    backgroundColor: Colors.foreground,
    borderRadius: 50,
    paddingHorizontal: 10,
    paddingVertical: 6,
    margin: 4,
  },
  subjectText: {
    fontSize: 12,
    color: Colors.text,
    fontWeight: "500",
  },
});
