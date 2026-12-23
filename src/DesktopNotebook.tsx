import React, { useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  FileText,
  NotebookPen,
  Plus,
  Wallet,
} from "lucide-react-native";
import { useApp, JournalRows, Tracker } from "./shared";
import { Button, Heading, font, money, styles } from "./ui";
import { balance, dayKey, elapsed, hours } from "./domain";
import InternshipProgress from "./InternshipProgress";
import Pressable from "./SoundPressable";

export default function DesktopNotebook() {
  const { data, t, now, go, open } = useApp();
  const s = styles(t);
  const { width } = useWindowDimensions();
  const narrow = width < 1200;
  const total = data.attendance
    .filter((a) => a.end)
    .reduce((sum, a) => sum + elapsed(a), 0);
  const today = dayKey(now, data.settings.timezone);
  const month = today.slice(0, 7);
  const spent = data.transactions
    .filter((x) => x.kind === "expense" && x.date.startsWith(month))
    .reduce((sum, x) => sum + x.amount, 0);
  const entries = [...data.journals]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);
  const greeting = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    hourCycle: "h23",
    timeZone: data.settings.timezone,
  }).format(now);
  const salutation =
    Number(greeting) < 12
      ? "Good morning"
      : Number(greeting) < 18
        ? "Good afternoon"
        : "Good evening";
  const name = data.settings.name.trim().split(/\s+/)[0];
  const date = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: data.settings.timezone,
  }).format(now);
  return (
    <View style={{ gap: 26 }}>
      <View
        style={[
          s.between,
          { alignItems: "flex-end", flexWrap: "wrap", gap: 20 },
        ]}
      >
        <View style={{ gap: 9 }}>
          <Text
            style={{ fontFamily: font.medium, fontSize: 12, color: t.muted }}
          >
            {date}
          </Text>
          <Text
            style={{
              fontFamily: font.bold,
              fontSize: 37,
              lineHeight: 44,
              letterSpacing: -1.1,
              color: t.text,
            }}
          >
            {salutation}
            {name ? ", " + name : ""}.
          </Text>
          <Text style={[s.body, { color: t.muted }]}>
            Your internship, one good day at a time.
          </Text>
        </View>
        <Button t={t} icon={Plus} onPress={() => open("journal")}>
          Write a journal entry
        </Button>
      </View>
      <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap" }}>
        {[
          {
            Icon: Clock3,
            label: "Attendance",
            hint: "Your working hours",
            path: "/attendance",
          },
          {
            Icon: NotebookPen,
            label: "Notebook",
            hint: "Keep the lessons",
            path: "/journal",
          },
          {
            Icon: Wallet,
            label: "Expenses",
            hint: "The little costs",
            path: "/expenses",
          },
          {
            Icon: FileText,
            label: "Reports",
            hint: "Ready when you are",
            path: "/reports",
          },
        ].map(({ Icon, label, hint, path }) => (
          <Pressable
            key={path}
            accessibilityRole="button"
            accessibilityLabel={"Open " + label}
            onPress={() => go(path)}
            style={({ hovered, pressed }: any) => ({
              flex: 1,
              minWidth: 145,
              minHeight: 94,
              padding: 17,
              borderRadius: 20,
              backgroundColor: hovered ? t.raised : t.surface,
              borderWidth: 1,
              borderColor: t.border,
              flexDirection: "row",
              gap: 13,
              alignItems: "center",
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <View
              style={{
                width: 39,
                height: 39,
                borderRadius: 13,
                backgroundColor: t.tint,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon size={20} color={t.text} strokeWidth={1.5} />
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <Text
                style={{ fontFamily: font.medium, fontSize: 14, color: t.text }}
              >
                {label}
              </Text>
              <Text
                style={{
                  fontFamily: font.regular,
                  fontSize: 10,
                  color: t.muted,
                }}
              >
                {hint}
              </Text>
            </View>
            <ArrowUpRight size={15} color={t.muted} />
          </Pressable>
        ))}
      </View>
      <View
        style={{
          flexDirection: narrow ? "column" : "row",
          gap: 22,
          alignItems: "stretch",
        }}
      >
        <InternshipProgress />
        <View style={{ flex: 1 }}>
          <Tracker />
        </View>
      </View>
      <View
        style={{
          flexDirection: "row",
          gap: 1,
          borderRadius: 23,
          overflow: "hidden",
          backgroundColor: t.border,
          borderWidth: 1,
          borderColor: t.border,
        }}
      >
        {[
          { label: "Credited hours", value: hours(total), Icon: Clock3 },
          {
            label: "Journal entries",
            value: String(data.journals.length).padStart(2, "0"),
            Icon: NotebookPen,
          },
          { label: "Spent this month", value: money(spent), Icon: Wallet },
        ].map(({ label, value, Icon }) => (
          <View
            key={label}
            style={{
              flex: 1,
              padding: 22,
              gap: 12,
              backgroundColor: t.surface,
            }}
          >
            <View style={s.row}>
              <Icon size={15} color={t.muted} />
              <Text style={[s.small, { fontSize: 11 }]}>{label}</Text>
            </View>
            <Text
              style={{
                fontFamily: font.medium,
                fontSize: 29,
                letterSpacing: -0.8,
                color: t.text,
              }}
            >
              {value}
            </Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: narrow ? "column" : "row", gap: 22 }}>
        <View style={[s.panel, { flex: 1.4 }]}>
          <Heading
            t={t}
            title="The latest pages"
            right={
              <Button
                t={t}
                kind="quiet"
                small
                icon={ArrowUpRight}
                onPress={() => go("/journal")}
              >
                View notebook
              </Button>
            }
          />
          <JournalRows entries={entries} />
        </View>
        <View style={[s.panel, { flex: 1 }]}>
          <Heading
            t={t}
            title="A little peace of mind"
            right={<Wallet size={20} color={t.muted} />}
          />
          <Text style={s.small}>Available allowance</Text>
          <Text
            style={{
              fontFamily: font.medium,
              fontSize: 34,
              letterSpacing: -1,
              color: t.text,
              marginTop: 12,
              marginBottom: 23,
            }}
          >
            {money(balance(data.transactions))}
          </Text>
          <View
            style={{
              paddingTop: 18,
              borderTopWidth: 1,
              borderColor: t.border,
              gap: 10,
            }}
          >
            <Text style={[s.small, { lineHeight: 21 }]}>
              Keep track of the small costs that come with showing up.
            </Text>
            <Button
              t={t}
              kind="outline"
              icon={Plus}
              onPress={() => open("transaction")}
            >
              Record a transaction
            </Button>
          </View>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => go("/calendar")}
        style={[
          s.between,
          { padding: 22, borderRadius: 22, backgroundColor: t.tint },
        ]}
      >
        <View style={[s.row, { gap: 15 }]}>
          <CalendarDays size={23} color={t.text} />
          <View style={{ gap: 5 }}>
            <Text
              style={{ fontFamily: font.medium, fontSize: 16, color: t.text }}
            >
              See how your days connect.
            </Text>
            <Text style={[s.small, { fontSize: 12 }]}>
              Attendance, notes, and expenses on your calendar.
            </Text>
          </View>
        </View>
        <ArrowUpRight size={22} color={t.text} />
      </Pressable>
    </View>
  );
}
