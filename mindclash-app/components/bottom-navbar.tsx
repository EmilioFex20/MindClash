import React, { useMemo } from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
export const NAVBAR_HEIGHT = 72;

type TabKey = "home" | "quiz" | "duel" | "leaderboard" | "profile";

type Props = {
  /** Map each tab to a route in your app/ directory */
  routeMap?: Record<TabKey, string>;
  /** Visual tweaks */
  activeColor?: string;
  inactiveColor?: string;
  backgroundColor?: string;
  safeBottomPadding?: boolean;
};

const DEFAULT_ROUTE_MAP: Record<TabKey, string> = {
  home: "/dashboard",
  quiz: "/daily-quiz",
  duel: "/duel",
  leaderboard: "/leaderboard",
  profile: "/profile",
};

export function BottomNavbar({
  routeMap = DEFAULT_ROUTE_MAP,
  activeColor = "#FFFFFF",
  inactiveColor = "#9CA3AF",
  backgroundColor = "#0B0B10",
  safeBottomPadding = true,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();

  // figure out which tab is active from the current path
  const activeKey: TabKey | null = useMemo(() => {
    // simple startsWith checks; tweak if your routes are nested
    if (pathname.startsWith(routeMap.quiz)) return "quiz";
    if (pathname.startsWith(routeMap.duel)) return "duel";
    if (pathname.startsWith(routeMap.leaderboard)) return "leaderboard";
    if (pathname.startsWith(routeMap.profile)) return "profile";
    return "home";
  }, [pathname, routeMap]);

  const items: Array<{
    key: TabKey;
    label: string;
    icon: React.ComponentProps<typeof Feather>["name"];
  }> = [
    { key: "home", label: "Home", icon: "home" },
    { key: "quiz", label: "Quiz", icon: "help-circle" },
    { key: "duel", label: "Duel", icon: "zap" },
    { key: "leaderboard", label: "Ranks", icon: "award" },
    { key: "profile", label: "Profile", icon: "user" },
  ];

  return (
    <View
      style={[
        styles.bottomNav,
        {
          backgroundColor,
          paddingBottom: safeBottomPadding
            ? 12 + (Platform.OS === "ios" ? 8 : 0)
            : 12,
        },
      ]}
    >
      {items.map((it) => {
        const isActive = activeKey === it.key;
        return (
          <Pressable
            key={it.key}
            style={styles.navButton}
            onPress={() => router.replace(routeMap[it.key] as any)} // replace avoids stacking many routes
            hitSlop={8}
          >
            <View
              style={isActive ? styles.activeNavIcon : styles.navIconContainer}
            >
              <Feather
                name={it.icon}
                size={18}
                color={isActive ? activeColor : inactiveColor}
              />
              <Text
                style={[styles.navLabel, isActive && { color: activeColor }]}
              >
                {it.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    position: "relative",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.08)",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowOffset: { width: 0, height: -4 },
        shadowRadius: 8,
      },
      android: { elevation: 12 },
    }),
  },
  navButton: { flex: 1, alignItems: "center" },
  navIconContainer: {
    width: 62,
    height: 40,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  activeNavIcon: {
    width: 62,
    height: 40,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  navLabel: { fontSize: 11, color: "#9CA3AF", fontWeight: "600" },
});
