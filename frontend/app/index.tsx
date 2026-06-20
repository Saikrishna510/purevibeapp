import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from "react-native-reanimated";
import { colors, font, images, spacing } from "../src/theme";

export default function Splash() {
  const router = useRouter();
  const opacity = useSharedValue(0);
  const translate = useSharedValue(20);
  const scale = useSharedValue(1);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 1100, easing: Easing.out(Easing.ease) });
    translate.value = withTiming(0, { duration: 1100, easing: Easing.out(Easing.cubic) });
    scale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );
    const t = setTimeout(() => router.replace("/(tabs)"), 2200);
    return () => clearTimeout(t);
  }, [router, opacity, translate, scale]);

  const wordStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translate.value }],
  }));
  const bgStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.root} testID="splash-screen">
      <Animated.View style={[StyleSheet.absoluteFill, bgStyle]}>
        <Image source={{ uri: images.splash_bg }} style={StyleSheet.absoluteFill} contentFit="cover" />
      </Animated.View>
      <LinearGradient
        colors={["rgba(5,11,20,0.4)", "rgba(5,11,20,0.85)", "#050B14"]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.center}>
        <Animated.View style={wordStyle}>
          <Text style={styles.brand} testID="splash-brand">PUREVIBE</Text>
          <Text style={styles.tag}>P R E M I U M   W A T E R</Text>
        </Animated.View>
      </View>
      <View style={styles.footer}>
        <View style={styles.dot} />
        <View style={[styles.dot, { backgroundColor: colors.brand }]} />
        <View style={styles.dot} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  brand: {
    color: colors.onSurface,
    fontSize: 44,
    fontWeight: "800",
    letterSpacing: 6,
    textAlign: "center",
  },
  tag: {
    color: colors.brand,
    fontSize: font.sm,
    letterSpacing: 4,
    marginTop: spacing.md,
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.borderStrong },
});
