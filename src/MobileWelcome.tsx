import React, { useState, useEffect } from "react";
import {
  Image,
  ImageBackground,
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
import Svg, { Defs, LinearGradient, Stop, Rect, Path } from "react-native-svg";
import { ArrowLeft, Mail } from "lucide-react-native";
import { font, themes } from "./ui";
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
  const short = height - top - bottom < 720;
  const size = Math.min(
    width * 0.8,
    Math.max(
      128,
      Math.min(
        (height - top - bottom) * 0.37,
        height - top - bottom - (short ? 407 : 443),
      ),
    ),
    390,
  );
  if (mode || recovering)
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, backgroundColor: themes.light.bg }}
      >
        <StatusBar style="dark" />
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
              <ArrowLeft size={19} />
              <Text style={{ fontFamily: font.medium }}>Back to welcome</Text>
            </Pressable>
          )}
          <CloudAccount
            t={themes.light}
            welcome
            initialMode={mode ?? "signIn"}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    );
  return (
    <ImageBackground
      source={require("../assets/ino-forest.png")}
      style={{ flex: 1, backgroundColor: "#03231a" }}
    >
      <StatusBar style="light" />
      <Svg
        width="100%"
        height="100%"
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      >
        <Defs>
          <LinearGradient id="shade" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0" stopColor="#001710" stopOpacity={0.29} />
            <Stop
              offset={short ? ".16" : ".26"}
              stopColor="#001710"
              stopOpacity={0}
            />
            <Stop
              offset={short ? ".34" : ".51"}
              stopColor="#001710"
              stopOpacity={0.68}
            />
            <Stop offset="1" stopColor="#000705" stopOpacity={0.88} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#shade)" />
      </Svg>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: top + 12,
          paddingBottom: Math.max(bottom, 14),
          paddingHorizontal: 26,
          width: "100%",
          maxWidth: 440,
          alignSelf: "center",
        }}
      >
        <View
          style={{
            flexGrow: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: short ? 14 : 28,
          }}
        >
          <Image
            source={mascotSources.welcome}
            accessibilityLabel="INO waving hello"
            resizeMode="contain"
            style={{ height: size, width: size }}
          />
          <Svg
            accessibilityLabel="INO"
            width={short ? 128 : 164}
            height={short ? 56 : 72}
            viewBox="0 0 180 78"
          >
            <Path
              fill="white"
              fillRule="evenodd"
              d="M5 11Q5 5 11 5L24 4Q30 4 30 10L29 67Q29 74 23 74L10 74Q4 74 4 68Z M40 12Q40 5 46 5L59 4Q64 4 67 9L89 41L88 11Q88 5 94 5L104 5Q110 5 110 11L109 67Q109 74 103 74L91 74Q86 74 83 69L61 37L62 67Q62 74 56 74L46 74Q40 74 40 68Z M147 3C190 3 190 75 147 75C104 75 104 3 147 3Z M147 23C133 23 133 55 147 55C161 55 161 23 147 23Z"
            />
          </Svg>
          <Text
            style={[s.text, { marginTop: 10, lineHeight: 22, maxWidth: 270 }]}
          >
            Your internship hours, journal and expenses in one place.
          </Text>
        </View>
        <View style={{ gap: 10 }}>
          {error ? (
            <Text accessibilityLiveRegion="polite" style={s.text}>
              {error}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            style={[s.button, { backgroundColor: "#060807" }]}
            onPress={() => setMode("signIn")}
          >
            <Mail color="white" size={20} />
            <Text style={s.text}>Continue with email</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            style={[s.button, { backgroundColor: "white" }]}
            onPress={google}
          >
            <GoogleMark />
            <Text style={[s.text, { color: "#101511" }]}>
              {busy ? "Signing in…" : "Continue with Google"}
            </Text>
          </Pressable>
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <View style={s.line} />
            <Text style={[s.text, { fontSize: 11, letterSpacing: 1 }]}>OR</Text>
            <View style={s.line} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Continue on this device"
            disabled={busy}
            style={[s.button, { backgroundColor: "#ffffff28" }]}
            onPress={onContinue}
          >
            <Text style={s.text}>Continue offline</Text>
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          style={{ minHeight: 46, justifyContent: "center" }}
          onPress={() => setMode("signUp")}
        >
          <Text
            style={[s.text, { fontSize: 14, textDecorationLine: "underline" }]}
          >
            Create an account
          </Text>
        </Pressable>
      </ScrollView>
    </ImageBackground>
  );
}
const s = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 17,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    color: "white",
    fontFamily: font.bold,
    fontSize: 16,
    textAlign: "center",
  },
  line: { height: 1, backgroundColor: "#ffffff55", flex: 1 },
});
