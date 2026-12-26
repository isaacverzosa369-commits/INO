import GettingStarted, { FirstRunTutorial } from "./GettingStarted";
import { useThemeTransition } from "./useThemeTransition";
import Svg, { Path } from "react-native-svg";
import WorkspaceSkeleton from "./WorkspaceSkeleton";
import Pressable from "./SoundPressable";
import { AppState, Modal } from "react-native";
import * as Linking from "expo-linking";
import { supabase, cloudConfigured } from "./cloud";
import AuthWelcome from "./AuthWelcome";
import { migrateLocalSession } from "./legacyMigration";
import { completeNativeAuthCallback } from "./googleAuth";
import React, { useEffect, useState } from "react";
import Animated, {
  Easing,
  LinearTransition,
  ReduceMotion,
} from "react-native-reanimated";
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
  UserRound,
  Pencil,
  Moon,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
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
const sidebarTransition = LinearTransition.duration(240)
  .easing(Easing.bezier(0.23, 1, 0.32, 1))
  .reduceMotion(ReduceMotion.System);
function usesFloatingNavigation() {
  if (Platform.OS !== "web") return true;
  if (typeof window === "undefined") return false;
  const { userAgent, maxTouchPoints } = window.navigator;
  // iPadOS can identify itself as macOS when requesting a desktop site.
  return (
    /Android|iPhone|iPad|iPod|Mobile/i.test(userAgent) ||
    (/Macintosh/i.test(userAgent) && maxTouchPoints > 1) ||
    (maxTouchPoints > 0 &&
      window.matchMedia("(pointer: coarse)").matches &&
      !/Windows NT/.test(userAgent))
  );
}
export default function InoApp() {
  const [tourPath, setTourPath] = useState<string | null>(null);
  const [manual, setManual] = useState(false);
  const tutorialTarget = React.useRef<React.ComponentRef<typeof View>>(null);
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
    floating = usesFloatingNavigation(),
    desktop = !floating && width >= 1050,
    compact = width < 700,
    insets = useSafeAreaInsets(),
    router = useRouter(),
    pathname = usePathname(),
    path =
      tourPath ??
      (Platform.OS === "web"
        ? pathname.replace(/^\/web(?=\/|$)/, "") || "/"
        : pathname),
    t = themes[data.settings.theme],
    s = styles(t);
  const [quickAdd, setQuickAdd] = useState(false);
  const { transition, overlay } = useThemeTransition();
  const dockBottom = Math.max(18, insets.bottom + 6);
  const dockInset = width < 360 ? 10 : 18;
  const dockWidth = Math.min(width, 480) - 2 * dockInset;
  const mid = dockWidth / 2;
  const dockShape = `M33 0.5 H${mid - 55} C${mid - 30} 0.5 ${mid - 39} 35 ${mid} 35 S${mid + 30} 0.5 ${mid + 55} 0.5 H${dockWidth - 33} a32.5 32.5 0 0 1 0 65 H33 a32.5 32.5 0 0 1 0 -65 Z`;
  const profileActive = path === "/profile" || path === "/more";
  const profileName =
    data.settings.name.trim() || session?.user.user_metadata?.full_name;
  const displayName = typeof profileName === "string" ? profileName.trim() : "";
  const [showWelcome, setShowWelcome] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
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
  const setTheme = (theme: Data["settings"]["theme"]) => {
    if (theme === data.settings.theme) return;
    void transition(() =>
      run((d) => ({ ...d, settings: { ...d.settings, theme } })),
    );
  };
  const mobileTabStyle = ({
    hovered,
    pressed,
  }: {
    hovered?: boolean;
    pressed: boolean;
  }) => [
    s.mobileNavItem,
    {
      opacity: pressed ? 0.7 : 1,
      transform: [{ translateY: floating && hovered && !pressed ? -3 : 0 }],
    },
  ];
  const nav = (n: (typeof navigation)[number], mobile = false) => {
    const selected = path === n.path;
    return (
      <Pressable
        key={n.path}
        accessibilityRole="button"
        accessibilityLabel={n.label}
        {...(Platform.OS === "web" ? { title: n.label } : {})}
        accessibilityState={{ selected }}
        onPress={() => go(n.path)}
        style={({ hovered, pressed }: any) =>
          mobile
            ? mobileTabStyle({ hovered, pressed })
            : [
                s.navItem,
                {
                  justifyContent: sidebarCollapsed ? "center" : undefined,
                  paddingHorizontal: sidebarCollapsed ? 0 : 14,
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
          color={selected ? (mobile ? t.text : t.inverse) : t.muted}
          size={mobile ? 22 : 18}
          strokeWidth={selected ? (mobile ? 2.3 : 1.8) : 1.5}
        />
        {(mobile || !sidebarCollapsed) && (
          <Text
            style={{
              color: selected ? (mobile ? t.text : t.inverse) : t.muted,
              fontSize: mobile ? 11 : 14,
              fontFamily: selected ? font.medium : font.regular,
            }}
          >
            {mobile ? n.mobile : n.label}
          </Text>
        )}
        {!mobile && !sidebarCollapsed && selected && (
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
        tourPath,
        setTourPath,
        tutorialTarget,
        startTutorial: () => setManual(true),
        setTheme,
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
          <Animated.View
            layout={sidebarTransition}
            testID="workspace-sidebar"
            style={{
              width: sidebarCollapsed ? 76 : 222,
              borderRightWidth: 1,
              backgroundColor: t.surface,
              borderColor: t.border,
              padding: sidebarCollapsed ? 10 : 17,
              paddingTop: 27,
            }}
          >
            <View
              style={{
                flexDirection: sidebarCollapsed ? "column" : "row",
                alignItems: "center",
                marginBottom: 24,
                gap: 8,
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="INO home"
                onPress={() => go("/")}
                style={[
                  s.row,
                  {
                    paddingHorizontal: sidebarCollapsed ? 0 : 10,
                    flex: sidebarCollapsed ? undefined : 1,
                  },
                ]}
              >
                <Logo color={t.text} size={33} />
                {!sidebarCollapsed && (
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
                )}
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
                }
                accessibilityState={{ expanded: !sidebarCollapsed }}
                aria-expanded={!sidebarCollapsed}
                {...(Platform.OS === "web"
                  ? {
                      title: sidebarCollapsed
                        ? "Expand sidebar"
                        : "Collapse sidebar",
                    }
                  : {})}
                onPress={() => setSidebarCollapsed((collapsed) => !collapsed)}
                hitSlop={6}
                style={({ hovered, pressed }: any) => ({
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: hovered ? t.raised : "transparent",
                  opacity: pressed ? 0.65 : 1,
                  transform: [{ scale: pressed ? 0.94 : 1 }],
                })}
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen size={18} color={t.muted} />
                ) : (
                  <PanelLeftClose size={18} color={t.muted} />
                )}
              </Pressable>
            </View>
            {!sidebarCollapsed && (
              <Text style={[s.eyebrow, { paddingLeft: 15, marginBottom: 16 }]}>
                WORKSPACE
              </Text>
            )}
            <View style={{ gap: 6 }}>{navigation.map((n) => nav(n))}</View>
            <View style={{ marginTop: "auto" }}>
              {!sidebarCollapsed && (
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
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Settings"
                {...(Platform.OS === "web" ? { title: "Settings" } : {})}
                onPress={() => go("/settings")}
                style={[
                  s.navItem,
                  sidebarCollapsed && {
                    justifyContent: "center",
                    paddingHorizontal: 0,
                  },
                ]}
              >
                <Settings2 size={18} color={t.muted} />
                {!sidebarCollapsed && <Text style={s.small}>Settings</Text>}
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Workspace profile"
                {...(Platform.OS === "web"
                  ? { title: "Workspace profile" }
                  : {})}
                onPress={() => open("setup")}
                style={[
                  s.row,
                  {
                    padding: sidebarCollapsed ? 0 : 12,
                    paddingVertical: 12,
                    justifyContent: sidebarCollapsed ? "center" : undefined,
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
                {!sidebarCollapsed && (
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={[s.body, { fontSize: 11 }]}>
                      {data.settings.name || "Your workspace"}
                    </Text>
                    <Text style={[s.small, { fontSize: 10 }]}>
                      {data.settings.position || "Student intern"}
                    </Text>
                  </View>
                )}
                {!sidebarCollapsed && <ChevronDown size={12} color={t.muted} />}
              </Pressable>
            </View>
          </Animated.View>
        )}
        <Animated.View
          layout={desktop ? sidebarTransition : undefined}
          style={{ flex: 1 }}
        >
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
                    (path === "/settings" ? "Settings" : "Profile")}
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
                  setTheme(data.settings.theme === "dark" ? "light" : "dark")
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
            key={tourPath ?? "workspace"}
            contentContainerStyle={{
              padding: compact ? 20 : 32,
              paddingTop: compact ? 8 : 38,
              paddingBottom: floating ? dockBottom + 112 : 45,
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
            {profileActive && (
              <View
                style={{ width: "100%", maxWidth: 720, alignSelf: "center" }}
              >
                <PageTitle
                  title="Profile"
                  subtitle="Your account and internship details."
                />
                <View style={[s.panel, { gap: 18, padding: 20 }]}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 14,
                    }}
                  >
                    <View
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 28,
                        backgroundColor: t.tint,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {displayName ? (
                        <Text style={[s.body, { fontSize: 19 }]}>
                          {displayName
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((part) => part[0])
                            .join("")
                            .toUpperCase()}
                        </Text>
                      ) : (
                        <UserRound size={26} color={t.text} />
                      )}
                    </View>
                    <View style={{ flex: 1, gap: 5 }}>
                      <Text style={[s.body, { fontSize: 20 }]}>
                        {displayName || "Your profile"}
                      </Text>
                      <Text style={s.small}>
                        {session?.user.email || "Local workspace"}
                      </Text>
                    </View>
                  </View>
                  <View style={{ gap: 8 }}>
                    {!!data.settings.school && (
                      <Text style={s.body}>{data.settings.school}</Text>
                    )}
                    <Text style={s.small}>
                      {[data.settings.position, data.settings.company]
                        .filter(Boolean)
                        .join(" at ") ||
                        "Add your internship details to personalize your profile."}
                    </Text>
                    <Text style={s.small}>
                      Training goal - {data.settings.requiredHours} hours
                    </Text>
                  </View>
                  <Button t={t} icon={Pencil} onPress={() => open("setup")}>
                    Edit profile
                  </Button>
                </View>
                <Text
                  style={[
                    s.small,
                    { marginTop: 26, marginBottom: 10, letterSpacing: 1.2 },
                  ]}
                >
                  MY WORKSPACE
                </Text>
                <View style={[s.panel, { padding: 6 }]}>
                  {[
                    ...navigation.filter((n) =>
                      ["/journal", "/expenses", "/reports"].includes(n.path),
                    ),
                    { path: "/settings", label: "Settings", icon: Settings2 },
                  ].map(({ path: destination, label, icon: Icon }) => (
                    <Pressable
                      key={destination}
                      accessibilityRole="button"
                      accessibilityLabel={label}
                      onPress={() => go(destination)}
                      style={({ pressed }) => [
                        s.navItem,
                        { backgroundColor: pressed ? t.tint : "transparent" },
                      ]}
                    >
                      <Icon size={19} color={t.text} />
                      <Text style={[s.body, { flex: 1 }]}>{label}</Text>
                      <ChevronRight size={16} color={t.muted} />
                    </Pressable>
                  ))}
                </View>
              </View>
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
            <>
              <View
                testID={floating ? "floating-navigation" : "fixed-navigation"}
                pointerEvents="box-none"
                style={
                  floating
                    ? {
                        position: "absolute",
                        bottom: dockBottom,
                        alignSelf: "center",
                        width: "100%",
                        maxWidth: 480,
                        paddingHorizontal: dockInset,
                        flexDirection: "row",
                        alignItems: "center",
                        paddingTop: 28,
                      }
                    : {
                        flexDirection: "row",
                        backgroundColor: t.surface,
                        borderTopWidth: 1,
                        borderColor: t.border,
                      }
                }
              >
                <View
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    height: 66,
                    paddingHorizontal: 5,
                  }}
                >
                  {floating && (
                    <Svg
                      pointerEvents="none"
                      width="100%"
                      height={66}
                      viewBox={`0 0 ${dockWidth} 66`}
                      preserveAspectRatio="none"
                      style={{
                        position: "absolute",
                        left: 0,
                        top: 0,
                        overflow: "visible",
                      }}
                    >
                      {[14, 10, 6, 2].map((size) => (
                        <Path
                          key={size}
                          d={dockShape}
                          transform="translate(0 4)"
                          fill="#000"
                          stroke="#000"
                          strokeWidth={size}
                          opacity={0.018}
                        />
                      ))}
                      <Path
                        d={dockShape}
                        fill={t.surface}
                        stroke={t.border}
                        strokeWidth={1}
                      />
                    </Svg>
                  )}
                  {nav(navigation[0], true)}
                  {nav(navigation[1], true)}
                  <View style={{ width: width < 360 ? 58 : 68 }} />
                  {nav(navigation[4], true)}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Profile"
                    accessibilityState={{ selected: profileActive }}
                    onPress={() => go("/profile")}
                    style={mobileTabStyle}
                  >
                    <UserRound
                      color={profileActive ? t.text : t.muted}
                      size={22}
                      strokeWidth={profileActive ? 2.3 : 1.5}
                    />
                    <Text
                      style={{
                        fontFamily: font.regular,
                        fontSize: 11,
                        color: profileActive ? t.text : t.muted,
                      }}
                    >
                      Profile
                    </Text>
                  </Pressable>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Quick add"
                  accessibilityState={{ expanded: quickAdd }}
                  onPress={() => setQuickAdd(true)}
                  style={({ pressed }) => ({
                    position: "absolute",
                    top: floating ? 0 : 11,
                    left: "50%",
                    marginLeft: floating ? -28 : -22,
                    width: floating ? 56 : 44,
                    height: floating ? 56 : 44,
                    borderRadius: 28,
                    backgroundColor: t.action,
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: floating
                      ? "0px 7px 14px rgba(0,0,0,0.24)"
                      : undefined,
                    transform: [{ scale: pressed ? 0.94 : 1 }],
                  })}
                >
                  <Plus size={29} strokeWidth={1.45} color={t.inverse} />
                </Pressable>
              </View>
              <Modal
                visible={quickAdd}
                transparent
                animationType="fade"
                onRequestClose={() => setQuickAdd(false)}
              >
                <View
                  style={{
                    flex: 1,
                    justifyContent: "flex-end",
                    backgroundColor: "#0005",
                  }}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Dismiss quick add"
                    onPress={() => setQuickAdd(false)}
                    style={{ flex: 1 }}
                  />
                  <View
                    style={{
                      width: "100%",
                      maxWidth: 520,
                      alignSelf: "center",
                      backgroundColor: t.surface,
                      borderTopLeftRadius: 26,
                      borderTopRightRadius: 26,
                      padding: 20,
                      paddingBottom: Math.max(insets.bottom, 20),
                      gap: 10,
                    }}
                  >
                    <View style={s.between}>
                      <Text style={[s.body, { fontSize: 20 }]}>Quick add</Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Close quick add"
                        onPress={() => setQuickAdd(false)}
                        style={s.iconButton}
                      >
                        <X size={20} color={t.text} />
                      </Pressable>
                    </View>
                    {(
                      [
                        {
                          mode: "journal",
                          label: "Write a journal entry",
                          icon: NotebookPen,
                        },
                        {
                          mode: "transaction",
                          label: "Add transaction",
                          icon: Wallet,
                        },
                        {
                          mode: "manual",
                          label: "Add time manually",
                          icon: Clock3,
                        },
                      ] as const
                    ).map((action) => (
                      <Button
                        key={action.mode}
                        t={t}
                        icon={action.icon}
                        kind="outline"
                        onPress={() => {
                          setQuickAdd(false);
                          open(action.mode);
                        }}
                      >
                        {action.label}
                      </Button>
                    ))}
                  </View>
                </View>
              </Modal>
            </>
          )}
        </Animated.View>
        {toast ? (
          <View
            accessibilityLiveRegion="polite"
            style={{
              position: "absolute",
              bottom: desktop ? 100 : dockBottom + 104,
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
        {manual ? (
          <GettingStarted visible onClose={() => setManual(false)} />
        ) : (
          session && (
            <FirstRunTutorial
              key={session.user.id}
              blocked={!!dialog || quickAdd || leaving}
            />
          )
        )}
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
        {overlay}
      </View>
    </Context.Provider>
  );
}
