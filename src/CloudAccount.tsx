import React, { useEffect, useState } from "react";
import { Alert, Platform, Text, View } from "react-native";
import * as Linking from "expo-linking";
import {
  Cloud,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Upload,
  MailCheck,
} from "lucide-react-native";
import { supabase, cloudConfigured } from "./cloud";
import { useStore } from "./store";
import { Button, Heading, Theme, styles, font } from "./ui";
import { exportData } from "./exports";
import AuthForm from "./AuthForm";
import { readOAuthRedirectError, signInWithGoogle } from "./googleAuth";
export default function CloudAccount({
  t,
  welcome = false,
  initialMode = "signIn",
}: {
  t: Theme;
  welcome?: boolean;
  initialMode?: "signIn" | "signUp";
}) {
  const {
      session,
      syncStatus,
      syncError,
      synchronize,
      resolveConflict,
      importGuest,
      data,
      conflict,
      recovering,
    } = useStore(),
    s = styles(t);
  const [mode, setMode] = useState<"signIn" | "signUp" | "reset">(initialMode),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [message, setMessage] = useState(""),
    [working, setWorking] = useState(false),
    [fullName, setFullName] = useState(""),
    [confirmPassword, setConfirmPassword] = useState(""),
    [confirmationEmail, setConfirmationEmail] = useState(""),
    [errors, setErrors] = useState<
      Partial<Record<"name" | "email" | "password" | "confirm", string>>
    >({});
  useEffect(() => {
    const redirectError = readOAuthRedirectError();
    if (redirectError) setMessage(redirectError);
  }, []);
  const perform = async (fn: () => Promise<void>) => {
    if (working) return;
    setWorking(true);
    setMessage("");
    try {
      await fn();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setWorking(false);
    }
  };
  const submit = () => {
    if (working) return;
    if (mode === "signUp" && !recovering) {
      const next: typeof errors = {};
      if (fullName.trim().length < 2)
        next.name = "Enter your name (at least 2 characters).";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
        next.email = "Enter a valid email address.";
      if (password.length < 8)
        next.password = "Use at least 8 characters for your password.";
      if (!confirmPassword) next.confirm = "Please confirm your password.";
      else if (password !== confirmPassword)
        next.confirm = "Your passwords do not match.";
      setErrors(next);
      if (Object.keys(next).length) {
        setMessage("");
        return;
      }
    }
    void perform(async () => {
      if (!supabase) return;
      if (recovering) {
        if (password.length < 8)
          throw new Error("Use at least 8 characters for your new password.");
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        useStore.setState({ recovering: false });
        setPassword("");
        setMessage("Your password was updated.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
        throw new Error("Enter a valid email address.");
      const redirectTo =
        Platform.OS === "web"
          ? `${window.location.origin}/settings`
          : Linking.createURL("settings");
      if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo },
        );
        if (error) throw error;
        setMessage("Check your email for a password reset link.");
        return;
      }
      if (password.length < 8)
        throw new Error("Use a password with at least 8 characters.");
      if (mode === "signIn") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: redirectTo,
            data: { full_name: fullName.trim(), ino_tutorial: 1 },
          },
        });
        if (error) throw error;
        if (!data.session) setConfirmationEmail(email.trim());
      }
      setPassword("");
      setConfirmPassword("");
    });
  };
  const resolve = (choice: "cloud" | "device") => {
    const apply = () =>
      perform(async () => {
        await exportData(
          choice === "cloud" ? data : (conflict?.data ?? data),
          "json",
        );
        await resolveConflict(choice);
      });
    const warning =
      choice === "cloud"
        ? "Replace this device’s records with the cloud version? A backup of this device will download first."
        : "Replace the cloud records with this device’s version? A backup of the reviewed cloud version will download first.";
    if (Platform.OS === "web") {
      if (window.confirm(warning)) apply();
    } else
      Alert.alert("Resolve synchronization conflict", warning, [
        { text: "Cancel", style: "cancel" },
        { text: "Continue", onPress: apply },
      ]);
  };
  return (
    <View
      style={
        welcome
          ? { width: "100%" }
          : [s.panel, { marginTop: 24, maxWidth: 780 }]
      }
    >
      {!welcome && (
        <Heading
          t={t}
          title="Cloud account"
          right={<Cloud size={18} color={t.muted} />}
        />
      )}
      {!cloudConfigured ? (
        <Text style={[s.small, { lineHeight: 21 }]}>
          Cloud setup is pending. Your records remain safely on this device
          until a cloud connection is configured.
        </Text>
      ) : session && !recovering ? (
        <>
          <View style={s.row}>
            <ShieldCheck size={17} color={t.muted} />
            <Text style={s.body}>{session.user.email}</Text>
          </View>
          <Text style={[s.small, { lineHeight: 21, marginTop: 15 }]}>
            {syncStatus === "synced"
              ? "Up to date across your devices."
              : syncStatus === "syncing"
                ? "Synchronizing your records…"
                : syncStatus === "pending"
                  ? "Changes are waiting to synchronize."
                  : syncStatus === "offline"
                    ? "Offline. Changes will synchronize when you reconnect."
                    : syncStatus === "conflict"
                      ? "Both versions have changes. Review which records to keep."
                      : "Synchronization needs attention."}
          </Text>
          {syncError ? (
            <Text style={[s.small, { lineHeight: 21, marginTop: 10 }]}>
              {syncError}
            </Text>
          ) : null}
          <View style={[s.row, { flexWrap: "wrap", marginTop: 20 }]}>
            {syncStatus === "conflict" ? (
              <>
                <Button
                  t={t}
                  kind="outline"
                  disabled={working}
                  onPress={() => resolve("cloud")}
                >
                  Keep cloud version
                </Button>
                <Button
                  t={t}
                  kind="outline"
                  disabled={working}
                  onPress={() => resolve("device")}
                >
                  Keep this device
                </Button>
              </>
            ) : (
              <Button
                t={t}
                kind="outline"
                icon={RefreshCw}
                disabled={working || syncStatus === "syncing"}
                onPress={() => synchronize()}
              >
                Sync now
              </Button>
            )}
            <Button
              t={t}
              kind="outline"
              icon={Upload}
              disabled={working}
              onPress={() =>
                perform(async () => {
                  await importGuest();
                  await synchronize();
                  setMessage("Local records imported into this account.");
                })
              }
            >
              Import local records
            </Button>
            <Button
              t={t}
              kind="quiet"
              icon={LogOut}
              disabled={working}
              onPress={() =>
                perform(async () => {
                  const { error } = await supabase!.auth.signOut({
                    scope: "local",
                  });
                  if (error) throw error;
                })
              }
            >
              Sign out
            </Button>
          </View>
          <Text style={[s.small, { marginTop: 16, lineHeight: 20 }]}>
            Each account has its own offline cache. Signing out keeps
            unsynchronized records on this device.
          </Text>
        </>
      ) : confirmationEmail ? (
        <View style={{ gap: 16 }}>
          <View
            style={{
              height: 60,
              width: 60,
              borderRadius: 20,
              backgroundColor: t.tint,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <MailCheck size={29} color={t.text} />
          </View>
          <Text
            accessibilityRole="header"
            style={{ fontFamily: font.bold, fontSize: 28, color: t.text }}
          >
            Check your email.
          </Text>
          <Text style={[s.body, { lineHeight: 24 }]}>
            Look for an INO confirmation link at {confirmationEmail}. Open it to
            verify your email, then return to sign in.
          </Text>
          <Text style={[s.small, { lineHeight: 21 }]}>
            If it does not arrive, check spam and make sure the address is
            correct.
          </Text>
          <Button
            t={t}
            onPress={() => {
              setConfirmationEmail("");
              setMode("signIn");
              setMessage("");
            }}
          >
            Back to sign in
          </Button>
          <Button
            t={t}
            kind="quiet"
            onPress={() => {
              setConfirmationEmail("");
              setMode("signUp");
              setErrors({});
            }}
          >
            Use a different email
          </Button>
        </View>
      ) : (
        <AuthForm
          t={t}
          welcome={welcome}
          mode={mode}
          recovering={recovering}
          email={email}
          password={password}
          working={working}
          fullName={fullName}
          confirmPassword={confirmPassword}
          errors={errors}
          setFullName={(value) => {
            setFullName(value);
            setErrors((current) => ({ ...current, name: undefined }));
          }}
          setConfirmPassword={(value) => {
            setConfirmPassword(value);
            setErrors((current) => ({ ...current, confirm: undefined }));
          }}
          setEmail={(value) => {
            setEmail(value);
            setErrors((current) => ({ ...current, email: undefined }));
          }}
          setPassword={(value) => {
            setPassword(value);
            setErrors((current) => ({
              ...current,
              password: undefined,
              confirm: undefined,
            }));
          }}
          submit={submit}
          google={() => perform(signInWithGoogle)}
          changeMode={(next) => {
            setMode(next);
            setErrors({});
            setConfirmPassword("");
            setConfirmationEmail("");
            setMessage("");
            setPassword("");
          }}
        />
      )}
      {message ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[s.body, { marginTop: 18, lineHeight: 22 }]}
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}
