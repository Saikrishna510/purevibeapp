import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api, Product } from "../../src/api";
import { addToCart } from "../../src/storage";
import { colors, font, radius, spacing } from "../../src/theme";
import GlassCard from "../../src/components/GlassCard";

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [p, setP] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (id) api.getProduct(id).then(setP).catch(() => setP(null));
  }, [id]);

  if (!p) {
    return (
      <View style={[styles.root, { alignItems: "center", justifyContent: "center" }]}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  const add = async () => {
    await addToCart({
      product_id: p.id,
      name: p.name,
      size: p.size,
      price: p.price,
      image: p.image,
      quantity: qty,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <View style={styles.root} testID="product-detail-screen">
      <View style={styles.imgWrap}>
        <Image source={{ uri: p.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
        <LinearGradient
          colors={["rgba(5,11,20,0.4)", "rgba(5,11,20,0)", "rgba(5,11,20,0.85)"]}
          style={StyleSheet.absoluteFill}
        />
        <SafeAreaView edges={["top"]} style={styles.topNav}>
          <Pressable testID="product-back-btn" style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={colors.onSurface} />
          </Pressable>
          <View style={styles.sizeChip}>
            <Text style={styles.sizeChipText}>{p.size}</Text>
          </View>
        </SafeAreaView>
      </View>

      <ScrollView style={styles.sheet} contentContainerStyle={{ paddingBottom: 140 }}>
        <View style={styles.handle} />
        <Text style={styles.tag}>{p.tagline.toUpperCase()}</Text>
        <Text style={styles.title} testID="product-title">{p.name}</Text>
        <Text style={styles.price}>₹{p.price.toFixed(0)}</Text>

        <Text style={styles.desc}>{p.description}</Text>

        <GlassCard style={styles.qtyCard}>
          <Text style={styles.qtyLabel}>Quantity</Text>
          <View style={styles.qtyControls}>
            <Pressable
              testID="product-qty-decrease"
              style={styles.qBtn}
              onPress={() => setQty(Math.max(1, qty - 1))}
            >
              <Ionicons name="remove" size={20} color={colors.brand} />
            </Pressable>
            <Text style={styles.qVal}>{qty}</Text>
            <Pressable
              testID="product-qty-increase"
              style={styles.qBtn}
              onPress={() => setQty(qty + 1)}
            >
              <Ionicons name="add" size={20} color={colors.brand} />
            </Pressable>
          </View>
        </GlassCard>

        <GlassCard style={styles.featureCard}>
          <Feature icon="leaf-outline" label="Natural minerals" />
          <Feature icon="flash-outline" label="Triple filtered" />
          <Feature icon="rocket-outline" label="Fast delivery" />
        </GlassCard>
      </ScrollView>

      <View style={styles.cta}>
        <View style={{ flex: 1 }}>
          <Text style={styles.ctaTotal}>Total</Text>
          <Text style={styles.ctaPrice}>₹{(p.price * qty).toFixed(0)}</Text>
        </View>
        <Pressable testID="product-add-cart-btn" style={styles.addBtn} onPress={add}>
          <Ionicons name="bag-add" size={18} color={colors.onBrandPrimary} />
          <Text style={styles.addBtnText}>{added ? "Added!" : "Add to Cart"}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Feature({ icon, label }: { icon: any; label: string }) {
  return (
    <View style={styles.feat}>
      <Ionicons name={icon} size={18} color={colors.brand} />
      <Text style={styles.featText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  imgWrap: { height: 360, backgroundColor: colors.surfaceTertiary },
  topNav: { flexDirection: "row", justifyContent: "space-between", padding: spacing.lg },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(11,22,44,0.6)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.5,
    borderColor: colors.glassBorder,
  },
  sizeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    justifyContent: "center",
  },
  sizeChipText: { color: colors.onBrandPrimary, fontWeight: "800" },
  sheet: {
    flex: 1,
    backgroundColor: colors.surface,
    marginTop: -32,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  handle: {
    width: 48,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    alignSelf: "center",
    marginBottom: spacing.lg,
  },
  tag: { color: colors.brand, fontSize: 11, letterSpacing: 3, fontWeight: "800" },
  title: { color: colors.onSurface, fontSize: 28, fontWeight: "800", marginTop: 6 },
  price: { color: colors.brand, fontSize: font.xxl, fontWeight: "800", marginTop: spacing.sm },
  desc: { color: colors.onSurfaceTertiary, fontSize: font.base, lineHeight: 22, marginTop: spacing.lg },
  qtyCard: { padding: spacing.lg, marginTop: spacing.xl, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  qtyLabel: { color: colors.onSurface, fontWeight: "700", fontSize: font.lg },
  qtyControls: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  qBtn: {
    width: 36, height: 36, borderRadius: 18,
    borderWidth: 1, borderColor: colors.brand, alignItems: "center", justifyContent: "center",
  },
  qVal: { color: colors.onSurface, fontSize: font.xl, fontWeight: "800", minWidth: 24, textAlign: "center" },
  featureCard: { padding: spacing.lg, marginTop: spacing.md, flexDirection: "row", justifyContent: "space-between" },
  feat: { alignItems: "center", gap: 6 },
  featText: { color: colors.onSurfaceTertiary, fontSize: 11 },
  cta: {
    position: "absolute", left: 0, right: 0, bottom: 0,
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: spacing.xl, paddingVertical: spacing.lg,
    backgroundColor: "rgba(5,11,20,0.95)",
    borderTopWidth: 0.5, borderTopColor: colors.glassBorder,
    gap: spacing.md,
  },
  ctaTotal: { color: colors.onSurfaceTertiary, fontSize: 11 },
  ctaPrice: { color: colors.onSurface, fontSize: font.xl, fontWeight: "800" },
  addBtn: {
    flexDirection: "row", gap: 8, backgroundColor: colors.brand,
    paddingHorizontal: spacing.xl, paddingVertical: 14, borderRadius: radius.pill,
    alignItems: "center",
  },
  addBtnText: { color: colors.onBrandPrimary, fontWeight: "800", fontSize: font.lg },
});
