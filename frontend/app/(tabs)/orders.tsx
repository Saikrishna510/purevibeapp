import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";
import { api, Order } from "../../src/api";
import { getProfile } from "../../src/storage";
import { colors, font, radius, spacing } from "../../src/theme";
import GlassCard from "../../src/components/GlassCard";

function statusColor(s: string) {
  if (s === "Delivered") return colors.success;
  if (s === "Cancelled") return colors.error;
  if (s === "Out for Delivery") return colors.brand;
  if (s === "Processing") return colors.warning;
  return colors.info;
}

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);

  const load = useCallback(async () => {
    const p = await getProfile();
    if (!p?.mobile) {
      setHasProfile(false);
      setOrders([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    setHasProfile(true);
    try {
      const list = await api.listOrders(p.mobile);
      setOrders(list);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load();
    }, [load]),
  );

  return (
    <View style={styles.root} testID="orders-screen">
      <SafeAreaView edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.title}>Your Orders</Text>
          <Text style={styles.sub}>Track your hydration deliveries</Text>
        </View>
      </SafeAreaView>

      {loading ? (
        <ActivityIndicator color={colors.brand} style={{ marginTop: 40 }} />
      ) : !hasProfile ? (
        <View style={styles.empty}>
          <Ionicons name="receipt-outline" size={64} color={colors.brandSecondary} />
          <Text style={styles.emptyTitle}>No profile yet</Text>
          <Text style={styles.emptySub}>Place an order first or set up your profile</Text>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.empty} testID="orders-empty">
          <Ionicons name="water-outline" size={64} color={colors.brandSecondary} />
          <Text style={styles.emptyTitle}>No past orders yet</Text>
          <Text style={styles.emptySub}>Time to hydrate!</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.xl, paddingBottom: 120 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load();
              }}
              tintColor={colors.brand}
            />
          }
        >
          {orders.map((o) => (
            <GlassCard key={o.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.orderId}>#{o.id.slice(0, 8).toUpperCase()}</Text>
                  <Text style={styles.date}>{new Date(o.created_at).toLocaleString()}</Text>
                </View>
                <View style={[styles.statusPill, { borderColor: statusColor(o.status) }]}>
                  <View style={[styles.statusDot, { backgroundColor: statusColor(o.status) }]} />
                  <Text style={[styles.statusText, { color: statusColor(o.status) }]}>
                    {o.status}
                  </Text>
                </View>
              </View>
              <View style={styles.divider} />
              {o.items.map((it: any, idx: number) => (
                <View key={idx} style={styles.itemRow}>
                  <Text style={styles.itemName} numberOfLines={1}>
                    {it.name} • {it.size}
                  </Text>
                  <Text style={styles.itemQty}>x{it.quantity}</Text>
                </View>
              ))}
              <View style={styles.divider} />
              <View style={styles.cardFooter}>
                <Text style={styles.payMethod}>
                  {o.payment_method === "WHATSAPP" ? "Via WhatsApp" : "Cash on Delivery"}
                </Text>
                <Text style={styles.total}>₹{o.total.toFixed(0)}</Text>
              </View>
            </GlassCard>
          ))}
        </ScrollView>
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
  card: { padding: spacing.lg, marginBottom: spacing.md },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  orderId: { color: colors.onSurface, fontWeight: "800", fontSize: font.lg },
  date: { color: colors.onSurfaceTertiary, fontSize: 11, marginTop: 2 },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    gap: 6,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontWeight: "700" },
  divider: { height: 1, backgroundColor: colors.divider, marginVertical: spacing.md },
  itemRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  itemName: { color: colors.onSurfaceSecondary, flex: 1, fontSize: 13 },
  itemQty: { color: colors.onSurfaceTertiary, fontSize: 13 },
  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  payMethod: { color: colors.onSurfaceTertiary, fontSize: 12 },
  total: { color: colors.brand, fontWeight: "800", fontSize: font.lg },
});
