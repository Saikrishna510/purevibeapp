import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  Modal,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { api, Order, Customer } from "../src/api";
import { colors, font, radius, spacing } from "../src/theme";
import GlassCard from "../src/components/GlassCard";

const STATUSES = ["Pending", "Processing", "Out for Delivery", "Delivered", "Cancelled"];

function statusColor(s: string) {
  if (s === "Delivered") return colors.success;
  if (s === "Cancelled") return colors.error;
  if (s === "Out for Delivery") return colors.brand;
  if (s === "Processing") return colors.warning;
  return colors.info;
}

export default function Admin() {
  const router = useRouter();
  const [tab, setTab] = useState<"dashboard" | "orders" | "customers">("dashboard");
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusOrder, setStatusOrder] = useState<Order | null>(null);

  const load = useCallback(async () => {
    try {
      const [m, o, c] = await Promise.all([
        api.metrics(),
        api.listOrders(),
        api.listCustomers(),
      ]);
      setMetrics(m);
      setOrders(o);
      setCustomers(c);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const setStatus = async (status: string) => {
    if (!statusOrder) return;
    try {
      await api.updateOrderStatus(statusOrder.id, status);
      setStatusOrder(null);
      load();
    } catch {}
  };

  return (
    <View style={styles.root} testID="admin-screen">
      <SafeAreaView edges={["top"]}>
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={colors.onSurface} />
          </Pressable>
          <View>
            <Text style={styles.headerTitle}>Admin Panel</Text>
            <Text style={styles.headerSub}>PUREVIBE Command Center</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.tabs}>
          <TabBtn label="Dashboard" active={tab === "dashboard"} onPress={() => setTab("dashboard")} testID="admin-tab-dashboard" />
          <TabBtn label="Orders" active={tab === "orders"} onPress={() => setTab("orders")} testID="admin-tab-orders" />
          <TabBtn label="Customers" active={tab === "customers"} onPress={() => setTab("customers")} testID="admin-tab-customers" />
        </View>
      </SafeAreaView>

      {loading ? (
        <ActivityIndicator color={colors.brand} style={{ marginTop: 60 }} />
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }}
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
          {tab === "dashboard" && metrics && (
            <View testID="admin-dashboard">
              <View style={styles.metricsGrid}>
                <Metric icon="cash" label="Total Sales" value={`₹${metrics.total_sales.toFixed(0)}`} />
                <Metric icon="receipt" label="Orders" value={String(metrics.total_orders)} />
                <Metric icon="time" label="Pending" value={String(metrics.pending)} />
                <Metric icon="checkmark-done" label="Delivered" value={String(metrics.delivered)} />
              </View>
              <GlassCard style={styles.bigCard}>
                <Ionicons name="people" size={24} color={colors.brand} />
                <View style={{ flex: 1, marginLeft: spacing.md }}>
                  <Text style={styles.bigCardTitle}>Total Customers</Text>
                  <Text style={styles.bigCardVal}>{metrics.customers}</Text>
                </View>
              </GlassCard>

              <Text style={styles.section}>Recent Orders</Text>
              {orders.slice(0, 5).map((o) => (
                <Pressable key={o.id} onPress={() => setStatusOrder(o)} testID={`admin-order-card-${o.id}`}>
                  <GlassCard style={styles.orderCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.orderName}>{o.customer_name}</Text>
                      <Text style={styles.orderMeta}>#{o.id.slice(0, 8).toUpperCase()} • ₹{o.total.toFixed(0)}</Text>
                    </View>
                    <View style={[styles.pill, { borderColor: statusColor(o.status) }]}>
                      <Text style={[styles.pillText, { color: statusColor(o.status) }]}>{o.status}</Text>
                    </View>
                  </GlassCard>
                </Pressable>
              ))}
            </View>
          )}

          {tab === "orders" && (
            <View testID="admin-orders-tab">
              {orders.length === 0 && <Text style={styles.empty}>No orders yet</Text>}
              {orders.map((o) => (
                <Pressable key={o.id} onPress={() => setStatusOrder(o)} testID={`admin-order-${o.id}`}>
                  <GlassCard style={styles.fullOrder}>
                    <View style={styles.orderHead}>
                      <View>
                        <Text style={styles.orderName}>{o.customer_name}</Text>
                        <Text style={styles.orderMeta}>{o.mobile}</Text>
                      </View>
                      <View style={[styles.pill, { borderColor: statusColor(o.status) }]}>
                        <Text style={[styles.pillText, { color: statusColor(o.status) }]}>{o.status}</Text>
                      </View>
                    </View>
                    <Text style={styles.addr} numberOfLines={2}>{o.address}</Text>
                    <View style={styles.divider} />
                    {o.items.map((i: any, idx: number) => (
                      <Text key={idx} style={styles.itemTxt}>
                        • {i.name} ({i.size}) × {i.quantity}
                      </Text>
                    ))}
                    <View style={styles.orderFooter}>
                      <Text style={styles.payTxt}>
                        {o.payment_method === "WHATSAPP" ? "WhatsApp" : "COD"}
                      </Text>
                      <Text style={styles.totalTxt}>₹{o.total.toFixed(0)}</Text>
                    </View>
                  </GlassCard>
                </Pressable>
              ))}
            </View>
          )}

          {tab === "customers" && (
            <View testID="admin-customers-tab">
              {customers.length === 0 && <Text style={styles.empty}>No customers yet</Text>}
              {customers.map((c) => (
                <GlassCard key={c.id} style={styles.custCard}>
                  <View style={styles.custAvatar}>
                    <Text style={styles.custAvatarText}>
                      {c.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.custName}>{c.name}</Text>
                    <Text style={styles.custMobile}>{c.mobile}</Text>
                    {!!c.address && <Text style={styles.custAddr} numberOfLines={1}>{c.address}</Text>}
                  </View>
                </GlassCard>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      <Modal
        visible={!!statusOrder}
        transparent
        animationType="slide"
        onRequestClose={() => setStatusOrder(null)}
      >
        <Pressable style={styles.modalBg} onPress={() => setStatusOrder(null)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Update Status</Text>
            <Text style={styles.sheetSub}>{statusOrder?.customer_name} • #{statusOrder?.id.slice(0, 8).toUpperCase()}</Text>
            {STATUSES.map((s) => (
              <Pressable
                key={s}
                testID={`admin-status-${s.replace(/\s+/g, "-").toLowerCase()}`}
                style={[
                  styles.statusBtn,
                  statusOrder?.status === s && { borderColor: colors.brand, borderWidth: 1 },
                ]}
                onPress={() => setStatus(s)}
              >
                <View style={[styles.statusDot, { backgroundColor: statusColor(s) }]} />
                <Text style={styles.statusLabel}>{s}</Text>
                {statusOrder?.status === s && (
                  <Ionicons name="checkmark" size={18} color={colors.brand} />
                )}
              </Pressable>
            ))}
            <Pressable style={styles.cancelBtn} onPress={() => setStatusOrder(null)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function TabBtn({ label, active, onPress, testID }: any) {
  return (
    <Pressable testID={testID} onPress={onPress} style={[styles.tabBtn, active && styles.tabBtnActive]}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

function Metric({ icon, label, value }: any) {
  return (
    <GlassCard style={styles.metric}>
      <Ionicons name={icon} size={20} color={colors.brand} />
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricVal}>{value}</Text>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.md,
  },
  headerTitle: { color: colors.onSurface, fontSize: font.xl, fontWeight: "800", textAlign: "center" },
  headerSub: { color: colors.brand, fontSize: 11, letterSpacing: 2, textAlign: "center" },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.surfaceTertiary,
    alignItems: "center", justifyContent: "center",
  },
  tabs: { flexDirection: "row", paddingHorizontal: spacing.xl, gap: spacing.sm, marginBottom: spacing.sm },
  tabBtn: {
    flex: 1, paddingVertical: 10, borderRadius: radius.pill,
    backgroundColor: colors.surfaceTertiary, alignItems: "center",
  },
  tabBtnActive: { backgroundColor: colors.brand },
  tabText: { color: colors.onSurfaceTertiary, fontWeight: "700", fontSize: 12 },
  tabTextActive: { color: colors.onBrandPrimary },
  metricsGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md, marginBottom: spacing.md },
  metric: { width: "47%", padding: spacing.lg },
  metricLabel: { color: colors.onSurfaceTertiary, fontSize: 11, marginTop: spacing.sm },
  metricVal: { color: colors.onSurface, fontSize: 22, fontWeight: "800", marginTop: 4 },
  bigCard: { padding: spacing.lg, flexDirection: "row", alignItems: "center" },
  bigCardTitle: { color: colors.onSurfaceTertiary, fontSize: 12 },
  bigCardVal: { color: colors.brand, fontSize: font.xxl, fontWeight: "800" },
  section: { color: colors.onSurface, fontSize: font.lg, fontWeight: "800", marginTop: spacing.xl, marginBottom: spacing.md },
  orderCard: { flexDirection: "row", padding: spacing.md, alignItems: "center", marginBottom: spacing.sm },
  orderName: { color: colors.onSurface, fontWeight: "700", fontSize: font.lg },
  orderMeta: { color: colors.onSurfaceTertiary, fontSize: 12, marginTop: 2 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, borderWidth: 1 },
  pillText: { fontSize: 11, fontWeight: "700" },
  fullOrder: { padding: spacing.lg, marginBottom: spacing.md },
  orderHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  addr: { color: colors.onSurfaceTertiary, fontSize: 12, marginTop: spacing.sm },
  divider: { height: 1, backgroundColor: colors.divider, marginVertical: spacing.md },
  itemTxt: { color: colors.onSurfaceSecondary, fontSize: 13, marginBottom: 2 },
  orderFooter: { flexDirection: "row", justifyContent: "space-between", marginTop: spacing.md },
  payTxt: { color: colors.onSurfaceTertiary, fontSize: 12 },
  totalTxt: { color: colors.brand, fontWeight: "800", fontSize: font.lg },
  custCard: { flexDirection: "row", alignItems: "center", padding: spacing.md, marginBottom: spacing.sm },
  custAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.brandTertiary, alignItems: "center", justifyContent: "center",
    marginRight: spacing.md,
  },
  custAvatarText: { color: colors.brand, fontWeight: "800" },
  custName: { color: colors.onSurface, fontWeight: "700", fontSize: font.lg },
  custMobile: { color: colors.onSurfaceTertiary, fontSize: 12 },
  custAddr: { color: colors.onSurfaceTertiary, fontSize: 11, marginTop: 2 },
  empty: { color: colors.onSurfaceTertiary, textAlign: "center", marginTop: spacing.xl },
  modalBg: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.surfaceSecondary,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: spacing.xl, paddingBottom: spacing.xxxl,
    borderWidth: 0.5, borderColor: colors.glassBorder,
  },
  sheetHandle: {
    width: 48, height: 4, borderRadius: 2,
    backgroundColor: colors.borderStrong, alignSelf: "center", marginBottom: spacing.lg,
  },
  sheetTitle: { color: colors.onSurface, fontSize: font.xl, fontWeight: "800" },
  sheetSub: { color: colors.onSurfaceTertiary, fontSize: 12, marginTop: 4, marginBottom: spacing.lg },
  statusBtn: {
    flexDirection: "row", alignItems: "center", gap: 12,
    padding: spacing.md, backgroundColor: colors.surfaceTertiary, borderRadius: radius.md, marginBottom: spacing.sm,
  },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  statusLabel: { color: colors.onSurface, fontWeight: "700", flex: 1 },
  cancelBtn: { alignItems: "center", paddingVertical: spacing.md, marginTop: spacing.sm },
  cancelText: { color: colors.onSurfaceTertiary, fontWeight: "700" },
});
