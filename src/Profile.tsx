import React from "react";
import { Image, Text, View } from "react-native";
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  FileText,
  LogOut,
  NotebookPen,
  Pencil,
  Settings2,
  UserRound,
  Wallet,
} from "lucide-react-native";
import { useApp } from "./shared";
import { styles, font } from "./ui";
import Pressable from "./SoundPressable";
import { mascotSources } from "./mascots";

export default function Profile({
  name,
  email,
  hours,
  percent,
  signedIn,
}: {
  name: string;
  email?: string;
  hours: number;
  percent: number;
  signedIn: boolean;
}) {
  const {
    data,
    t,
    compact,
    go,
    open,
    startTutorial,
    leaveWorkspace,
    saving,
    leaving,
  } = useApp();
  const s = styles(t);
  const { company, position, school, requiredHours } = data.settings;
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const groups = [
    [
      { label: "Journal", icon: NotebookPen, action: () => go("/journal") },
      { label: "Expenses", icon: Wallet, action: () => go("/expenses") },
      { label: "Reports", icon: FileText, action: () => go("/reports") },
    ],
    [
      { label: "Settings", icon: Settings2, action: () => go("/settings") },
      { label: "Replay tutorial", icon: BookOpen, action: startTutorial },
    ],
  ];
  const surface = { backgroundColor: t.surface, borderRadius: 23 };
  const ink = data.settings.theme === "dark" ? "#f1efe8" : "#232425";
  const paper = data.settings.theme === "dark" ? "#222220" : "#ffffff";
  return (
    <View
      style={{ width: "100%", maxWidth: 600, alignSelf: "center", gap: 16 }}
    >
      {!compact && (
        <Text style={[s.body, { fontSize: 30, letterSpacing: -1 }]}>
          Profile
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Edit profile"
        onPress={() => open("setup")}
        style={({ pressed }) => [
          surface,
          {
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            padding: 16,
            opacity: pressed ? 0.75 : 1,
          },
        ]}
      >
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: t.tint,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {initials ? (
            <Text style={[s.body, { fontSize: 18 }]}>{initials}</Text>
          ) : (
            <UserRound color={t.text} size={22} />
          )}
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={[s.body, { fontSize: 17, letterSpacing: -0.4 }]}>
            {name || "Your profile"}
          </Text>
          <Text numberOfLines={1} style={s.small}>
            {email || (signedIn ? "Signed in" : "Local workspace")}
          </Text>
        </View>
        <Pencil size={17} color={t.muted} strokeWidth={1.6} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="View attendance progress"
        onPress={() => go("/attendance")}
        style={({ pressed }) => ({
          borderRadius: 24,
          backgroundColor: ink,
          padding: 19,
          opacity: pressed ? 0.9 : 1,
          overflow: "hidden",
        })}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={{ color: paper, fontFamily: font.medium, fontSize: 13 }}>
            My internship
          </Text>
          <ArrowUpRight size={18} color={paper} />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text
              style={{
                color: paper,
                fontFamily: font.regular,
                fontSize: 31,
                letterSpacing: -1,
              }}
            >
              {Number(hours.toFixed(2))}
              <Text style={{ fontSize: 14, letterSpacing: 0 }}>
                {" "}
                / {requiredHours} hrs
              </Text>
            </Text>
            <View
              style={{
                height: 5,
                backgroundColor: paper + "36",
                borderRadius: 4,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  width: `${percent}%`,
                  height: 5,
                  backgroundColor: paper,
                }}
              />
            </View>
            <Text
              style={{
                fontSize: 12,
                fontFamily: font.regular,
                color: paper,
                opacity: 0.8,
              }}
            >
              {Math.floor(percent)}% complete
            </Text>
          </View>
          <Image
            source={mascotSources.clipboard}
            resizeMode="contain"
            style={{ width: 86, height: 100, marginTop: 2 }}
          />
        </View>
        {!!(school || company || position) && (
          <View
            style={{
              borderTopWidth: 1,
              borderColor: paper + "32",
              paddingTop: 12,
              gap: 4,
              marginTop: 8,
            }}
          >
            {!!school && (
              <Text style={[s.body, { color: paper }]}>{school}</Text>
            )}
            {!!(company || position) && (
              <Text
                style={[
                  s.small,
                  { color: paper, opacity: 0.8, lineHeight: 18 },
                ]}
              >
                {[position, company].filter(Boolean).join(" at ")}
              </Text>
            )}
          </View>
        )}
      </Pressable>
      {groups.map((group) => (
        <View key={group[0].label} style={[surface, { paddingHorizontal: 18 }]}>
          {group.map(({ label, icon: Icon, action }, index) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={label}
              onPress={action}
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                gap: 14,
                opacity: pressed ? 0.55 : 1,
              })}
            >
              <Icon size={19} strokeWidth={1.6} color={t.muted} />
              <View
                style={{
                  flex: 1,
                  minHeight: 55,
                  flexDirection: "row",
                  alignItems: "center",
                  borderColor: t.border,
                  borderBottomWidth: index === group.length - 1 ? 0 : 1,
                }}
              >
                <Text style={[s.body, { flex: 1, fontSize: 15 }]}>{label}</Text>
                <ChevronRight size={17} color={t.muted} />
              </View>
            </Pressable>
          ))}
        </View>
      ))}
      {compact && (
        <Pressable
          accessibilityRole="button"
          onPress={leaveWorkspace}
          disabled={saving || leaving}
          style={{
            minHeight: 46,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: 8,
          }}
        >
          <LogOut size={16} color={t.muted} />
          <Text style={s.small}>
            {signedIn ? "Sign out" : "Leave local workspace"}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
