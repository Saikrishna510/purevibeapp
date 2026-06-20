import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { colors, font, radius, spacing } from "../src/theme";
import GlassCard from "../src/components/GlassCard";

export default function OrderSuccess() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  return (
    <SafeAreaView style={styles.root} testID="order-success-screen">
      <Animated.View entering={FadeInDown.duration(600)} style={styles.content}>
        <View style={styles.iconCircle}>
          <Ionicons name="checkmark" size={56} color={colors.onBrandPrimary} />
        </View>
        <Text style={styles.title}>Order Confirmed!</Text>
        <Text style={styles.sub}>Your hydration is on the way</Text>

        <GlassCard style={styles.card}>
          <Text style={styles.cardLabel}>Order ID</Text>
          <Text style={styles.cardId} testID="order-success-id">
            #{(id || "").slice(0, 8).toUpperCase()}
          </Text>
        </GlassCard>

        <Pressable
          testID="order-success-orders-btn"
          style={styles.primaryBtn}
          onPress={() => router.replace("/(tabs)/orders")}
        >
          <Text style={styles.primaryText}>View My Orders</Text>
        </Pressable>
        <Pressable
          testID="order-success-home-btn"
          style={styles.secondaryBtn}
          onPress={() => router.replace("/(tabs)")}
        >
          <Text style={styles.secondaryText}>Back to Home</Text>
        </Pressable>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  content: { flex: 1, padding: spacing.xl, alignItems: "center", justifyContent: "center" },
  iconCircle: {
    width: 100, height: 100, borderRadius: 50, backgroundColor: colors.brand,
    alignItems: "center", justifyContent: "center", marginBottom: spacing.xl,
  },
  title: { color: colors.onSurface, fontSize: 28, fontWeight: "800" },
  sub: { color: colors.onSurfaceTertiary, fontSize: font.lg, marginTop: spacing.sm },
  card: { padding: spacing.lg, marginTop: spacing.xl, alignItems: "center", width: "100%" },
  cardLabel: { color: colors.onSurfaceTertiary, fontSize: 11, letterSpacing: 2 },
  cardId: { color: colors.brand, fontSize: font.xxl, fontWeight: "800", marginTop: spacing.sm },
  primaryBtn: {
    backgroundColor: colors.brand, paddingVertical: 14, paddingHorizontal: spacing.xl,
    borderRadius: radius.pill, marginTop: spacing.xl, width: "100%", alignItems: "center",
  },
  primaryText: { color: colors.onBrandPrimary, fontWeight: "800", fontSize: font.lg },
  secondaryBtn: { paddingVertical: 14, marginTop: spacing.sm },
  secondaryText: { color: colors.onSurfaceTertiary, fontWeight: "600" },
});
