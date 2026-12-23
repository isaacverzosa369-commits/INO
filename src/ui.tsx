import Pressable from "./SoundPressable";
import React, { useState } from "react";
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { FileText } from "lucide-react-native";
import { appLogoSource } from "./identity";
export const themes = {
  dark: {
    bg: "#101010",
    surface: "#191919",
    raised: "#242424",
    text: "#FAFAFA",
    muted: "#B0B0B0",
    border: "#363636",
    inverse: "#111111",
    accent: "#FFFFFF",
    action: "#FFFFFF",
    tint: "#2B2B2B",
  },
  light: {
    bg: "#F7F7F7",
    surface: "#FFFFFF",
    raised: "#F0F0F0",
    text: "#171717",
    muted: "#626262",
    border: "#E3E3E3",
    inverse: "#FFFFFF",
    accent: "#171717",
    action: "#171717",
    tint: "#ECECEC",
  },
};
export type Theme = typeof themes.dark;
export const font = {
  regular:
    Platform.OS === "ios"
      ? "System"
      : Platform.OS === "web"
        ? '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
        : "DMSans_400Regular",
  medium:
    Platform.OS === "ios"
      ? "System"
      : Platform.OS === "web"
        ? '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
        : "DMSans_500Medium",
  bold: "DMSans_600SemiBold",
};
export const money = (n: number, currency = "PHP") =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency }).format(
    n / 100,
  );
export const dateLabel = (date: string) =>
  new Date(date + "T12:00:00").toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
  });
export const timeLabel = (n: number, tz: string) =>
  new Date(n).toLocaleTimeString("en-PH", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: tz,
  });
