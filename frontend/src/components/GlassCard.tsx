import React from "react";
import { View, StyleSheet, ViewStyle, StyleProp, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { colors, radius } from "../theme";

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  tint?: "light" | "dark" | "default";
  borderRadius?: number;
};

export default function GlassCard({
  children,
  style,
  intensity = 40,
  tint = "dark",
  borderRadius = radius.lg,
}: Props) {
  return (
    <View style={[styles.wrap, { borderRadius }, style]}>
      <BlurView
        intensity={intensity}
        tint={tint}
        style={[StyleSheet.absoluteFill, { borderRadius }]}
      />
      <View style={[styles.tint, { borderRadius }]} />
      <View style={[styles.border, { borderRadius }]} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: "hidden",
    backgroundColor: Platform.OS === "android" ? "rgba(11,22,44,0.55)" : "transparent",
  },
  tint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.glassBg,
  },
  border: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 0.5,
    borderColor: colors.glassBorder,
  },
  content: { padding: 0 },
});
