import React, { useState, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  View,
  Text,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { ArrowLeft, Mail, ArrowUpRight, ArrowRight } from "lucide-react-native";
import { font, themes, Logo } from "./ui";
import WelcomePreview from "./WelcomePreview";
import { readOAuthRedirectError, signInWithGoogle } from "./googleAuth";
import { useStore } from "./store";
import CloudAccount from "./CloudAccount";
import Animated from "react-native-reanimated";
import { formEntrance, pageEntrance } from "./pageMotion";
import Pressable from "./SoundPressable";
import GoogleMark from "./GoogleMark";

export default function MobileWelcome({
  onContinue,
}: {
  onContinue: () => void;
}) {
  const { height, width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const recovering = useStore((s) => s.recovering);
  const [mode, setMode] = useState<"signIn" | "signUp" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!recovering) setError(readOAuthRedirectError());
  }, [recovering]);
  async function google() {
    setBusy(true);
    setError("");
    try {
      await signInWithGoogle();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try signing in again.");
    } finally {
      setBusy(false);
    }
  }
  const available = height - top - bottom;
  const tight = available < 590;
  const short = available < 720;
  const artSize = tight ? 118 : short ? 170 : 232;
  if (mode || recovering)
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, backgroundColor: themes.light.bg }}
      >
        <StatusBar style="dark" />
        <Animated.ScrollView
          entering={formEntrance}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingTop: top + 12,
            paddingBottom: bottom + 32,
            paddingHorizontal: 24,
            width: "100%",
            maxWidth: 500,
            alignSelf: "center",
          }}
        >
          {!recovering && (
            <Pressable
              accessibilityRole="button"
              onPress={() => setMode(null)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                minHeight: 48,
                marginBottom: 16,
              }}
            >
              <ArrowLeft size={19} color="#171B22" />
              <Text style={{ fontFamily: font.medium, color: "#171B22" }}>
                Back to welcome
              </Text>
            </Pressable>
          )}
          <CloudAccount
            t={themes.light}
            welcome
            initialMode={mode ?? "signIn"}
          />
        </Animated.ScrollView>
      </KeyboardAvoidingView>
    );
  return (
    <Animated.ScrollView
      entering={pageEntrance}
      testID="mobile-welcome"
      style={s.screen}
      contentContainerStyle={{
        flexGrow: 1,
        width: "100%",
        maxWidth: 480,
        alignSelf: "center",
        paddingHorizontal: width < 350 ? 22 : 28,
        paddingTop: top + (short ? 8 : 18),
        paddingBottom: Math.max(bottom, 12),
      }}
    >
      <StatusBar style="dark" />
      <View style={s.header}>
        <View style={s.brand}>
          <Logo size={30} />
          <Text style={s.wordmark}>INO</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue on this device"
          disabled={busy}
          onPress={onContinue}
          style={({ pressed }) => [s.offline, { opacity: pressed ? 0.65 : 1 }]}
        >
          <Text style={s.offlineText}>Explore offline</Text>
          <ArrowUpRight size={15} color="#717781" />
        </Pressable>
      </View>
      <View style={[s.hero, { paddingVertical: short ? 12 : 20 }]}>
        <Text style={s.eyebrow}>A LITTLE MORE ORGANIZED.</Text>
        <Text
          accessibilityRole="header"
          style={[
            s.title,
            {
              fontSize: tight ? 30 : short ? 35 : 41,
              lineHeight: tight ? 33 : short ? 38 : 45,
              marginTop: short ? 8 : 12,
            },
          ]}
        >
          Your internship,{"\n"}all together.
        </Text>
        <Text style={[s.description, { marginTop: short ? 8 : 12 }]}>
          Keep your hours, notes, and daily spending in one place. Make space
          for what you learn.
        </Text>
        <View style={{ marginTop: short ? 18 : 26 }}>
          <WelcomePreview height={artSize} />
        </View>
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" style={s.error}>
          {error}
        </Text>
      ) : null}
      <View style={{ gap: 10 }}>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => setMode("signIn")}
          style={({ pressed }) => [
            s.button,
            s.primary,
            { minHeight: short ? 50 : 56, opacity: pressed || busy ? 0.75 : 1 },
          ]}
        >
          <Mail color="#FFFFFF" size={19} />
          <Text style={[s.buttonText, { color: "#FFFFFF" }]}>
            Continue with email
          </Text>
          <ArrowRight size={17} color="#FFFFFF" />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={google}
          style={({ pressed }) => [
            s.button,
            s.google,
            { minHeight: short ? 50 : 56, opacity: pressed || busy ? 0.75 : 1 },
          ]}
        >
          <GoogleMark />
          <Text style={s.buttonText}>
            {busy ? "Signing in..." : "Continue with Google"}
          </Text>
        </Pressable>
      </View>
      <View style={[s.signup, { marginTop: short ? 4 : 10 }]}>
        <Text style={s.signupLabel}>New to INO?</Text>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => setMode("signUp")}
          style={({ pressed }) => [
            s.signupButton,
            { opacity: pressed ? 0.65 : 1 },
          ]}
        >
          <Text style={s.signupLink}>Create an account</Text>
        </Pressable>
      </View>
    </Animated.ScrollView>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 9 },
  wordmark: {
    fontFamily: font.medium,
    color: "#171B22",
    fontSize: 25,
    letterSpacing: -1,
  },
  offline: {
    flexDirection: "row",
    gap: 5,
    minHeight: 44,
    alignItems: "center",
    paddingLeft: 12,
  },
  offlineText: { fontFamily: font.regular, fontSize: 13, color: "#717781" },
  hero: { flexGrow: 1, alignItems: "stretch", justifyContent: "center" },
  eyebrow: {
    fontFamily: font.medium,
    fontSize: 9,
    letterSpacing: 1.4,
    color: "#717781",
  },
  title: {
    fontFamily: font.medium,
    color: "#171B22",
    letterSpacing: -1.8,
    textAlign: "left",
  },
  description: {
    fontFamily: font.regular,
    color: "#6A7280",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "left",
    maxWidth: 315,
  },
  button: {
    borderRadius: 16,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: { backgroundColor: "#171B22" },
  google: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E5EA",
  },
  buttonText: { fontFamily: font.medium, color: "#171B22", fontSize: 15 },
  signup: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  signupLabel: { fontFamily: font.regular, fontSize: 13, color: "#6A7280" },
  signupButton: { minHeight: 44, justifyContent: "center" },
  signupLink: { fontFamily: font.medium, fontSize: 13, color: "#171B22" },
  error: {
    fontFamily: font.regular,
    color: "#AD3B35",
    fontSize: 13,
    lineHeight: 19,
    paddingBottom: 12,
  },
});
