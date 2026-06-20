import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { CartItem, getCart, updateQty } from "../../src/storage";
import { colors, font, radius, spacing } from "../../src/theme";
import GlassCard from "../../src/components/GlassCard";

export default function Cart() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setItems(await getCart());
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onUpdate = async (id: string, delta: number) => {
    const c = await updateQty(id, delta);
    setItems(c);
  };

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <View style={styles.root} testID="cart-screen">
      <SafeAreaView edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.title}>Your Cart</Text>
          <Text style={styles.sub}>{items.length} item{items.length !== 1 ? "s" : ""}</Text>
        </View>
      </SafeAreaView>

      {loading ? (
        <ActivityIndicator color={colors.brand} style={{ marginTop: 40 }} />
      ) : items.length === 0 ? (
        <View style={styles.empty} testID="cart-empty">
          <Ionicons name="water-outline" size={64} color={colors.brandSecondary} />
          <Text style={styles.emptyTitle}>Your cart is thirsty</Text>
          <Text style={styles.emptySub}>Add some PureVibe water to get started!</Text>
          <Pressable style={styles.shopBtn} onPress={() => router.push("/(tabs)")}>
            <Text style={styles.shopBtnText}>Shop now</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 200 }}>
            {items.map((it) => (
              <GlassCard key={it.product_id} style={styles.row}>
                <Image source={{ uri: it.image }} style={styles.thumb} contentFit="cover" />
                <View style={{ flex: 1, marginLeft: spacing.md }}>
                  <Text style={styles.name} numberOfLines={1}>{it.name}</Text>
                  <Text style={styles.size}>{it.size} • ₹{it.price.toFixed(0)}</Text>
                  <View style={styles.qtyRow}>
                    <Pressable
                      testID={`cart-decrease-${it.product_id}`}
                      style={styles.qtyBtn}
                      onPress={() => onUpdate(it.product_id, -1)}
                    >
                      <Ionicons name="remove" size={16} color={colors.brand} />
                    </Pressable>
                    <Text style={styles.qtyText}>{it.quantity}</Text>
                    <Pressable
                      testID={`cart-increase-${it.product_id}`}
                      style={styles.qtyBtn}
                      onPress={() => onUpdate(it.product_id, 1)}
                    >
                      <Ionicons name="add" size={16} color={colors.brand} />
                    </Pressable>
                  </View>
                </View>
                <Text style={styles.lineTotal}>₹{(it.price * it.quantity).toFixed(0)}</Text>
              </GlassCard>
            ))}
          </ScrollView>

          <View style={styles.footer}>
            <GlassCard style={styles.footerCard}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue} testID="cart-total">₹{total.toFixed(0)}</Text>
              </View>
              <Pressable
                testID="cart-checkout-btn"
                style={styles.checkoutBtn}
                onPress={() => router.push("/checkout")}
              >
                <Text style={styles.checkoutText}>Proceed to Checkout</Text>
                <Ionicons name="arrow-forward" size={18} color={colors.onBrandPrimary} />
              </Pressable>
            </GlassCard>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.lg },
  title: { color: colors.onSurface, fontSize: font.xxl, fontWeight: "800" },
  sub: { color: colors.onSurfaceTertiary, marginTop: 2 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl },
  emptyTitle: { color: colors.onSurface, fontSize: font.xl, fontWeight: "700", marginTop: spacing.md },
  emptySub: { color: colors.onSurfaceTertiary, textAlign: "center", marginTop: spacing.sm },
  shopBtn: {
    marginTop: spacing.xl,
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.xl,
    paddingVertical: 12,
    borderRadius: radius.pill,
  },
  shopBtnText: { color: colors.onBrandPrimary, fontWeight: "800" },
  row: { flexDirection: "row", padding: spacing.md, marginBottom: spacing.md, alignItems: "center" },
  thumb: { width: 64, height: 80, borderRadius: radius.md, backgroundColor: colors.surfaceTertiary },
  name: { color: colors.onSurface, fontWeight: "700", fontSize: font.lg },
  size: { color: colors.onSurfaceTertiary, fontSize: 12, marginTop: 2 },
  qtyRow: { flexDirection: "row", alignItems: "center", marginTop: spacing.sm, gap: 12 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.brand,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: { color: colors.onSurface, fontWeight: "700", minWidth: 20, textAlign: "center" },
  lineTotal: { color: colors.brand, fontWeight: "800", marginLeft: spacing.sm },
  footer: { position: "absolute", left: 0, right: 0, bottom: 80, paddingHorizontal: spacing.xl },
  footerCard: { padding: spacing.lg },
  totalRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: spacing.md },
  totalLabel: { color: colors.onSurfaceTertiary, fontSize: font.lg },
  totalValue: { color: colors.brand, fontSize: 22, fontWeight: "800" },
  checkoutBtn: {
    flexDirection: "row",
    backgroundColor: colors.brand,
    paddingVertical: 14,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  checkoutText: { color: colors.onBrandPrimary, fontWeight: "800", fontSize: font.lg },
});
