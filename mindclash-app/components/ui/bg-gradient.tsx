import React, { PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

const colors = ["#301929", "#291a40", "#291b40", "#1d2c27"] as const; 
const locations = [0, 0.4, 0.60, 1] as const;

export function BgGradient({ children }: PropsWithChildren) {
  return (
    <View style={styles.root}>
      <LinearGradient
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        colors={colors}
        locations={locations}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe}>{children}</SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#291a40",
    position: "relative",
  },
  safe: {
    flex: 1,
  },
});
