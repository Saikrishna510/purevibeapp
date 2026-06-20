import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Linking,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { CartItem, clearCart, getCart, getProfile, saveProfile } from "../src/storage";
import { api } from "../src/api";
import { colors, font, radius, spacing, WHATSAPP_NUMBER } from "../src/theme";
import GlassCard from "../src/components/GlassCard";

export default function Checkout() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setItems(await getCart());
    const p = await getProfile();
    if (p) {
      setName(p.name);
      setMobile(p.mobile);
      setAddress(p.address);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  const validate = () => {
    if (!name.trim()) return "Please enter your name";
    if (!mobile.trim() || mobile.replace(/\D/g, "").length < 10) return "Enter a valid mobile number";
    if (!address.trim()) return "Please enter delivery address";
    if (items.length === 0) return "Your cart is empty";
    return null;
  };

  const submit = async (method: "COD" | "WHATSAPP") => {
    const err = validate();
    if (err) {
      setError(err);
      setTimeout(() => setError(""), 2500);
      return;
    }
    setSubmitting(true);
    try {
      await saveProfile({ name, mobile, address });
      const order = await api.createOrder({
        customer_name: name,
        mobile,
        address,
        items,
        total,
        payment_method: method,
      });

      if (method === "WHATSAPP") {
        const lines = items
          .map((i) => `• ${i.name} (${i.size}) x${i.quantity} - ₹${(i.price * i.quantity).toFixed(0)}`)
          .join("\n");
        const msg = `*PUREVIBE Order #${order.id.slice(0, 8).toUpperCase()}*\n\n${lines}\n\n*Total:* ₹${total.toFixed(0)}\n*Customer:* ${name}\n*Mobile:* ${mobile}\n*Address:* ${address}`;
        const url = `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
        Linking.openURL(url).catch(() => {});
      }

      await clearCart();
      setItems([]);
      setSubmitting(false);
      router.replace(`/order-success?id=${encodeURIComponent(order.id)}` as any);
      return;
    } catch (e: any) {
      console.log("Checkout submit error:", e);
      setError(e?.message || "Failed to place order");
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root} testID="checkout-screen">
      <SafeAreaView edges={["top"]}>
        <View style={styles.header}>
          <Pressable testID="checkout-back" style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={colors.onSurface} />
          </Pressable>
          <Text style={styles.title}>Checkout</Text>
          <View style={{ width: 40 }} />
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={20}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.section}>Order Summary</Text>
          <GlassCard style={styles.card}>
            {items.map((it) => (
              <View key={it.product_id} style={styles.row}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {it.name} ({it.size}) × {it.quantity}
                </Text>
                <Text style={styles.itemTotal}>₹{(it.price * it.quantity).toFixed(0)}</Text>
              </View>
            ))}
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalVal} testID="checkout-total">₹{total.toFixed(0)}</Text>
            </View>
          </GlassCard>

          <Text style={styles.section}>Delivery Details</Text>
          <GlassCard style={styles.card}>
            <Text style={styles.label}>Full Name *</Text>
            <TextInput
              testID="checkout-name"
              value={name}
              onChangeText={setName}
              style={styles.input}
              placeholder="John Doe"
              placeholderTextColor={colors.onSurfaceTertiary}
            />
            <Text style={styles.label}>Mobile Number *</Text>
            <TextInput
              testID="checkout-mobile"
              value={mobile}
              onChangeText={setMobile}
              style={styles.input}
              placeholder="+91 9876543210"
              placeholderTextColor={colors.onSurfaceTertiary}
              keyboardType="phone-pad"
            />
            <Text style={styles.label}>Delivery Address *</Text>
            <TextInput
              testID="checkout-address"
              value={address}
              onChangeText={setAddress}
              style={[styles.input, { height: 90, textAlignVertical: "top" }]}
              placeholder="House no, Street, City, Pincode"
              placeholderTextColor={colors.onSurfaceTertiary}
              multiline
            />
          </GlassCard>

          <Text style={styles.section}>Payment Method</Text>
          <GlassCard style={[styles.card, styles.paySelected]}>
            <View style={styles.payRow}>
              <Ionicons name="cash-outline" size={24} color={colors.brand} />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={styles.payTitle}>Cash on Delivery</Text>
                <Text style={styles.paySub}>Pay when your order arrives</Text>
              </View>
              <Ionicons name="checkmark-circle" size={22} color={colors.brand} />
            </View>
          </GlassCard>

          {error ? <Text style={styles.error} testID="checkout-error">{error}</Text> : null}

          <Pressable
            testID="checkout-confirm-cod"
            style={[styles.confirmBtn, submitting && { opacity: 0.7 }]}
            onPress={() => submit("COD")}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={colors.onBrandPrimary} />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color={colors.onBrandPrimary} />
                <Text style={styles.confirmText}>Confirm COD Order</Text>
              </>
            )}
          </Pressable>

          <Pressable
            testID="checkout-whatsapp-btn"
            style={[styles.whatsappBtn, submitting && { opacity: 0.7 }]}
            onPress={() => submit("WHATSAPP")}
            disabled={submitting}
          >
            <Ionicons name="logo-whatsapp" size={20} color="#fff" />
            <Text style={styles.whatsappText}>Order via WhatsApp</Text>
          </Pressable>

          <View style={{ height: 80 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    justifyContent: "space-between",
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.surfaceTertiary,
    alignItems: "center", justifyContent: "center",
  },
  title: { color: colors.onSurface, fontSize: font.xl, fontWeight: "800" },
  scroll: { padding: spacing.xl },
  section: { color: colors.onSurface, fontSize: font.lg, fontWeight: "800", marginBottom: spacing.md, marginTop: spacing.sm },
  card: { padding: spacing.lg, marginBottom: spacing.lg },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  itemName: { color: colors.onSurfaceSecondary, flex: 1, marginRight: spacing.sm },
  itemTotal: { color: colors.onSurface, fontWeight: "700" },
  divider: { height: 1, backgroundColor: colors.divider, marginVertical: spacing.md },
  totalLabel: { color: colors.onSurfaceTertiary },
  totalVal: { color: colors.brand, fontSize: font.xl, fontWeight: "800" },
  label: { color: colors.onSurfaceTertiary, fontSize: 12, marginTop: spacing.sm, marginBottom: 6 },
  input: {
    backgroundColor: colors.surfaceTertiary,
    color: colors.onSurface,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: radius.md,
    fontSize: font.lg,
  },
  paySelected: { borderWidth: 1, borderColor: colors.brand },
  payRow: { flexDirection: "row", alignItems: "center" },
  payTitle: { color: colors.onSurface, fontWeight: "700", fontSize: font.lg },
  paySub: { color: colors.onSurfaceTertiary, fontSize: 12, marginTop: 2 },
  error: { color: colors.error, textAlign: "center", marginBottom: spacing.md, fontWeight: "700" },
  confirmBtn: {
    flexDirection: "row", gap: 8,
    backgroundColor: colors.brand,
    paddingVertical: 16, borderRadius: radius.pill,
    alignItems: "center", justifyContent: "center",
    marginBottom: spacing.md,
  },
  confirmText: { color: colors.onBrandPrimary, fontWeight: "800", fontSize: font.lg },
  whatsappBtn: {
    flexDirection: "row", gap: 8,
    backgroundColor: colors.whatsapp,
    paddingVertical: 14, borderRadius: radius.pill,
    alignItems: "center", justifyContent: "center",
  },
  whatsappText: { color: "#fff", fontWeight: "800", fontSize: font.lg },
});
