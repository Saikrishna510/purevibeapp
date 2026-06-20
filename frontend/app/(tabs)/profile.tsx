import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { getProfile, saveProfile, clearProfile, isAdmin, setAdminFlag } from "../../src/storage";
import { colors, font, images, radius, spacing } from "../../src/theme";
import GlassCard from "../../src/components/GlassCard";

export default function Profile() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [admin, setAdmin] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const load = useCallback(async () => {
    const p = await getProfile();
    if (p) {
      setName(p.name);
      setMobile(p.mobile);
      setAddress(p.address);
    }
    setAdmin(await isAdmin());
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const save = async () => {
    if (!name || !mobile) {
      setSavedMsg("Name and mobile are required");
      setTimeout(() => setSavedMsg(""), 2000);
      return;
    }
    await saveProfile({ name, mobile, address });
    setSavedMsg("Profile saved ✓");
    setTimeout(() => setSavedMsg(""), 2000);
  };

  const initials = name
    ? name
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "PV";

  return (
    <View style={styles.root} testID="profile-screen">
      <View style={styles.headerImgWrap}>
        <Image source={{ uri: images.ambient_water }} style={StyleSheet.absoluteFill} contentFit="cover" />
        <LinearGradient
          colors={["rgba(5,11,20,0.3)", "rgba(5,11,20,0.95)"]}
          style={StyleSheet.absoluteFill}
        />
        <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
          <View style={styles.headerContent}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <Text style={styles.headerName}>{name || "Set up your profile"}</Text>
            <Text style={styles.headerMobile}>{mobile || "No mobile linked"}</Text>
          </View>
        </SafeAreaView>
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <GlassCard style={styles.card}>
            <Text style={styles.section}>Personal Details</Text>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              testID="profile-name-input"
              value={name}
              onChangeText={setName}
              style={styles.input}
              placeholder="Your name"
              placeholderTextColor={colors.onSurfaceTertiary}
            />
            <Text style={styles.label}>Mobile Number</Text>
            <TextInput
              testID="profile-mobile-input"
              value={mobile}
              onChangeText={setMobile}
              style={styles.input}
              placeholder="+91 9999999999"
              placeholderTextColor={colors.onSurfaceTertiary}
              keyboardType="phone-pad"
            />
            <Text style={styles.label}>Delivery Address</Text>
            <TextInput
              testID="profile-address-input"
              value={address}
              onChangeText={setAddress}
              style={[styles.input, { height: 80, textAlignVertical: "top" }]}
              placeholder="House no, street, city, pincode"
              placeholderTextColor={colors.onSurfaceTertiary}
              multiline
            />
            {savedMsg !== "" && <Text style={styles.savedMsg}>{savedMsg}</Text>}
            <Pressable testID="profile-save-btn" style={styles.saveBtn} onPress={save}>
              <Text style={styles.saveBtnText}>Save Profile</Text>
            </Pressable>
          </GlassCard>

          <GlassCard style={styles.card}>
            <Text style={styles.section}>Admin Access</Text>
            {admin ? (
              <>
                <View style={styles.adminRow}>
                  <Ionicons name="shield-checkmark" size={20} color={colors.success} />
                  <Text style={styles.adminText}>Logged in as admin</Text>
                </View>
                <Pressable
                  testID="open-admin-btn"
                  style={[styles.saveBtn, { backgroundColor: colors.brandSecondary }]}
                  onPress={() => router.push("/admin")}
                >
                  <Text style={styles.saveBtnText}>Open Admin Panel</Text>
                </Pressable>
                <Pressable
                  testID="admin-logout-btn"
                  style={styles.logoutBtn}
                  onPress={async () => {
                    await setAdminFlag(false);
                    setAdmin(false);
                  }}
                >
                  <Text style={styles.logoutText}>Sign out admin</Text>
                </Pressable>
              </>
            ) : (
              <Pressable
                testID="admin-login-link"
                style={styles.saveBtn}
                onPress={() => router.push("/admin-login")}
              >
                <Text style={styles.saveBtnText}>Sign in as Admin</Text>
              </Pressable>
            )}
          </GlassCard>

          {name ? (
            <Pressable
              testID="profile-clear-btn"
              style={styles.clearBtn}
              onPress={async () => {
                await clearProfile();
                setName("");
                setMobile("");
                setAddress("");
              }}
            >
              <Text style={styles.clearText}>Clear profile data</Text>
            </Pressable>
          ) : null}

          <View style={{ height: 100 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  headerImgWrap: { height: 200 },
  headerContent: { flex: 1, alignItems: "center", justifyContent: "flex-end", paddingBottom: spacing.lg },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.brandTertiary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.brand,
  },
  avatarText: { color: colors.brand, fontSize: 26, fontWeight: "800" },
  headerName: { color: colors.onSurface, fontSize: font.xl, fontWeight: "800", marginTop: spacing.md },
  headerMobile: { color: colors.onSurfaceTertiary, fontSize: 13, marginTop: 2 },
  scroll: { padding: spacing.xl },
  card: { padding: spacing.lg, marginBottom: spacing.lg },
  section: { color: colors.onSurface, fontSize: font.lg, fontWeight: "800", marginBottom: spacing.md },
  label: { color: colors.onSurfaceTertiary, fontSize: 12, marginBottom: 6, marginTop: spacing.sm },
  input: {
    backgroundColor: colors.surfaceTertiary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: colors.onSurface,
    fontSize: font.lg,
  },
  saveBtn: {
    backgroundColor: colors.brand,
    paddingVertical: 14,
    borderRadius: radius.pill,
    alignItems: "center",
    marginTop: spacing.lg,
  },
  saveBtnText: { color: colors.onBrandPrimary, fontWeight: "800", fontSize: font.lg },
  savedMsg: { color: colors.success, textAlign: "center", marginTop: spacing.md, fontWeight: "700" },
  adminRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: spacing.sm },
  adminText: { color: colors.onSurface, fontWeight: "700" },
  logoutBtn: { alignItems: "center", marginTop: spacing.md },
  logoutText: { color: colors.onSurfaceTertiary, textDecorationLine: "underline" },
  clearBtn: { alignItems: "center", padding: spacing.md },
  clearText: { color: colors.error, textDecorationLine: "underline" },
});
