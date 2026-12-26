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
import Svg, { Path, Circle } from "react-native-svg";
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
  const short = height - top - bottom < 720;
  const size = Math.min(
    width - 32,
    410,
    Math.max(176, (height - top - bottom - (short ? 386 : 472)) * 1.42),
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
    <ScrollView
      style={{ flex: 1, backgroundColor: "#f8f7f2" }}
      contentContainerStyle={{
        flexGrow: 1,
        width: "100%",
        maxWidth: 480,
        alignSelf: "center",
        paddingHorizontal: 24,
        paddingTop: top + (short ? 8 : 22),
        paddingBottom: Math.max(bottom, 12),
      }}
    >
      <StatusBar style="dark" />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Logo size={32} />
        <Text style={[s.text, { fontSize: 24, letterSpacing: -1.2 }]}>INO</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue on this device"
          disabled={busy}
          onPress={onContinue}
          style={{
            marginLeft: "auto",
            flexDirection: "row",
            alignItems: "center",
            gap: 5,
            minHeight: 44,
          }}
        >
          <Text style={[s.text, { fontSize: 14 }]}>Use offline</Text>
          <ArrowUpRight size={16} color="#1b1b19" />
        </Pressable>
      </View>
      <View
        style={{
          flexGrow: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingVertical: short ? 6 : 18,
        }}
      >
        <View style={{ width: size, height: size * 0.72 }}>
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 350 252"
            style={StyleSheet.absoluteFill}
          >
            <Path fill="#e6e4dc" d="M49 46L288 25L305 212L66 230Z" />
            <Path
              fill="#fff"
              stroke="#deded6"
              d="M51 22L304 38L292 224L39 208Z"
            />
            {Array.from({ length: 9 }, (_, i) => (
              <Path
                key={i}
                stroke="#e3e6e7"
                d={`M${49 - i * 1.2} ${48 + i * 18}l252 16`}
              />
            ))}
            <Path stroke="#e7cec7" d="M78 24L66 209" />
            {Array.from({ length: 8 }, (_, i) => (
              <Circle
                key={i}
                cx={60 - i * 1.38}
                cy={42 + i * 21}
                r={3.4}
                fill="#e1dfd6"
              />
            ))}
            <Path
              fill="#e2d5b5"
              opacity={0.86}
              d="M34 46L97 4L96 9L102 10L101 14L108 15L106 19L111 22L47 65L48 60L42 59L43 54L37 52Z"
            />
            <Path
              fill="none"
              stroke="#373631"
              strokeWidth={2}
              strokeLinecap="round"
              strokeDasharray="4 6"
              d="M217 184C340 211 339 100 283 119S282 201 303 70"
            />
            <Path
              stroke="#272623"
              strokeWidth={2.6}
              strokeLinejoin="round"
              fill="white"
              d="M259 50L337 15L315 77L293 60L278 72L280 55Z M280 55L337 15L293 60L278 72Z"
            />
            <Path
              fill="#252423"
              d="M87 78Q88 95 103 96Q89 97 87 115Q85 98 70 96Q85 95 87 78M255 75Q256 86 266 87Q256 88 255 100Q253 88 244 87Q254 85 255 75M62 123Q63 132 71 133Q63 134 62 142Q61 134 53 133Q61 132 62 123"
            />
            <Path
              stroke="#282724"
              strokeLinecap="round"
              strokeWidth={2.5}
              fill="none"
              d="M16 184Q23 190 31 207M36 173L42 197M8 207L25 216"
            />
          </Svg>
          <Image
            source={mascotSources.notebook}
            accessibilityLabel="INO with a notebook"
            resizeMode="contain"
            style={{
              height: "92%",
              width: "70%",
              alignSelf: "center",
              marginTop: size * 0.035,
            }}
          />
        </View>
      </View>
      <View style={{ paddingBottom: short ? 16 : 32 }}>
        <Text
          accessibilityRole="header"
          style={[
            s.text,
            {
              fontSize: short ? 34 : Math.min(47, width * 0.114),
              lineHeight: short ? 37 : Math.min(50, width * 0.122),
              letterSpacing: -1.9,
            },
          ]}
        >
          Your internship,{"\n"}page by page.
        </Text>
        <Text
          style={[
            s.text,
            {
              color: "#65645f",
              fontSize: 15,
              lineHeight: 21,
              marginTop: short ? 8 : 14,
              maxWidth: 325,
            },
          ]}
        >
          Track your hours, jot down lessons and keep an eye on daily expenses.
        </Text>
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" style={s.text}>
          {error}
        </Text>
      ) : null}
      <View style={{ gap: 10 }}>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          style={[s.button, { backgroundColor: "#1c1c1a" }]}
          onPress={() => setMode("signIn")}
        >
          <Mail color="white" size={19} />
          <Text style={[s.text, { color: "white" }]}>Continue with email</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          style={[
            s.button,
            { backgroundColor: "#fff", borderColor: "#dbdad3", borderWidth: 1 },
          ]}
          onPress={google}
        >
          <GoogleMark />
          <Text style={s.text}>
            {busy ? "Signing in…" : "Continue with Google"}
          </Text>
        </Pressable>
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          marginTop: short ? 3 : 12,
        }}
      >
        <Text style={[s.text, { fontSize: 14, color: "#65645f" }]}>
          New to INO?
        </Text>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          style={{ minHeight: 44, justifyContent: "center" }}
          onPress={() => setMode("signUp")}
        >
          <Text
            style={[s.text, { fontSize: 14, textDecorationLine: "underline" }]}
          >
            Create an account
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  button: {
    minHeight: 51,
    borderRadius: 15,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { color: "#1c1c1a", fontFamily: font.medium, fontSize: 16 },
});
