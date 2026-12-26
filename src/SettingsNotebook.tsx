import React, { useState } from "react";
import { Image, ImageBackground, Text, TextInput, View } from "react-native";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Cloud,
  Download,
  HardDrive,
  Moon,
  Pencil,
  Search,
  ShieldCheck,
  Sun,
  Volume2,
  LogOut,
} from "lucide-react-native";
import Pressable from "./SoundPressable";
import CloudAccount from "./CloudAccount";
import GettingStarted from "./GettingStarted";
import AutomaticAttendanceSettings from "./AutomaticAttendanceSettings";
import { useApp } from "./shared";
import { Button, font, styles } from "./ui";
import { useStore } from "./store";
import { exportData } from "./exports";
import { mascotSources } from "./mascots";
const version = require("../package.json").version;

export default function SettingsNotebook({
  restore,
}: {
  restore: () => Promise<void>;
}) {
  const {
    data,
    t,
    run,
    setTheme,
    open,
    notify,
    saving,
    leaving,
    leaveWorkspace,
  } = useApp();
  const session = useStore((state) => state.session);
  const s = styles(t);
  const [search, setSearch] = useState(""),
    [account, setAccount] = useState(false),
    [details, setDetails] = useState(false),
    [guide, setGuide] = useState(false);
  const show = (text: string) =>
    text.toLowerCase().includes(search.trim().toLowerCase());
  const section = (label: string) => (
    <Text
      style={{
        fontFamily: font.medium,
        fontSize: 10,
        letterSpacing: 1.4,
        color: t.muted,
        marginBottom: 12,
        marginTop: 6,
      }}
    >
      {label}
    </Text>
  );
  const panel = {
    backgroundColor: t.surface,
    borderWidth: 1,
    borderColor: t.border,
    borderRadius: 22,
    padding: 20,
  };
  return (
    <View style={{ maxWidth: 780, width: "100%", gap: 25 }}>
      <GettingStarted
        key={guide ? "open" : "closed"}
        visible={guide}
        onClose={() => setGuide(false)}
      />
      <View>
        <Text
          style={{
            fontFamily: font.bold,
            fontSize: 30,
            color: t.text,
            letterSpacing: -0.8,
          }}
        >
          Your notebook, your way.
        </Text>
        <Text style={[s.small, { marginTop: 8, lineHeight: 21 }]}>
          The details and preferences that make INO yours.
        </Text>
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          backgroundColor: t.surface,
          borderWidth: 1,
          borderColor: t.border,
          borderRadius: 15,
          paddingHorizontal: 15,
          minHeight: 48,
        }}
      >
        <Search size={18} color={t.muted} />
        <TextInput
          accessibilityLabel="Search settings"
          placeholder="Find a setting..."
          placeholderTextColor={t.muted}
          value={search}
          onChangeText={setSearch}
          style={{
            flex: 1,
            minWidth: 0,
            fontFamily: font.regular,
            fontSize: 15,
            color: t.text,
            paddingVertical: 12,
          }}
        />
      </View>
      {show(
        "account sign in sign out logout leave local sync cloud profile",
      ) && (
        <View>
          {section("ACCOUNT & SYNC")}
          <View style={panel}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sign in and sync"
              accessibilityState={{ expanded: account }}
              onPress={() => setAccount(!account)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 13,
                minHeight: 48,
              }}
            >
              <View
                style={{
                  width: 43,
                  height: 43,
                  borderRadius: 14,
                  backgroundColor: t.tint,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Cloud size={21} color={t.text} />
              </View>
              <View style={{ flex: 1, gap: 5 }}>
                <Text
                  style={{
                    fontFamily: font.medium,
                    fontSize: 16,
                    color: t.text,
                  }}
                >
                  {session ? "Your INO account" : "Sign in & sync"}
                </Text>
                <Text style={[s.small, { fontSize: 12 }]}>
                  {session
                    ? "Signed in as " + session.user.email
                    : "Local mode - you are not signed in"}
                </Text>
              </View>
              {account ? (
                <ChevronDown size={18} color={t.muted} />
              ) : (
                <ChevronRight size={18} color={t.muted} />
              )}
            </Pressable>
            <Text
              style={[
                s.small,
                {
                  fontSize: 12,
                  lineHeight: 20,
                  marginTop: 13,
                  marginBottom: 16,
                },
              ]}
            >
              {session
                ? "Sign out of this device to switch accounts. Your saved records remain in their account cache."
                : "Having an account does not sign you in automatically. Sign in above, or leave local mode to return to the welcome screen."}
            </Text>
            <Button
              t={t}
              kind="outline"
              icon={LogOut}
              disabled={leaving || saving}
              onPress={leaveWorkspace}
            >
              {leaving
                ? "Leaving..."
                : session
                  ? "Sign out"
                  : "Leave local workspace"}
            </Button>
            {!session && (
              <Text style={[s.small, { fontSize: 11, marginTop: 10 }]}>
                Leaving keeps your local records on this device.
              </Text>
            )}
            {account && (
              <View
                style={{
                  marginTop: 22,
                  paddingTop: 20,
                  borderTopWidth: 1,
                  borderColor: t.border,
                }}
              >
                <CloudAccount t={t} welcome />
              </View>
            )}
          </View>
        </View>
      )}
      {show(
        "automatic attendance schedule time in out weekdays holiday notifications",
      ) && <AutomaticAttendanceSettings />}
      {show(
        "internship name school company position hours timezone currency details profile",
      ) && (
        <View>
          {section("YOUR INTERNSHIP")}
          <View style={panel}>
            <View style={s.between}>
              <View style={{ flex: 1, gap: 6 }}>
                <Text
                  style={{
                    fontFamily: font.medium,
                    fontSize: 18,
                    color: t.text,
                  }}
                >
                  {data.settings.name || "Make this notebook yours"}
                </Text>
                <Text style={[s.small, { lineHeight: 20 }]}>
                  {data.settings.company ||
                    "Add your school, company, and role."}
                </Text>
              </View>
              <Button
                t={t}
                kind="quiet"
                small
                icon={Pencil}
                onPress={() => open("setup")}
              >
                Edit
              </Button>
            </View>
            <View
              style={{
                flexDirection: "row",
                gap: 16,
                marginTop: 19,
                paddingTop: 16,
                borderTopWidth: 1,
                borderColor: t.border,
              }}
            >
              {[
                {
                  label: "Training goal",
                  value: `${data.settings.requiredHours}h`,
                },
                {
                  label: "Daily target",
                  value: `${data.settings.dailyHours}h`,
                },
              ].map(({ label, value }) => (
                <View key={label} style={{ flex: 1, gap: 5 }}>
                  <Text
                    style={{
                      fontFamily: font.medium,
                      fontSize: 24,
                      color: t.text,
                    }}
                  >
                    {value}
                  </Text>
                  <Text style={[s.small, { fontSize: 11 }]}>{label}</Text>
                </View>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: details }}
              onPress={() => setDetails(!details)}
              style={{
                minHeight: 44,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 12,
              }}
            >
              <Text style={[s.small, { fontSize: 12 }]}>
                All internship details
              </Text>
              <ChevronDown size={16} color={t.muted} />
            </Pressable>
            {details &&
              [
                ["School", data.settings.school || "Not added"],
                ["Position", data.settings.position || "Not added"],
                ["Timezone", data.settings.timezone],
                ["Currency", data.settings.currency],
              ].map(([label, value]) => (
                <View
                  key={label}
                  style={[
                    s.between,
                    {
                      paddingVertical: 11,
                      borderTopWidth: 1,
                      borderColor: t.border,
                    },
                  ]}
                >
                  <Text style={s.small}>{label}</Text>
                  <Text
                    style={[
                      s.body,
                      { fontSize: 12, flex: 1, textAlign: "right" },
                    ]}
                  >
                    {value}
                  </Text>
                </View>
              ))}
          </View>
        </View>
      )}
      {show("appearance theme light dark sounds preferences") && (
        <View>
          {section("LOOK & FEEL")}
          <View style={panel}>
            <Text
              style={{
                fontFamily: font.medium,
                fontSize: 16,
                color: t.text,
                marginBottom: 17,
              }}
            >
              A little light. Or a little dark.
            </Text>
            <View style={{ flexDirection: "row", gap: 14 }}>
              {(["light", "dark"] as const).map((mode) => {
                const selected = data.settings.theme === mode;
                const bg = mode === "light" ? "#fafafa" : "#171717";
                const fg = mode === "light" ? "#252525" : "#ededed";
                return (
                  <Pressable
                    key={mode}
                    accessibilityRole="button"
                    accessibilityLabel={`${mode === "light" ? "Light" : "Dark"} appearance`}
                    accessibilityState={{ selected }}
                    disabled={saving}
                    onPress={() => setTheme(mode)}
                    style={{ flex: 1, gap: 9, minHeight: 125 }}
                  >
                    <View
                      style={{
                        borderWidth: 2,
                        borderColor: selected ? t.text : t.border,
                        borderRadius: 15,
                        padding: 11,
                        backgroundColor: bg,
                        height: 91,
                        justifyContent: "space-between",
                      }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                        }}
                      >
                        {mode === "light" ? (
                          <Sun size={15} color={fg} />
                        ) : (
                          <Moon size={15} color={fg} />
                        )}
                        {selected && <Check size={15} color={fg} />}
                      </View>
                      <View
                        style={{
                          height: 8,
                          width: "65%",
                          backgroundColor: fg,
                          borderRadius: 4,
                        }}
                      />
                      <View
                        style={{
                          height: 4,
                          width: "90%",
                          backgroundColor: fg,
                          opacity: 0.2,
                          borderRadius: 4,
                        }}
                      />
                      <View
                        style={{
                          height: 4,
                          width: "45%",
                          backgroundColor: fg,
                          opacity: 0.2,
                          borderRadius: 4,
                        }}
                      />
                    </View>
                    <Text
                      style={{
                        fontFamily: selected ? font.medium : font.regular,
                        fontSize: 12,
                        color: t.text,
                        textAlign: "center",
                      }}
                    >
                      {mode === "light" ? "Light" : "Dark"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View
              style={[
                s.between,
                {
                  borderTopWidth: 1,
                  borderColor: t.border,
                  marginTop: 16,
                  paddingTop: 19,
                },
              ]}
            >
              <Volume2 size={19} color={t.muted} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={[s.body, { fontSize: 14 }]}>
                  Quiet button sounds
                </Text>
                <Text style={[s.small, { fontSize: 11 }]}>
                  A small sound with each tap.
                </Text>
              </View>
              <Pressable
                accessibilityRole="switch"
                accessibilityLabel="Button sounds"
                aria-checked={data.settings.soundEffects !== false}
                accessibilityState={{
                  checked: data.settings.soundEffects !== false,
                  disabled: saving,
                }}
                disabled={saving}
                onPress={() => {
                  void run((d) => ({
                    ...d,
                    settings: {
                      ...d.settings,
                      soundEffects: d.settings.soundEffects === false,
                    },
                  }));
                }}
                style={{
                  minWidth: 48,
                  minHeight: 44,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <View
                  style={{
                    width: 43,
                    height: 26,
                    borderRadius: 16,
                    backgroundColor:
                      data.settings.soundEffects !== false ? t.text : t.border,
                    padding: 3,
                    justifyContent: "center",
                    alignItems:
                      data.settings.soundEffects !== false
                        ? "flex-end"
                        : "flex-start",
                  }}
                >
                  <View
                    style={{
                      height: 20,
                      width: 20,
                      borderRadius: 12,
                      backgroundColor:
                        data.settings.soundEffects !== false ? t.bg : t.surface,
                    }}
                  />
                </View>
              </Pressable>
            </View>
          </View>
        </View>
      )}
      {show("data backup storage export restore local json csv") && (
        <View>
          {section("YOUR DATA")}
          <View style={panel}>
            <View style={[s.row, { marginBottom: 11 }]}>
              <HardDrive size={20} color={t.text} />
              <Text style={[s.body, { fontFamily: font.medium }]}>
                Keep a copy. Keep control.
              </Text>
            </View>
            <Text style={[s.small, { lineHeight: 21, marginBottom: 19 }]}>
              Records are saved on this device. Export a backup before
              uninstalling or clearing storage. Signed-in accounts can also sync
              across devices.
            </Text>
            <View style={{ gap: 10 }}>
              <Button
                t={t}
                kind="outline"
                icon={Download}
                onPress={() =>
                  exportData(data, "json").catch((e) => notify(String(e)))
                }
              >
                Export JSON backup
              </Button>
              <Button
                t={t}
                kind="outline"
                onPress={() =>
                  exportData(data, "csv").catch((e) => notify(String(e)))
                }
              >
                Export CSV records
              </Button>
              <Button t={t} kind="quiet" onPress={restore}>
                Restore a backup
              </Button>
            </View>
          </View>
        </View>
      )}
      {show("help guide setup getting started tutorial walkthrough") && (
        <View>
          {section("A LITTLE GUIDANCE")}
          <Pressable
            accessibilityRole="button"
            onPress={() => setGuide(true)}
            style={[
              panel,
              { flexDirection: "row", gap: 13, alignItems: "center" },
            ]}
          >
            <BookOpen size={24} color={t.text} />
            <View style={{ flex: 1, gap: 5 }}>
              <Text
                style={{ fontFamily: font.medium, fontSize: 16, color: t.text }}
              >
                Replay the tutorial
              </Text>
              <Text style={[s.small, { lineHeight: 20 }]}>
                Practice clocking in and explore your notebook.
              </Text>
            </View>
            <ChevronRight size={18} color={t.muted} />
          </Pressable>
        </View>
      )}
      {show("about ino version privacy") && (
        <View>
          {section("MADE FOR YOUR NEXT CHAPTER")}
          <ImageBackground
            source={require("../assets/ino-midnight-study.png")}
            imageStyle={{ borderRadius: 22 }}
            style={{ borderRadius: 22, overflow: "hidden" }}
          >
            <View
              style={{
                padding: 23,
                backgroundColor: "#00000099",
                flexDirection: "row",
                alignItems: "center",
                gap: 14,
              }}
            >
              <Image
                source={mascotSources.notebook}
                accessibilityLabel="INO cat with a notebook"
                style={{ width: 77, height: 95, resizeMode: "contain" }}
              />
              <View style={{ flex: 1, gap: 7 }}>
                <Text
                  style={{ fontFamily: font.bold, fontSize: 25, color: "#fff" }}
                >
                  INO{" "}
                  <Text
                    style={{
                      fontFamily: font.regular,
                      fontSize: 11,
                      color: "#ddd",
                    }}
                  >
                    v{version}
                  </Text>
                </Text>
                <Text
                  style={{
                    fontFamily: font.regular,
                    fontSize: 12,
                    lineHeight: 20,
                    color: "#eee",
                  }}
                >
                  Internship Notebook & Organizer
                </Text>
              </View>
            </View>
          </ImageBackground>
          <View
            style={{
              flexDirection: "row",
              gap: 9,
              marginTop: 15,
              paddingHorizontal: 3,
            }}
          >
            <ShieldCheck size={16} color={t.muted} />
            <Text style={[s.small, { flex: 1, fontSize: 11, lineHeight: 19 }]}>
              Sign-in is optional. Cloud sync uses your account; local mode
              keeps your notebook on this device.
            </Text>
          </View>
        </View>
      )}
      {!show(
        "account sign in sync cloud profile internship name school company position hours timezone currency details appearance theme light dark sounds preferences data backup storage export restore local json csv help guide setup getting started tutorial walkthrough about ino version privacy",
      ) && (
        <Text style={[s.small, { textAlign: "center", padding: 20 }]}>
          No matching settings. Try another word.
        </Text>
      )}
    </View>
  );
}