export function Logo({
  color = "#fff",
  size = 28,
}: {
  color?: string;
  size?: number;
}) {
  return (
    <Image
      source={appLogoSource}
      accessibilityLabel="INO logo"
      style={{
        width: size,
        height: size,
        resizeMode: "contain",
        borderRadius: size * 0.22,
      }}
    />
  );
}
export function Mountain({
  progress,
  color,
}: {
  progress: number;
  color: string;
}) {
  const dots = Array.from({ length: 43 * 18 }, (_, i) => {
    const x = (i % 43) * 9 + 6,
      y = Math.floor(i / 43) * 9 + 4;
    const ridge = Math.min(150 - x * 0.47, 68 + Math.abs(x - 250) * 0.54);
    return y > ridge
      ? { x, y, opacity: 0.08 + Math.max(0, 1 - (y - ridge) / 95) * 0.35 }
      : null;
  });
  return (
    <Svg width="100%" height={170} viewBox="0 0 390 174">
      <Path
        d="M0 151 91 89 146 115 248 30 390 153V174H0Z"
        fill={color}
        opacity={0.025}
      />
      {dots.map(
        (d, i) =>
          d && (
            <Circle
              key={i}
              cx={d.x}
              cy={d.y}
              r={1.65}
              fill={color}
              opacity={d.opacity}
            />
          ),
      )}
      <Path
        d="M33 165C75 137 154 161 164 134S219 115 208 95 237 67 248 39"
        stroke={color}
        strokeWidth={1.3}
        strokeDasharray="3 5"
        opacity={0.4}
        fill="none"
      />
      <Path
        d="M248 40V13l18 5-18 6"
        stroke={color}
        strokeWidth={1.5}
        fill="none"
        strokeLinejoin="round"
      />
      <Circle
        cx={33 + Math.min(progress, 1) * 215}
        cy={165 - Math.min(progress, 1) * 126}
        r={3}
        fill={color}
      />
    </Svg>
  );
}
export function Button({
  children,
  onPress,
  t,
  icon: Icon,
  kind = "primary",
  small = false,
  disabled = false,
}: {
  children: React.ReactNode;
  onPress: () => void;
  t: Theme;
  icon?: any;
  kind?: "primary" | "outline" | "quiet";
  small?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed, hovered }: any) => ({
        minHeight: small ? 44 : 48,
        paddingHorizontal: kind === "quiet" ? 4 : 18,
        borderRadius: 18,
        flexDirection: "row",
        gap: 9,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor:
          kind === "primary"
            ? t.action
            : kind === "outline"
              ? t.raised
              : "transparent",
        borderWidth: kind === "outline" ? 1 : 0,
        borderColor: t.border,
        opacity: disabled ? 0.4 : pressed ? 0.8 : hovered ? 0.92 : 1,
        transform: [{ scale: pressed ? 0.97 : 1 }],
      })}
    >
      {Icon && (
        <Icon
          size={15}
          strokeWidth={1.7}
          color={kind === "primary" ? t.inverse : t.accent}
        />
      )}
      <Text
        style={{
          fontFamily: font.medium,
          fontSize: 14,
          fontWeight: "600",
          color: kind === "primary" ? t.inverse : t.text,
        }}
      >
        {children}
      </Text>
    </Pressable>
  );
}
export function Empty({
  icon: Icon = FileText,
  title,
  body,
  t,
  action,
}: {
  icon?: any;
  title: string;
  body: string;
  t: Theme;
  action?: React.ReactNode;
}) {
  return (
    <View
      style={{
        alignItems: "center",
        paddingVertical: 32,
        paddingHorizontal: 16,
        gap: 12,
      }}
    >
      <View
        style={{
          padding: 14,
          borderRadius: 50,
          borderWidth: 1,
          borderColor: t.border,
        }}
      >
        <Icon size={21} color={t.muted} strokeWidth={1.3} />
      </View>
      <Text style={{ color: t.text, fontFamily: font.medium, fontSize: 14 }}>
        {title}
      </Text>
      <Text
        style={{
          color: t.muted,
          fontFamily: font.regular,
          fontSize: 12,
          lineHeight: 20,
          maxWidth: 290,
          textAlign: "center",
        }}
      >
        {body}
      </Text>
      {action}
    </View>
  );
}
export function Heading({
  title,
  right,
  t,
}: {
  title: string;
  right?: React.ReactNode;
  t: Theme;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
        marginBottom: 22,
      }}
    >
      <Text style={{ fontFamily: font.medium, color: t.text, fontSize: 15 }}>
        {title}
      </Text>
      {right}
    </View>
  );
}
export function Field({
  label,
  value,
  onChange,
  t,
  multiline = false,
  placeholder = "",
  numeric = false,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  t: Theme;
  multiline?: boolean;
  placeholder?: string;
  numeric?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 8, marginBottom: 20 }}>
      <Text style={{ color: t.muted, fontFamily: font.medium, fontSize: 12 }}>
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={t.muted}
        multiline={multiline}
        keyboardType={numeric ? "decimal-pad" : "default"}
        style={{
          borderWidth: 1,
          borderColor: focused ? t.accent : t.border,
          backgroundColor: t.raised,
          borderRadius: 14,
          padding: 16,
          fontSize: 16,
          fontFamily: font.regular,
          color: t.text,
          minHeight: multiline ? 200 : 48,
          textAlignVertical: multiline ? "top" : "center",
        }}
      />
    </View>
  );
}
export function styles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg, flexDirection: "row" },
    row: { flexDirection: "row", alignItems: "center", gap: 9 },
    between: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
    },
    eyebrow: {
      fontFamily: font.medium,
      fontSize: 11,
      fontWeight: "600",
      letterSpacing: 1.4,
      color: t.muted,
    },
    body: { fontFamily: font.regular, fontSize: 15, color: t.text },
    small: { fontFamily: font.regular, fontSize: 13, color: t.muted },
    title: {
      fontFamily: font.regular,
      fontSize: 36,
      fontWeight: "600",
      color: t.text,
      letterSpacing: -1,
      marginTop: 10,
    },
    subtitle: {
      fontFamily: font.regular,
      fontSize: 15,
      color: t.muted,
      lineHeight: 24,
      marginTop: 10,
    },
    panel: {
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 22,
      padding: 22,
      shadowColor: "#000000",
      shadowOpacity: t === themes.dark ? 0.12 : 0.035,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 6 },
    },
    grid: { flexDirection: "row", gap: 22, alignItems: "stretch" },
    number: {
      fontFamily: font.regular,
      color: t.text,
      fontSize: 40,
      fontWeight: "500",
      letterSpacing: -1.3,
      fontVariant: ["tabular-nums"],
    },
    track: {
      height: 3,
      backgroundColor: t.border,
      borderRadius: 3,
      overflow: "hidden",
      marginVertical: 20,
    },
    line: { borderBottomWidth: 1, borderColor: t.border, paddingVertical: 16 },
    listRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      paddingVertical: 18,
      borderBottomWidth: 1,
      borderColor: t.border,
    },
    cell: {
      flex: 1,
      fontFamily: font.regular,
      color: t.muted,
      fontSize: 11,
      fontVariant: ["tabular-nums"],
    },
    iconButton: {
      minWidth: 44,
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
    },
    navItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 14,
      minHeight: 46,
      borderRadius: 12,
    },
    mobileNavItem: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      borderRadius: 16,
      minHeight: 52,
    },
  });
}
