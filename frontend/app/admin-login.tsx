import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { api } from "../src/api";
import { setAdminFlag } from "../src/storage";
import { colors, font, radius, spacing } from "../src/theme";
import GlassCard from "../src/components/GlassCard";

export default function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError("");
    setLoading(true);
    try {
      await api.adminLogin(username, password);
      await setAdminFlag(true);
      router.replace("/admin");
    } catch {
      setError("Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} testID="admin-login-screen">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={colors.onSurface} />
          </Pressable>
        </View>
        <View style={styles.content}>
          <Ionicons name="shield-checkmark" size={48} color={colors.brand} />
          <Text style={styles.title}>Admin Portal</Text>
          <Text style={styles.sub}>Sign in to manage orders & customers</Text>

          <GlassCard style={styles.card}>
            <Text style={styles.label}>Username</Text>
            <TextInput
              testID="admin-username-input"
              value={username}
              onChangeText={setUsername}
              style={styles.input}
              autoCapitalize="none"
              placeholder="admin"
              placeholderTextColor={colors.onSurfaceTertiary}
            />
            <Text style={styles.label}>Password</Text>
            <TextInput
              testID="admin-password-input"
              value={password}
              onChangeText={setPassword}
              style={styles.input}
              secureTextEntry
              placeholder="••••••••"
              placeholderTextColor={colors.onSurfaceTertiary}
            />
            {error ? <Text style={styles.error} testID="admin-login-error">{error}</Text> : null}
            <Pressable testID="admin-login-submit" style={styles.btn} onPress={submit} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={colors.onBrandPrimary} />
              ) : (
                <Text style={styles.btnText}>Sign In</Text>
              )}
            </Pressable>
            <Text style={styles.hint}>Demo: admin / purevibe123</Text>
          </GlassCard>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  header: { padding: spacing.xl },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.surfaceTertiary,
    alignItems: "center", justifyContent: "center",
  },
  content: { flex: 1, padding: spacing.xl, alignItems: "center" },
  title: { color: colors.onSurface, fontSize: 28, fontWeight: "800", marginTop: spacing.lg },
  sub: { color: colors.onSurfaceTertiary, marginTop: spacing.sm, textAlign: "center" },
  card: { padding: spacing.lg, marginTop: spacing.xl, width: "100%" },
  label: { color: colors.onSurfaceTertiary, fontSize: 12, marginBottom: 6, marginTop: spacing.sm },
  input: {
    backgroundColor: colors.surfaceTertiary,
    color: colors.onSurface,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: radius.md,
    fontSize: font.lg,
  },
  error: { color: colors.error, marginTop: spacing.md, textAlign: "center", fontWeight: "700" },
  btn: {
    backgroundColor: colors.brand, paddingVertical: 14, borderRadius: radius.pill,
    alignItems: "center", marginTop: spacing.lg,
  },
  btnText: { color: colors.onBrandPrimary, fontWeight: "800", fontSize: font.lg },
  hint: { color: colors.onSurfaceTertiary, fontSize: 11, textAlign: "center", marginTop: spacing.md },
});
