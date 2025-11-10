import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { router, usePathname } from "expo-router";

interface NavbarProps {
  selectedTab: string;
  onSelectTab: (tab: string) => void;
}

export function Navbar({ selectedTab, onSelectTab }: NavbarProps) {
  const pathname = usePathname();

  const handleTabPress = (tab: string) => {
    // Navigate to the corresponding route
    switch (tab) {
      case "home":
        router.replace("/(tabs)/dashboard");
        break;
      case "quiz":
        router.replace("/(tabs)/daily-quiz");
        break;
      case "duel":
        router.replace("/(tabs)/duel");
        break;
      case "leaderboard":
        router.replace("/(tabs)/leaderboard");
        break;
      case "profile":
        router.replace("/(tabs)/profile");
        break;
    }
  };

  return (
    <View style={styles.bottomNav}>
      <Pressable
        style={styles.navButton}
        onPress={() => handleTabPress("home")}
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
        onPress={() => handleTabPress("quiz")}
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
        onPress={() => handleTabPress("duel")}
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
        onPress={() => handleTabPress("leaderboard")}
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
        onPress={() => handleTabPress("profile")}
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
  );
}

const styles = StyleSheet.create({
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