import Svg, { Path, Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import React from "react";
import { Image, Text, View } from "react-native";
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  GraduationCap,
  BriefcaseBusiness,
  Clock3,
  LogOut,
  Pencil,
  Settings2,
} from "lucide-react-native";
import { useApp } from "./shared";
import { Button, styles, font } from "./ui";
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
    leaving,
    saving,
  } = useApp();
  const s = styles(t);
  const { company, position, school, requiredHours, program, bio, dailyHours } =
    data.settings;
  const details = [
    {
      icon: BriefcaseBusiness,
      title: position || company,
      subtitle: position ? company : "",
    },
    {
      icon: GraduationCap,
      title: program || school,
      subtitle: program ? school : "",
    },
    {
      icon: Clock3,
      title: dailyHours ? dailyHours + " hours per day" : "",
      subtitle: "",
    },
  ].filter((row) => row.title);
  const options = [
    { icon: Settings2, label: "Settings", action: () => go("/settings") },
    { icon: BookOpen, label: "Replay tutorial", action: startTutorial },
  ];
  const row = { flexDirection: "row", alignItems: "center", gap: 14 } as const;
  const panel = {
    backgroundColor: t.surface,
    borderRadius: 22,
    paddingHorizontal: 18,
  };
  const feedback = ({ pressed }: { pressed: boolean }) => ({
    opacity: pressed ? 0.7 : 1,
  });
  const remaining = Number(Math.max(0, requiredHours - hours).toFixed(2));
  return (
    <View
      style={{ width: "100%", maxWidth: 540, alignSelf: "center", gap: 16 }}
    >
      {!compact && (
        <Text style={[s.body, { fontSize: 28, letterSpacing: -1 }]}>
          Profile
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Edit profile"
        onPress={() => open("setup")}
        style={(state) => [
          feedback(state),
          { alignItems: "center", paddingVertical: 6 },
        ]}
      >
        <View
          style={{
            width: 94,
            height: 94,
            padding: 4,
            borderRadius: 47,
            borderWidth: 1,
            borderColor: t.border,
            marginBottom: 12,
          }}
        >
          <View
            style={{
              flex: 1,
              borderRadius: 42,
              overflow: "hidden",
              backgroundColor: "#e8dfcf",
              alignItems: "center",
            }}
          >
            <Image
              source={mascotSources.notebook}
              resizeMode="contain"
              style={{ width: 126, height: 148, marginTop: 4 }}
            />
          </View>
          <View
            style={{
              position: "absolute",
              right: -2,
              bottom: 0,
              width: 32,
              height: 32,
              borderRadius: 16,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: t.text,
              borderColor: t.bg,
              borderWidth: 3,
            }}
          >
            <Pencil size={13} color={t.bg} />
          </View>
        </View>
        <Text
          style={[
            s.body,
            {
              fontSize: 26,
              letterSpacing: -0.95,
              textAlign: "center",
              lineHeight: 32,
            },
          ]}
        >
          {name || "Your profile"}
        </Text>
        <Text
          style={[s.small, { marginTop: 4, fontSize: 13, textAlign: "center" }]}
        >
          {email || (signedIn ? "Signed in" : "Local workspace")}
        </Text>
        {!!bio && (
          <Text
            style={[
              s.body,
              {
                fontSize: 14,
                lineHeight: 20,
                marginTop: 10,
                maxWidth: 360,
                textAlign: "center",
              },
            ]}
          >
            {bio}
          </Text>
        )}
      </Pressable>
      <View style={{ alignItems: "center", gap: 6 }}>
        <Button
          t={t}
          kind="outline"
          icon={LogOut}
          disabled={leaving || saving}
          onPress={leaveWorkspace}
        >
          {leaving
            ? "Leaving..."
            : signedIn
              ? "Sign out"
              : "Leave local workspace"}
        </Button>
        <Text style={[s.small, { textAlign: "center" }]}>
          {signedIn
            ? "Signs you out on this device only."
            : "Your records stay on this device."}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="View attendance progress"
        accessibilityHint={hours.toFixed(2) + " of " + requiredHours + " hours"}
        onPress={() => go("/attendance")}
        style={(state) => [
          feedback(state),
          {
            backgroundColor: "#222221",
            borderRadius: 24,
            overflow: "hidden",
            padding: 20,
          },
        ]}
      >
        <Svg
          pointerEvents="none"
          width="100%"
          height="100%"
          viewBox="0 0 350 160"
          preserveAspectRatio="none"
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          <Defs>
            <LinearGradient id="profileInk" x1="0%" y1="100%" x2="100%" y2="0%">
              <Stop offset="0" stopColor="#191919" />
              <Stop offset=".55" stopColor="#292826" />
              <Stop offset="1" stopColor="#544c41" />
            </LinearGradient>
          </Defs>
          <Rect width="350" height="160" fill="url(#profileInk)" />
          {Array.from({ length: 26 }, (_, i) => (
            <Path
              key={i}
              d={`M${127 + 5 * i} -20 C${196 + 4 * i} 115 ${286 - 2 * i} -48 370 ${77 + i * 2}`}
              stroke="#ebd4af"
              strokeOpacity={0.24}
              strokeWidth={0.7}
              fill="none"
            />
          ))}
        </Svg>
        <View style={[row, { justifyContent: "space-between" }]}>
          <Text
            style={{ fontFamily: font.medium, fontSize: 13, color: "#eee5d8" }}
          >
            Internship progress
          </Text>
          <ArrowUpRight color="#fff" size={18} />
        </View>
        <Text
          style={{
            fontFamily: font.regular,
            color: "#fff",
            fontSize: 36,
            letterSpacing: -1.6,
            marginVertical: 12,
          }}
        >
          {Number(hours.toFixed(2))}
          <Text style={{ fontSize: 15, color: "#d1ccc5", letterSpacing: 0 }}>
            {" "}
            / {requiredHours} hrs
          </Text>
        </Text>
        <View
          style={{
            borderRadius: 5,
            backgroundColor: "#ffffff30",
            height: 5,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              height: 5,
              width: `${percent}%`,
              backgroundColor: "#ecd2a6",
              borderRadius: 5,
            }}
          />
        </View>
        <View
          style={[
            row,
            {
              marginTop: 10,
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 4,
            },
          ]}
        >
          <Text style={[s.small, { color: "#ecd2a6" }]}>
            {Math.floor(percent)}% complete
          </Text>
          <Text style={[s.small, { color: "#e2dfdb" }]}>
            {remaining ? remaining + " hrs left" : "Goal reached"}
          </Text>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Edit internship details"
        onPress={() => open("setup")}
        style={(state) => [
          panel,
          feedback(state),
          { paddingVertical: 17, gap: 17 },
        ]}
      >
        <View style={[row, { justifyContent: "space-between" }]}>
          <Text style={[s.body, { fontSize: 17, letterSpacing: -0.4 }]}>
            My placement
          </Text>
          <Text style={[s.small, { fontSize: 13 }]}>Edit</Text>
        </View>
        {!school && !position && !company && !program && (
          <Text style={s.small}>Add your school, course and placement.</Text>
        )}
        {details.map(({ icon: Icon, title, subtitle }, i) => (
          <View key={i} style={row}>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 12,
                backgroundColor: t.tint,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon size={18} strokeWidth={1.6} color={t.text} />
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={[s.body, { fontSize: 15, lineHeight: 20 }]}>
                {title}
              </Text>
              {!!subtitle && (
                <Text style={[s.small, { fontSize: 13, lineHeight: 18 }]}>
                  {subtitle}
                </Text>
              )}
            </View>
          </View>
        ))}
      </Pressable>
      <View style={panel}>
        {options.map(({ label, icon: Icon, action }, i) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            onPress={action}
            style={(state) => [
              row,
              feedback(state),
              {
                minHeight: 54,
                borderTopWidth: i ? 1 : 0,
                borderColor: t.border,
              },
            ]}
          >
            <Icon size={19} strokeWidth={1.6} color={t.muted} />
            <Text style={[s.body, { flex: 1, fontSize: 15 }]}>{label}</Text>
            <ChevronRight size={16} color={t.muted} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
