import React, { useEffect, useState } from "react";
import { ActivityIndicator, Text, TextInput, View } from "react-native";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  Check,
} from "lucide-react-native";
import Pressable from "./SoundPressable";
import { Theme, font } from "./ui";
import GoogleMark from "./GoogleMark";

type Mode = "signIn" | "signUp" | "reset";
export default function AuthForm({
  t,
  welcome,
  mode,
  recovering,
  email,
  password,
  working,
  fullName,
  confirmPassword,
  errors,
  setFullName,
  setConfirmPassword,
  setEmail,
  setPassword,
  submit,
  google,
  changeMode,
}: {
  t: Theme;
  welcome: boolean;
  mode: Mode;
  recovering: boolean;
  email: string;
  password: string;
  working: boolean;
  fullName: string;
  confirmPassword: string;
  errors: Partial<Record<"name" | "email" | "password" | "confirm", string>>;
  setFullName: (value: string) => void;
  setConfirmPassword: (value: string) => void;
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
  submit: () => void;
  google: () => void;
  changeMode: (mode: Mode) => void;
}) {
  const [visible, setVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [focus, setFocus] = useState("");
  useEffect(() => {
    setVisible(false);
    setConfirmVisible(false);
  }, [mode, recovering]);
  const errorText = (key: keyof typeof errors) =>
    errors[key] ? (
      <Text
        accessibilityLiveRegion="polite"
        style={{
          color: t.text,
          fontFamily: font.medium,
          fontSize: 12,
          lineHeight: 18,
        }}
      >
        {errors[key]}
      </Text>
    ) : null;
  const label = {
    color: t.text,
    fontFamily: font.medium,
    fontSize: 13,
    fontWeight: "500" as const,
  };
  const link = { color: t.accent, fontFamily: font.medium, fontSize: 13 };
  const input = {
    flex: 1,
    minWidth: 0,
    color: t.text,
    fontFamily: font.regular,
    fontSize: 16,
    paddingVertical: 17,
    paddingHorizontal: 0,
  };
  const field = (name: string) => ({
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: focus === name ? t.accent : t.border,
    borderRadius: 15,
    backgroundColor: t.surface,
  });
  return (
    <View>
      <Text
        accessibilityRole="header"
        style={{
          fontFamily: font.regular,
          fontWeight: "600",
          fontSize: welcome ? 34 : 25,
          letterSpacing: -1.3,
          color: t.text,
        }}
      >
        {recovering
          ? "A fresh start."
          : mode === "reset"
            ? "Forgot your password?"
            : mode === "signUp"
              ? "Create your INO account."
              : "Welcome back."}
      </Text>
      <Text
        style={{
          fontFamily: font.regular,
          fontSize: 15,
          lineHeight: 23,
          color: t.muted,
          marginTop: 9,
          marginBottom: 28,
        }}
      >
        {recovering
          ? "Choose a new password for your account."
          : mode === "reset"
            ? "We’ll email you a link to reset it."
            : mode === "signUp"
              ? "Your own notebook, ready to follow you across devices."
              : "Sign in to your personal internship workspace."}
      </Text>
      {!recovering && mode !== "reset" && (
        <>
          <Pressable
            accessibilityRole="button"
            disabled={working}
            onPress={google}
            style={({ pressed, hovered }: any) => ({
              minHeight: 54,
              borderRadius: 15,
              borderWidth: 1,
              borderColor: t.border,
              backgroundColor: hovered ? t.raised : t.surface,
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              gap: 12,
              opacity: working ? 0.5 : pressed ? 0.75 : 1,
            })}
          >
            <GoogleMark />
            <Text
              style={{
                fontFamily: font.medium,
                color: t.text,
                fontSize: 15,
                fontWeight: "500",
              }}
            >
              Continue with Google
            </Text>
          </Pressable>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
              marginVertical: 22,
            }}
          >
            <View style={{ height: 1, backgroundColor: t.border, flex: 1 }} />
            <Text
              style={{ fontFamily: font.regular, color: t.muted, fontSize: 12 }}
            >
              or continue with email
            </Text>
            <View style={{ height: 1, backgroundColor: t.border, flex: 1 }} />
          </View>
        </>
      )}
      {mode === "signUp" && !recovering && (
        <View style={{ gap: 9, marginBottom: 20 }}>
          <Text style={label}>Full name</Text>
          <View style={field("name")}>
            <UserRound size={18} color={t.muted} strokeWidth={1.5} />
            <TextInput
              accessibilityLabel="Full name"
              aria-invalid={Boolean(errors.name)}
              value={fullName}
              onChangeText={setFullName}
              placeholder="Your full name"
              placeholderTextColor={t.muted}
              autoComplete="name"
              autoCapitalize="words"
              maxLength={80}
              editable={!working}
              onFocus={() => setFocus("name")}
              onBlur={() => setFocus("")}
              style={input}
              returnKeyType="next"
            />
          </View>
          {errorText("name")}
        </View>
      )}
      {!recovering && (
        <View style={{ gap: 9, marginBottom: 20 }}>
          <Text style={label}>Email address</Text>
          <View style={field("email")}>
            <Mail size={18} color={t.muted} strokeWidth={1.5} />
            <TextInput
              accessibilityLabel="Email address"
              aria-invalid={Boolean(errors.email)}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={t.muted}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              editable={!working}
              onFocus={() => setFocus("email")}
              onBlur={() => setFocus("")}
              style={input}
              returnKeyType="next"
            />
          </View>
          {errorText("email")}
        </View>
      )}
      {(mode !== "reset" || recovering) && (
        <View style={{ gap: 9, marginBottom: 24 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              minHeight: 28,
            }}
          >
            <Text style={label}>
              {recovering ? "New password" : "Password"}
            </Text>
            {mode === "signIn" && !recovering && (
              <Pressable
                accessibilityRole="button"
                disabled={working}
                onPress={() => changeMode("reset")}
                style={{
                  minHeight: 44,
                  justifyContent: "center",
                  marginVertical: -8,
                }}
              >
                <Text style={link}>Forgot password?</Text>
              </Pressable>
            )}
          </View>
          <View style={field("password")}>
            <LockKeyhole size={18} color={t.muted} strokeWidth={1.5} />
            <TextInput
              accessibilityLabel={recovering ? "New password" : "Password"}
              aria-invalid={Boolean(errors.password)}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!visible}
              placeholder={
                mode === "signUp" || recovering
                  ? "At least 8 characters"
                  : "Enter your password"
              }
              placeholderTextColor={t.muted}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete={
                mode === "signUp" || recovering
                  ? "new-password"
                  : "current-password"
              }
              editable={!working}
              onFocus={() => setFocus("password")}
              onBlur={() => setFocus("")}
              returnKeyType={mode === "signUp" ? "next" : "go"}
              onSubmitEditing={() => {
                if (!working && mode !== "signUp") submit();
              }}
              style={input}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={visible ? "Hide password" : "Show password"}
              onPress={() => setVisible(!visible)}
              style={{
                minWidth: 44,
                minHeight: 48,
                alignItems: "center",
                justifyContent: "center",
                marginRight: -10,
              }}
            >
              {visible ? (
                <EyeOff size={18} color={t.muted} />
              ) : (
                <Eye size={18} color={t.muted} />
              )}
            </Pressable>
          </View>
        </View>
      )}
      {mode === "signUp" && !recovering && (
        <View style={{ gap: 9, marginTop: -10, marginBottom: 24 }}>
          <View
            style={{
              flexDirection: "row",
              gap: 6,
              alignItems: "center",
              marginBottom: 7,
            }}
          >
            <Check size={13} color={password.length >= 8 ? t.text : t.muted} />
            <Text
              style={{ fontFamily: font.regular, fontSize: 12, color: t.muted }}
            >
              Use at least 8 characters.
            </Text>
          </View>
          {errorText("password")}
          <Text style={label}>Confirm password</Text>
          <View style={field("confirm")}>
            <LockKeyhole size={18} color={t.muted} strokeWidth={1.5} />
            <TextInput
              accessibilityLabel="Confirm password"
              aria-invalid={Boolean(errors.confirm)}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!confirmVisible}
              placeholder="Enter your password again"
              placeholderTextColor={t.muted}
              autoComplete="new-password"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!working}
              onFocus={() => setFocus("confirm")}
              onBlur={() => setFocus("")}
              style={input}
              returnKeyType="go"
              onSubmitEditing={() => {
                if (!working) submit();
              }}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                confirmVisible
                  ? "Hide confirmation password"
                  : "Show confirmation password"
              }
              onPress={() => setConfirmVisible(!confirmVisible)}
              style={{
                minWidth: 44,
                minHeight: 48,
                alignItems: "center",
                justifyContent: "center",
                marginRight: -10,
              }}
            >
              {confirmVisible ? (
                <EyeOff size={18} color={t.muted} />
              ) : (
                <Eye size={18} color={t.muted} />
              )}
            </Pressable>
          </View>
          {errorText("confirm")}
          <Text
            style={{
              fontFamily: font.regular,
              fontSize: 11,
              lineHeight: 18,
              color: t.muted,
              marginTop: 4,
            }}
          >
            We'll send a confirmation link to your email if verification is
            required.
          </Text>
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        disabled={working}
        onPress={submit}
        style={({ pressed, hovered }: any) => ({
          minHeight: 54,
          borderRadius: 15,
          backgroundColor: t.action,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          opacity: working ? 0.5 : pressed ? 0.8 : hovered ? 0.9 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        })}
      >
        <Text
          style={{
            color: t.inverse,
            fontFamily: font.medium,
            fontWeight: "600",
            fontSize: 15,
          }}
        >
          {working
            ? "Please wait…"
            : recovering
              ? "Update password"
              : mode === "signIn"
                ? "Sign in"
                : mode === "signUp"
                  ? "Create account"
                  : "Send reset link"}
        </Text>
        {working && <ActivityIndicator size="small" color={t.inverse} />}
        {!working && (
          <ArrowRight size={18} color={t.inverse} strokeWidth={1.8} />
        )}
      </Pressable>
      {!recovering && (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 16,
            gap: 5,
          }}
        >
          {(mode === "signIn" || mode === "signUp") && (
            <Text
              style={{ color: t.muted, fontSize: 13, fontFamily: font.regular }}
            >
              {mode === "signUp" ? "Already have an account?" : "New to INO?"}
            </Text>
          )}
          <Pressable
            accessibilityRole="button"
            disabled={working}
            onPress={() => changeMode(mode === "signIn" ? "signUp" : "signIn")}
            style={{
              minHeight: 44,
              justifyContent: "center",
              paddingHorizontal: 3,
            }}
          >
            <Text style={[link, { fontWeight: "600" }]}>
              {mode === "signIn" ? "Create an account" : "Back to sign in"}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
