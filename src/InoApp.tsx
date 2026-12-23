import WorkspaceSkeleton from "./WorkspaceSkeleton";
import Pressable from "./SoundPressable";
import { AppState } from "react-native";
import * as Linking from "expo-linking";
import { supabase, cloudConfigured } from "./cloud";
import AuthWelcome from "./AuthWelcome";
import { migrateLocalSession } from "./legacyMigration";
import { completeNativeAuthCallback } from "./googleAuth";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { usePathname, useRouter } from "expo-router";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  FileText,
  House,
  LogOut,
  Menu,
  Moon,
  NotebookPen,
  Settings2,
  Sun,
  Wallet,
  X,
} from "lucide-react-native";
import { useStore } from "./store";
import {
  Attendance,
  Data,
  Journal,
  changeSession,
  clockIn,
  elapsed,
} from "./domain";
import { Button, Logo, font, styles, themes } from "./ui";
import { onStorageChange } from "./persistence";
import Editor, { Dialog } from "./Editor";
import { Context, PageTitle } from "./shared";
import {
  AttendanceScreen,
  ExpensesScreen,
  JournalScreen,
  Overview,
} from "./screens";
import { CalendarScreen, ReportsScreen, SettingsScreen } from "./moreScreens";
const navigation = [
  { path: "/", label: "Overview", mobile: "Home", icon: House },
  { path: "/attendance", label: "Attendance", mobile: "Time", icon: Clock3 },
  { path: "/journal", label: "Journal", mobile: "Journal", icon: NotebookPen },
  { path: "/expenses", label: "Expenses", mobile: "Expenses", icon: Wallet },
  {
    path: "/calendar",
    label: "Calendar",
    mobile: "Calendar",
    icon: CalendarDays,
  },
  { path: "/reports", label: "Reports", mobile: "Reports", icon: FileText },
];
export default function InoApp() {
  const {
      data,
      ready,
      saving,
      error,
      initialize,
      update,
      selectAccount,
      session,
      syncStatus,
      synchronize,
    } = useStore(),
    { width } = useWindowDimensions(),
    desktop = width >= 1050,
    compact = width < 700,
    insets = useSafeAreaInsets(),
    router = useRouter(),
    pathname = usePathname(),
    path =
      Platform.OS === "web"
        ? pathname.replace(/^\/web(?=\/|$)/, "") || "/"
        : pathname,
    t = themes[data.settings.theme],
    s = styles(t);
  const [showWelcome, setShowWelcome] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [now, setNow] = useState(Date.now()),
    [dialog, setDialog] = useState<Dialog>(null),
    [journal, setJournal] = useState<Journal | undefined>(),
    [attendance, setAttendance] = useState<Attendance | undefined>(),
    [toast, setToast] = useState(""),
    [useLocal, setUseLocal] = useState(() => {
      if (Platform.OS !== "web") return false;
      try {
        migrateLocalSession();
        return sessionStorage.getItem("ino-local-workspace") === "true";
      } catch {
        return false;
      }
    });
  useEffect(() => {
    if (supabase) {
      supabase.auth.getSession().then(({ data: { session }, error }) => {
        if (error) useStore.setState({ syncError: error.message });
        selectAccount(session);
      });
    } else initialize();
    const auth = supabase?.auth.onAuthStateChange((event, session) => {
      selectAccount(session);
      if (event === "PASSWORD_RECOVERY") {
        useStore.setState({ recovering: true });
        router.replace(
          (Platform.OS === "web" ? "/web/settings" : "/settings") as any,
        );
      }
    });
    const handleLink = (url: string) => {
      try {
        const code = new URL(url).searchParams.get("code");
        if (code)
          completeNativeAuthCallback(url).catch((error) =>
            setToast(error.message),
          );
      } catch {}
    };
    if (Platform.OS !== "web")
      Linking.getInitialURL().then((url) => {
        if (url) handleLink(url);
      });
    const links = Linking.addEventListener("url", ({ url }) => handleLink(url));
    const unsubscribe = onStorageChange(() => {
      if (!useStore.getState().saving) initialize();
    });
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(interval);
      unsubscribe();
      auth?.data.subscription.unsubscribe();
      links.remove();
    };
  }, []);
  useEffect(() => {
    if (session) {
      setUseLocal(false);
      if (Platform.OS === "web") {
        try {
          sessionStorage.removeItem("ino-local-workspace");
        } catch {}
      }
    }
    setDialog(null);
    setJournal(undefined);
    setAttendance(undefined);
  }, [session?.user.id]);
  useEffect(() => {
    if (!session || !ready) return;
    const timeout = setTimeout(() => synchronize(), 800);
    const interval = setInterval(() => synchronize(), 20000);
    const state = AppState.addEventListener("change", (value) => {
      if (value === "active") synchronize();
    });
    const online = () => synchronize();
    if (Platform.OS === "web") window.addEventListener("online", online);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
      state.remove();
      if (Platform.OS === "web") window.removeEventListener("online", online);
    };
  }, [session?.user.id, ready, data]);
  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(timeout);
  }, [toast]);
  const go = (p: string) =>
      router.push(
        (Platform.OS === "web" ? "/web" + (p === "/" ? "" : p) : p) as any,
      ),
    open = (d: Dialog) => {
      setJournal(undefined);
      setAttendance(undefined);
      setDialog(d);
    };
  const run = async (fn: (d: Data) => Data, message = "") => {
    try {
      await update(fn);
      if (message) setToast(message);
      return true;
    } catch (e) {
      setToast(e instanceof Error ? e.message : String(e));
      return false;
    }
  };
  const remove = (label: string, fn: () => void) => {
    if (Platform.OS === "web") {
      if (window.confirm(`Delete ${label}? This cannot be undone.`)) fn();
    } else
      Alert.alert(`Delete ${label}?`, "This cannot be undone.", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: fn },
      ]);
  };
  const timerAction = (action: "in" | "break" | "resume" | "out") => {
    run(
      (d) => ({
        ...d,
        attendance:
          action === "in"
            ? clockIn(d.attendance)
            : changeSession(d.attendance, action),
      }),
      action === "out" ? "Session saved to attendance." : "",
    );
  };
  const leaveWorkspace = async () => {
    if (leaving || saving) return;
    setLeaving(true);
    try {
      if (session && supabase) {
        const { error } = await supabase.auth.signOut({ scope: "local" });
        if (error) throw error;
      }
      if (Platform.OS === "web") {
        try {
          sessionStorage.removeItem("ino-local-workspace");
        } catch {}
      }
      setUseLocal(false);
      setShowWelcome(true);
      setDialog(null);
      setToast("");
      router.replace((Platform.OS === "web" ? "/web" : "/") as any);
    } catch (error) {
      setToast(error instanceof Error ? error.message : String(error));
    } finally {
      setLeaving(false);
    }
  };
  const total = data.attendance
      .filter((a) => a.end)
      .reduce((n, a) => n + elapsed(a), 0),
    percent = Math.min(
      100,
      (total / 3600000 / data.settings.requiredHours) * 100,
    );
  const nav = (n: (typeof navigation)[number], mobile = false) => {
    const selected = path === n.path;
    return (
      <Pressable
        key={n.path}
        accessibilityRole="button"
        accessibilityLabel={n.label}
        accessibilityState={{ selected }}
        onPress={() => go(n.path)}
        style={({ hovered, pressed }: any) =>
          mobile
            ? [
                s.mobileNavItem,
                {
                  backgroundColor: selected ? t.tint : "transparent",
                  opacity: pressed ? 0.65 : 1,
                },
              ]
            : [
                s.navItem,
                {
                  backgroundColor: selected
                    ? t.text
                    : hovered
                      ? t.surface
                      : "transparent",
                },
              ]
        }
      >
        <n.icon
          color={selected ? (mobile ? t.accent : t.inverse) : t.muted}
          size={mobile ? 20 : 18}
          strokeWidth={selected ? 1.8 : 1.5}
        />
        <Text
          style={{
            color: selected ? (mobile ? t.accent : t.inverse) : t.muted,
            fontSize: mobile ? 11 : 14,
            fontFamily: selected ? font.medium : font.regular,
          }}
        >
          {mobile ? n.mobile : n.label}
        </Text>
        {!mobile && selected && (
          <View
            style={{
              marginLeft: "auto",
              width: 5,
              height: 5,
              borderRadius: 5,
              backgroundColor: t.inverse,
            }}
          />
        )}
      </Pressable>
    );
  };
  if (!ready && !error) return <WorkspaceSkeleton t={t} />;
  if (!ready)
    return (
      <View
        style={[
          s.root,
          { alignItems: "center", justifyContent: "center", gap: 18 },
        ]}
      >
        <Logo color={t.text} size={40} />
        {error ? (
          <>
            <Text style={s.body}>{error}</Text>
            <Button t={t} onPress={initialize}>
              Retry loading
            </Button>
          </>
        ) : (
          <ActivityIndicator color={t.text} />
        )}
      </View>
    );
  if ((cloudConfigured || showWelcome) && !session && !useLocal)
    return (
      <AuthWelcome
        t={t}
        onContinue={() => {
          if (Platform.OS === "web") {
            try {
              sessionStorage.setItem("ino-local-workspace", "true");
            } catch {
              // The current workspace still works when browser storage is blocked.
            }
          }
          setUseLocal(true);
        }}
      />
    );
  return (
    <Context.Provider
      value={{
        data,
        t,
        compact,
        now,
        saving,
        leaving,
        leaveWorkspace,
        open,
        editAttendance: (a) => {
          setJournal(undefined);
          setAttendance(a);
          setDialog("manual");
        },
        edit: (j) => {
          setJournal(j);
          setAttendance(undefined);
          setDialog("journal");
        },
        go,
        run,
        notify: setToast,
        remove,
        timerAction,
      }}
    >
      <View style={[s.root, { paddingTop: insets.top }]}>
        <StatusBar style={data.settings.theme === "dark" ? "light" : "dark"} />
        {desktop && (
          <View
            style={{
              width: 222,
              margin: 14,
              marginRight: 0,
              borderRadius: 27,
              backgroundColor: t.surface,
              borderWidth: 1,
              borderColor: t.border,
              padding: 17,
              paddingTop: 27,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="INO home"
              onPress={() => go("/")}
              style={[s.row, { paddingHorizontal: 10, marginBottom: 38 }]}
            >
              <Logo color={t.text} size={33} />
              <Text
                style={{
                  fontFamily: font.medium,
                  fontSize: 25,
                  letterSpacing: -0.9,
                  color: t.text,
                }}
              >
                INO
              </Text>
            </Pressable>
            <Text style={[s.eyebrow, { paddingLeft: 15, marginBottom: 16 }]}>
              WORKSPACE
            </Text>
            <View style={{ gap: 6 }}>{navigation.map((n) => nav(n))}</View>
            <View style={{ marginTop: "auto" }}>
              <View
                style={{
                  borderWidth: 1,
                  borderColor: t.border,
                  padding: 14,
                  borderRadius: 12,
                  marginBottom: 20,
                }}
              >
                <View style={s.between}>
                  <Text style={[s.small, { fontSize: 10 }]}>
                    A step closer, every day
                  </Text>
                  <ArrowUpRight size={12} color={t.muted} />
                </View>
                <View style={[s.track, { marginVertical: 12 }]}>
                  <View
                    style={{
                      width: `${percent}%`,
                      height: 3,
                      backgroundColor: t.text,
                    }}
                  />
                </View>
                <Text style={s.small}>
                  {Math.floor(percent)}% of your internship
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => go("/settings")}
                style={s.navItem}
              >
                <Settings2 size={18} color={t.muted} />
                <Text style={s.small}>Settings</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => open("setup")}
                style={[
                  s.row,
                  {
                    padding: 12,
                    marginTop: 15,
                    borderTopWidth: 1,
                    borderColor: t.border,
                  },
                ]}
              >
                <View
                  style={{
                    width: 31,
                    height: 31,
                    borderRadius: 30,
                    backgroundColor: t.raised,
                    borderWidth: 1,
                    borderColor: t.border,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={s.small}>
                    {data.settings.name
                      ? data.settings.name
                          .split(" ")
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()
                      : "IN"}
                  </Text>
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[s.body, { fontSize: 11 }]}>
                    {data.settings.name || "Your workspace"}
                  </Text>
                  <Text style={[s.small, { fontSize: 10 }]}>
                    {data.settings.position || "Student intern"}
                  </Text>
                </View>
                <ChevronDown size={12} color={t.muted} />
              </Pressable>
            </View>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <View
            style={{
              minHeight: compact ? 68 : 72,
              backgroundColor: t.bg,
              borderBottomWidth: 0,
              borderColor: t.border,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              paddingHorizontal: compact ? 22 : 32,
            }}
          >
            <View style={s.row}>
              {!desktop && <Logo color={t.text} size={compact ? 32 : 22} />}
              <Text
                style={[
                  s.small,
                  compact && {
                    fontFamily: font.bold,
                    fontSize: 22,
                    color: t.text,
                    letterSpacing: -0.6,
                  },
                ]}
              >
                {desktop ? "Workspace" : "INO"}
              </Text>
              {!compact && <ChevronRight size={11} color={t.muted} />}
              {!compact && (
                <Text style={[s.body, { fontSize: 11 }]}>
                  {navigation.find((n) => n.path === path)?.label ||
                    (path === "/settings" ? "Settings" : "More")}
                </Text>
              )}
            </View>
            <View style={s.row}>
              {!compact && (
                <Text style={[s.small, { fontSize: 10 }]}>
                  {saving
                    ? "Saving…"
                    : session
                      ? {
                          local: "Local",
                          pending: "Changes pending",
                          syncing: "Syncing…",
                          synced: "Synced",
                          offline: "Offline",
                          error: "Sync failed",
                          conflict: "Sync conflict",
                        }[syncStatus]
                      : "Local mode - not signed in"}
                </Text>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  session ? "Sign out" : "Leave local workspace"
                }
                disabled={leaving || saving}
                onPress={leaveWorkspace}
                style={[
                  s.row,
                  {
                    minHeight: 44,
                    minWidth: 44,
                    justifyContent: "center",
                    paddingHorizontal: compact ? 0 : 12,
                    opacity: leaving || saving ? 0.5 : 1,
                  },
                ]}
              >
                <LogOut size={18} color={t.text} />
                {!compact && (
                  <Text style={[s.body, { fontSize: 12 }]}>
                    {leaving
                      ? "Leaving..."
                      : session
                        ? "Sign out"
                        : "Leave local workspace"}
                  </Text>
                )}
              </Pressable>
              {compact && path !== "/settings" && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Open settings"
                  onPress={() => go("/settings")}
                  style={[
                    s.iconButton,
                    {
                      backgroundColor: t.surface,
                      borderRadius: 15,
                      borderWidth: 1,
                      borderColor: t.border,
                    },
                  ]}
                >
                  <Settings2 size={18} color={t.text} />
                </Pressable>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Toggle theme"
                onPress={() =>
                  run((d) => ({
                    ...d,
                    settings: {
                      ...d.settings,
                      theme: d.settings.theme === "dark" ? "light" : "dark",
                    },
                  }))
                }
                style={[
                  s.iconButton,
                  compact && {
                    backgroundColor: t.surface,
                    borderRadius: 15,
                    borderWidth: 1,
                    borderColor: t.border,
                  },
                ]}
              >
                {data.settings.theme === "dark" ? (
                  <Sun size={15} color={t.muted} />
                ) : (
                  <Moon size={15} color={t.muted} />
                )}
              </Pressable>
            </View>
          </View>
          <ScrollView
            contentContainerStyle={{
              padding: compact ? 20 : 32,
              paddingTop: compact ? 8 : 38,
              paddingBottom: 45,
              maxWidth: 1380,
              width: "100%",
              alignSelf: "center",
            }}
            keyboardShouldPersistTaps="handled"
          >
            {path === "/" && <Overview />}
            {path === "/attendance" && <AttendanceScreen />}
            {path === "/journal" && <JournalScreen />}
            {path === "/expenses" && <ExpensesScreen />}
            {path === "/calendar" && <CalendarScreen />}
            {path === "/reports" && <ReportsScreen />}
            {path === "/settings" && <SettingsScreen />}
            {path === "/more" && (
              <>
                <PageTitle
                  title="The rest of your workspace."
                  subtitle="Expenses, reports, and your notebook preferences."
                />
                {navigation
                  .filter((n) => ["/expenses", "/reports"].includes(n.path))
                  .map((n) => nav(n))}
                <Button
                  t={t}
                  kind="outline"
                  icon={Settings2}
                  onPress={() => go("/settings")}
                >
                  Settings
                </Button>
              </>
            )}
            <View
              style={[
                s.between,
                {
                  borderTopWidth: 1,
                  borderColor: t.border,
                  marginTop: 34,
                  paddingTop: 22,
                },
              ]}
            >
              <Text style={[s.small, { fontSize: 10 }]}>
                Track your time. Document your journey.
              </Text>
              {!compact && (
                <View style={s.row}>
                  <Logo color={t.muted} size={14} />
                  <Text style={[s.small, { fontSize: 10 }]}>
                    Made for the days that shape you.
                  </Text>
                </View>
              )}
            </View>
          </ScrollView>
          {!desktop && (
            <View
              style={{
                flexDirection: "row",
                borderTopWidth: 1,
                borderColor: t.border,
                backgroundColor: t.surface,
                marginHorizontal: 0,
                marginBottom: 0,
                paddingHorizontal: 10,
                borderWidth: 0,
                borderRadius: 0,
                paddingTop: 8,
                paddingBottom: Math.max(insets.bottom, 8),
              }}
            >
              {navigation
                .filter((n) =>
                  ["/", "/attendance", "/journal", "/calendar"].includes(
                    n.path,
                  ),
                )
                .map((n) => nav(n, true))}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="More workspace tools"
                accessibilityState={{
                  selected: [
                    "/more",
                    "/expenses",
                    "/reports",
                    "/settings",
                  ].includes(path),
                }}
                onPress={() => go("/more")}
                style={s.mobileNavItem}
              >
                <Menu
                  color={
                    ["/more", "/expenses", "/reports", "/settings"].includes(
                      path,
                    )
                      ? t.text
                      : t.muted
                  }
                  size={20}
                />
                <Text style={[s.small, { fontSize: 10 }]}>More</Text>
              </Pressable>
            </View>
          )}
        </View>
        {toast ? (
          <View
            accessibilityLiveRegion="polite"
            style={{
              position: "absolute",
              bottom: 100,
              left: "10%",
              right: "10%",
              maxWidth: 600,
              backgroundColor: t.raised,
              borderWidth: 1,
              borderColor: t.border,
              padding: 12,
              borderRadius: 12,
              flexDirection: "row",
              gap: 12,
              alignItems: "center",
            }}
          >
            <Check color={t.text} size={15} />
            <Text style={[s.body, { flex: 1, fontSize: 12 }]}>{toast}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss message"
              onPress={() => setToast("")}
              style={s.iconButton}
            >
              <X size={15} color={t.muted} />
            </Pressable>
          </View>
        ) : null}
        <Editor
          key={`${dialog}-${journal?.id}-${attendance?.id}`}
          attendance={attendance}
          onDraft={async (draft) => {
            await update((d) => ({
              ...d,
              drafts: { ...d.drafts, [journal?.id || "new"]: draft },
            }));
          }}
          mode={dialog}
          journal={journal}
          data={data}
          t={t}
          saving={saving}
          onClose={() => setDialog(null)}
          onSave={async (fn) => {
            const ok = await run(fn, "Saved on this device.");
            if (ok) setDialog(null);
            return ok;
          }}
          onDelete={
            journal
              ? () =>
                  remove("this journal entry", () => {
                    run(
                      (d) => ({
                        ...d,
                        journals: d.journals.filter((j) => j.id !== journal.id),
                        drafts: Object.fromEntries(
                          Object.entries(d.drafts).filter(
                            ([key]) => key !== journal.id,
                          ),
                        ),
                      }),
                      "Entry deleted.",
                    );
                    setDialog(null);
                  })
              : undefined
          }
        />
      </View>
    </Context.Provider>
  );
}
