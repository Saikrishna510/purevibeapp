import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  Dimensions,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { api, Product } from "../../src/api";
import { addToCart, getCart, getProfile } from "../../src/storage";
import { colors, font, images, radius, spacing } from "../../src/theme";
import GlassCard from "../../src/components/GlassCard";

const { width } = Dimensions.get("window");
const CARD_W = (width - spacing.xl * 2 - spacing.md) / 2;

export default function Home() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [greeting, setGreeting] = useState("Welcome");

  const load = useCallback(async () => {
    try {
      const list = await api.listProducts();
      setProducts(list);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const refreshCart = useCallback(async () => {
    const c = await getCart();
    setCartCount(c.reduce((sum, i) => sum + i.quantity, 0));
    const p = await getProfile();
    setGreeting(p?.name ? `Hi, ${p.name.split(" ")[0]}` : "Welcome");
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      refreshCart();
    }, [refreshCart]),
  );

  const onAdd = async (p: Product) => {
    await addToCart({
      product_id: p.id,
      name: p.name,
      size: p.size,
      price: p.price,
      image: p.image,
      quantity: 1,
    });
    await refreshCart();
  };

  return (
    <View style={styles.root} testID="home-screen">
      <SafeAreaView edges={["top"]} style={styles.headerWrap}>
        <View style={styles.header}>
          <View>
            <Text style={styles.helloSmall}>PUREVIBE</Text>
            <Text style={styles.helloBig} testID="home-greeting">{greeting}</Text>
          </View>
          <Pressable
            testID="home-cart-button"
            style={styles.cartBtn}
            onPress={() => router.push("/(tabs)/cart")}
          >
            <Ionicons name="bag-handle" size={22} color={colors.brand} />
            {cartCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>
            )}
          </Pressable>
        </View>
      </SafeAreaView>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
              refreshCart();
            }}
            tintColor={colors.brand}
          />
        }
      >
        <Animated.View entering={FadeInDown.duration(500)}>
          <View style={styles.bannerWrap}>
            <Image source={{ uri: images.home_banner }} style={styles.bannerImg} contentFit="cover" />
            <LinearGradient
              colors={["rgba(5,11,20,0.2)", "rgba(5,11,20,0.9)"]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.bannerContent}>
              <Text style={styles.bannerTag}>PREMIUM HYDRATION</Text>
              <Text style={styles.bannerTitle}>Pure water,{"\n"}delivered to your door.</Text>
              <Pressable
                testID="home-shop-now"
                style={styles.bannerCta}
                onPress={() => router.push("/(tabs)/cart")}
              >
                <Text style={styles.bannerCtaText}>Shop now</Text>
                <Ionicons name="arrow-forward" size={16} color={colors.onBrandPrimary} />
              </Pressable>
            </View>
          </View>
        </Animated.View>

        <Text style={styles.sectionTitle}>Our Range</Text>
        <Text style={styles.sectionSub}>Choose your perfect size</Text>

        <View style={styles.grid}>
          {loading && (
            <Text style={styles.loading}>Loading products…</Text>
          )}
          {products.map((p, idx) => (
            <Animated.View
              key={p.id}
              entering={FadeInDown.delay(80 * idx).duration(450)}
              style={{ width: CARD_W, marginBottom: spacing.lg }}
            >
              <Pressable
                testID={`product-card-${p.id}`}
                onPress={() => router.push(`/product/${p.id}`)}
              >
                <GlassCard style={styles.productCard}>
                  <View style={styles.productImgWrap}>
                    <Image source={{ uri: p.image }} style={styles.productImg} contentFit="cover" />
                    <LinearGradient
                      colors={["rgba(5,11,20,0)", "rgba(5,11,20,0.55)"]}
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.sizeBadge}>
                      <Text style={styles.sizeBadgeText}>{p.size}</Text>
                    </View>
                  </View>
                  <View style={styles.productBody}>
                    <Text style={styles.productName} numberOfLines={1}>{p.name}</Text>
                    <Text style={styles.productTag} numberOfLines={1}>{p.tagline}</Text>
                    <View style={styles.productFooter}>
                      <Text style={styles.price}>₹{p.price.toFixed(0)}</Text>
                      <Pressable
                        testID={`add-to-cart-${p.id}`}
                        onPress={() => onAdd(p)}
                        style={styles.addBtn}
                      >
                        <Ionicons name="add" size={18} color={colors.onBrandPrimary} />
                      </Pressable>
                    </View>
                  </View>
                </GlassCard>
              </Pressable>
            </Animated.View>
          ))}
        </View>

        <GlassCard style={styles.infoCard}>
          <Ionicons name="shield-checkmark" size={28} color={colors.brand} />
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <Text style={styles.infoTitle}>Lab-tested purity</Text>
            <Text style={styles.infoSub}>Triple-filtered • Mineral-balanced • Free delivery over ₹100</Text>
          </View>
        </GlassCard>
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  headerWrap: { backgroundColor: colors.surface },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  helloSmall: { color: colors.brand, fontSize: 11, letterSpacing: 3, fontWeight: "700" },
  helloBig: { color: colors.onSurface, fontSize: font.xxl, fontWeight: "800", marginTop: 4 },
  cartBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.brandTertiary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.5,
    borderColor: colors.glassBorder,
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.brand,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: colors.onBrandPrimary, fontSize: 10, fontWeight: "800" },
  scroll: { paddingBottom: spacing.xxxl },
  bannerWrap: {
    height: 200,
    marginHorizontal: spacing.xl,
    borderRadius: radius.lg,
    overflow: "hidden",
    marginBottom: spacing.xl,
  },
  bannerImg: { ...StyleSheet.absoluteFillObject },
  bannerContent: { flex: 1, padding: spacing.lg, justifyContent: "flex-end" },
  bannerTag: { color: colors.brand, fontSize: 10, letterSpacing: 3, fontWeight: "800" },
  bannerTitle: { color: colors.onSurface, fontSize: 22, fontWeight: "800", marginTop: 6 },
  bannerCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: radius.pill,
    alignSelf: "flex-start",
    marginTop: spacing.md,
  },
  bannerCtaText: { color: colors.onBrandPrimary, fontWeight: "800", fontSize: 13 },
  sectionTitle: {
    color: colors.onSurface,
    fontSize: font.xl,
    fontWeight: "800",
    paddingHorizontal: spacing.xl,
  },
  sectionSub: {
    color: colors.onSurfaceTertiary,
    fontSize: font.base,
    paddingHorizontal: spacing.xl,
    marginTop: 2,
    marginBottom: spacing.lg,
  },
  loading: { color: colors.onSurfaceTertiary, padding: spacing.xl },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  productCard: { borderRadius: radius.lg },
  productImgWrap: {
    height: 140,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: colors.surfaceTertiary,
  },
  productImg: { width: "100%", height: "100%" },
  sizeBadge: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: "rgba(0,212,255,0.9)",
    borderRadius: radius.pill,
  },
  sizeBadgeText: { color: colors.onBrandPrimary, fontSize: 11, fontWeight: "800" },
  productBody: { padding: spacing.md },
  productName: { color: colors.onSurface, fontSize: font.lg, fontWeight: "700" },
  productTag: { color: colors.onSurfaceTertiary, fontSize: 11, marginTop: 2 },
  productFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.md,
  },
  price: { color: colors.brand, fontSize: font.lg, fontWeight: "800" },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.brand,
    alignItems: "center",
    justifyContent: "center",
  },
  infoCard: {
    marginHorizontal: spacing.xl,
    padding: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
  },
  infoTitle: { color: colors.onSurface, fontWeight: "700", fontSize: font.lg },
  infoSub: { color: colors.onSurfaceTertiary, fontSize: 12, marginTop: 2 },
});
