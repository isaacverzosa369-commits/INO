import React, { useState, useEffect } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  Text,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { ArrowLeft, Mail, ArrowUpRight } from "lucide-react-native";
import { font, themes, Logo } from "./ui";
import { mascotSources } from "./mascots";
import { readOAuthRedirectError, signInWithGoogle } from "./googleAuth";
import { useStore } from "./store";
import CloudAccount from "./CloudAccount";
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
  const artSize = Math.min(width * 0.62, tight ? 120 : short ? 168 : 232);
  if (mode || recovering)
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, backgroundColor: themes.dark.bg }}
      >
        <StatusBar style="light" />
        <ScrollView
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
              <ArrowLeft size={19} color="#F2F4ED" />
              <Text style={{ fontFamily: font.medium, color: "#F2F4ED" }}>
                Back to welcome
              </Text>
            </Pressable>
          )}
          <CloudAccount
            t={themes.dark}
            welcome
            initialMode={mode ?? "signIn"}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    );
  return (
    <ScrollView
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
      <StatusBar style="light" />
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
          <ArrowUpRight size={15} color="#C3C9BD" />
        </Pressable>
      </View>
      <View style={[s.hero, { paddingVertical: short ? 10 : 18 }]}>
        <View
          style={{
            width: artSize,
            height: artSize,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={[
              s.mascotGround,
              {
                width: artSize * 0.92,
                height: artSize * 0.92,
                borderRadius: artSize,
              },
            ]}
          />
          <Image
            source={mascotSources.welcome}
            accessibilityLabel="INO mascot waving hello"
            resizeMode="contain"
            style={{ width: artSize * 1.12, height: artSize * 1.12 }}
          />
        </View>
        <Text style={[s.eyebrow, { marginTop: short ? 12 : 18 }]}>
          YOUR INTERNSHIP COMPANION
        </Text>
        <Text
          accessibilityRole="header"
          style={[
            s.title,
            {
              fontSize: tight ? 34 : short ? 40 : 46,
              lineHeight: tight ? 36 : short ? 43 : 49,
              marginTop: short ? 10 : 14,
            },
          ]}
        >
          Make every{"\n"}day count.
        </Text>
        <Text style={[s.description, { marginTop: short ? 10 : 14 }]}>
          Your hours, your lessons, your everyday spending. All together with
          INO.
        </Text>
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
          <Mail color="#182017" size={19} />
          <Text style={[s.buttonText, { color: "#182017" }]}>
            Continue with email
          </Text>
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
            {busy ? "Signing in?" : "Continue with Google"}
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
    </ScrollView>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#141713" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 9 },
  wordmark: {
    fontFamily: font.medium,
    color: "#F2F4ED",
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
  offlineText: { fontFamily: font.regular, fontSize: 13, color: "#C3C9BD" },
  hero: { flexGrow: 1, alignItems: "center", justifyContent: "center" },
  mascotGround: { position: "absolute", backgroundColor: "#2B3527" },
  eyebrow: {
    fontFamily: font.medium,
    fontSize: 9,
    letterSpacing: 2.1,
    color: "#B6C9A9",
  },
  title: {
    fontFamily: font.medium,
    color: "#F2F4ED",
    letterSpacing: -1.8,
    textAlign: "center",
  },
  description: {
    fontFamily: font.regular,
    color: "#A8AFA0",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    maxWidth: 290,
  },
  button: {
    borderRadius: 16,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: { backgroundColor: "#D0E5BA" },
  google: {
    backgroundColor: "#20251D",
    borderWidth: 1,
    borderColor: "#363D31",
  },
  buttonText: { fontFamily: font.medium, color: "#F2F4ED", fontSize: 15 },
  signup: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  signupLabel: { fontFamily: font.regular, fontSize: 13, color: "#A8AFA0" },
  signupButton: { minHeight: 44, justifyContent: "center" },
  signupLink: { fontFamily: font.medium, fontSize: 13, color: "#D0E5BA" },
  error: {
    fontFamily: font.regular,
    color: "#F3AFA5",
    fontSize: 13,
    lineHeight: 19,
    paddingBottom: 12,
  },
});
