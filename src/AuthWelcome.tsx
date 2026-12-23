import React, { useState } from "react";
import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { ArrowLeft, ArrowRight, NotebookPen } from "lucide-react-native";
import CloudAccount from "./CloudAccount";
import InoMascot from "./InoMascot";
import Pressable from "./SoundPressable";
import { Button, Logo, Theme, font } from "./ui";

export default function AuthWelcome({
  t,
  onContinue,
}: {
  t: Theme;
  onContinue: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [signIn, setSignIn] = useState(false);
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: t.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar
        style={signIn ? (t.bg === "#101010" ? "light" : "dark") : "light"}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {signIn ? (
          <View
            style={{
              paddingHorizontal: 24,
              paddingTop: insets.top + 18,
              paddingBottom: Math.max(insets.bottom, 25),
              width: "100%",
              maxWidth: 500,
              alignSelf: "center",
              flexGrow: 1,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to welcome"
              onPress={() => setSignIn(false)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                minHeight: 44,
                marginBottom: 15,
              }}
            >
              <ArrowLeft size={20} color={t.text} />
              <Text
                style={{ fontFamily: font.medium, fontSize: 14, color: t.text }}
              >
                Back
              </Text>
            </Pressable>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 9,
                marginBottom: 25,
              }}
            >
              <Logo size={35} />
              <Text
                style={{ fontFamily: font.bold, fontSize: 25, color: t.text }}
              >
                INO
              </Text>
            </View>
            <CloudAccount t={t} welcome />
            <View style={{ marginTop: 20 }}>
              <Button t={t} kind="outline" onPress={onContinue}>
                Continue on this device
              </Button>
            </View>
            <Text
              style={{
                fontFamily: font.regular,
                fontSize: 11,
                lineHeight: 19,
                color: t.muted,
                textAlign: "center",
                marginTop: 15,
              }}
            >
              Sign-in is optional. Your local notebook stays on this device.
            </Text>
          </View>
        ) : (
          <ImageBackground
            source={require("../assets/ino-midnight-study.png")}
            style={{ flexGrow: 1, minHeight: 700 }}
            resizeMode="cover"
          >
            <View
              style={{
                flexGrow: 1,
                backgroundColor: "#0000004d",
                paddingTop: insets.top + 23,
                paddingHorizontal: 25,
                paddingBottom: Math.max(insets.bottom, 24),
              }}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 9 }}
              >
                <Logo size={34} />
                <Text
                  style={{ color: "#fff", fontFamily: font.bold, fontSize: 24 }}
                >
                  INO
                </Text>
                <Text
                  style={{
                    fontFamily: font.medium,
                    color: "#eee",
                    fontSize: 9,
                    letterSpacing: 1.5,
                    marginLeft: "auto",
                  }}
                >
                  YOUR NEXT CHAPTER
                </Text>
              </View>
              <View
                style={{
                  flex: 1,
                  minHeight: 380,
                  justifyContent: "center",
                  alignItems: "center",
                  paddingVertical: 24,
                }}
              >
                <InoMascot size={230} />
                <Text
                  style={{
                    fontFamily: font.bold,
                    fontSize: 35,
                    lineHeight: 40,
                    letterSpacing: -1,
                    color: "#fff",
                    textAlign: "center",
                    marginTop: 18,
                  }}
                >
                  The days that{"\n"}shape you.
                </Text>
                <Text
                  style={{
                    fontFamily: font.regular,
                    fontSize: 14,
                    lineHeight: 23,
                    color: "#eee",
                    textAlign: "center",
                    marginTop: 15,
                    maxWidth: 290,
                  }}
                >
                  Keep your hours, your lessons, and your little wins in one
                  notebook.
                </Text>
              </View>
              <View
                style={{
                  width: "100%",
                  maxWidth: 450,
                  alignSelf: "center",
                  gap: 12,
                  padding: 18,
                  borderRadius: 25,
                  backgroundColor: "#111111e8",
                  borderWidth: 1,
                  borderColor: "#ffffff26",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 4,
                  }}
                >
                  <NotebookPen size={15} color="#ddd" />
                  <Text
                    style={{
                      fontFamily: font.regular,
                      fontSize: 11,
                      color: "#ddd",
                    }}
                  >
                    Internship Notebook & Organizer
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setSignIn(true)}
                  style={({ pressed }: any) => ({
                    minHeight: 52,
                    borderRadius: 15,
                    backgroundColor: "#fff",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "row",
                    gap: 10,
                    opacity: pressed ? 0.8 : 1,
                  })}
                >
                  <Text
                    style={{
                      fontFamily: font.bold,
                      fontSize: 14,
                      color: "#171717",
                    }}
                  >
                    Sign in or create an account
                  </Text>
                  <ArrowRight size={18} color="#171717" />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={onContinue}
                  style={({ pressed }: any) => ({
                    minHeight: 50,
                    borderRadius: 15,
                    borderWidth: 1,
                    borderColor: "#ffffff55",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: pressed ? 0.7 : 1,
                  })}
                >
                  <Text
                    style={{
                      fontFamily: font.medium,
                      fontSize: 14,
                      color: "#fff",
                    }}
                  >
                    Continue on this device
                  </Text>
                </Pressable>
                <Text
                  style={{
                    fontFamily: font.regular,
                    fontSize: 10,
                    lineHeight: 17,
                    color: "#ccc",
                    textAlign: "center",
                  }}
                >
                  Start locally. Sign in whenever you want to sync.
                </Text>
              </View>
            </View>
          </ImageBackground>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
