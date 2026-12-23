import {
  NotebookEntrance,
  CompanionCard,
  ActionMotion,
} from "./NotebookMotion";
import GettingStarted from "./GettingStarted";
import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import {
  ArrowUpRight,
  Clock3,
  FileText,
  NotebookPen,
  Plus,
  Wallet,
} from "lucide-react-native";
import Pressable from "./SoundPressable";
import { balance, dayKey, elapsed } from "./domain";
import { font, money, styles } from "./ui";
import { Heading } from "./ui";
import { JournalRows, Tracker, useApp } from "./shared";
import { mascotSources } from "./mascots";

export default function MobileOverview() {
  const { data, t, now, go, open } = useApp();
  const s = styles(t);
  const [guideOpen, setGuideOpen] = useState(false);
  const records = data.attendance.filter((entry) => entry.end);
  const total = records.reduce((sum, entry) => sum + elapsed(entry), 0);
  const credited = total / 3600000;
  const target = data.settings.requiredHours;
  const progress = Math.min(
    100,
    Math.max(0, (credited / Math.max(1, target)) * 100),
  );
  const days = new Set(
    records.map((entry) => dayKey(entry.start, data.settings.timezone)),
  ).size;
  const today = dayKey(now, data.settings.timezone);
  const month = today.slice(0, 7);
  const spent = data.transactions
    .filter((entry) => entry.date.startsWith(month) && entry.kind === "expense")
    .reduce((sum, entry) => sum + entry.amount, 0);
  const recent = [...data.journals]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 2);
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: data.settings.timezone,
    }).format(now),
  );
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const name = data.settings.name.trim().split(/\s+/)[0];
  const actionItems = [
    { label: "Log time", icon: Clock3, action: () => go("/attendance") },
    { label: "Write", icon: NotebookPen, action: () => open("journal") },
    { label: "Expense", icon: Wallet, action: () => open("transaction") },
    { label: "Reports", icon: FileText, action: () => go("/reports") },
  ];
  return (
    <NotebookEntrance>
      <GettingStarted
        key={guideOpen ? "open" : "closed"}
        visible={guideOpen}
        onClose={() => setGuideOpen(false)}
      />
      <View>
        <Text style={[m.date, { color: t.muted }]}>
          {new Intl.DateTimeFormat("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            timeZone: data.settings.timezone,
          }).format(now)}
        </Text>
        <Text style={[m.greeting, { color: t.text }]}>
          {greeting}
          {name ? `, ${name}` : ""}.
        </Text>
        <Text style={[m.intro, { color: t.muted }]}>
          A little progress, every single day.
        </Text>
      </View>
      <CompanionCard t={t} />
      <View>
        <Heading t={t} title="Make it a good day" />
        <View style={m.actions}>
          {actionItems.map(({ label, icon: Icon, action }) => (
            <ActionMotion key={label} label={label} onPress={action}>
              <View
                style={[
                  m.actionIcon,
                  { backgroundColor: t.surface, borderColor: t.border },
                ]}
              >
                <Icon size={22} strokeWidth={1.6} color={t.text} />
              </View>
              <Text style={[m.actionLabel, { color: t.text }]}>{label}</Text>
            </ActionMotion>
          ))}
        </View>
      </View>
      {!data.settings.name && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Set up your notebook"
          onPress={() => setGuideOpen(true)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            borderWidth: 1,
            borderColor: t.border,
            backgroundColor: t.surface,
            borderRadius: 18,
            padding: 17,
          }}
        >
          <NotebookPen size={21} color={t.text} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text
              style={{ fontFamily: font.medium, fontSize: 14, color: t.text }}
            >
              A notebook with your name on it.
            </Text>
            <Text
              style={{ fontFamily: font.regular, fontSize: 12, color: t.muted }}
            >
              Set your name and training goal.
            </Text>
          </View>
          <ArrowUpRight size={18} color={t.text} />
        </Pressable>
      )}
      <Tracker />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="View internship attendance progress"
        onPress={() => go("/attendance")}
        style={({ pressed }: any) => [
          m.progress,
          {
            backgroundColor: t.surface,
            borderColor: t.border,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <View style={s.between}>
          <Text style={[m.sectionLabel, { color: t.muted }]}>
            THE BIGGER PICTURE
          </Text>
          <ArrowUpRight size={18} color={t.muted} />
        </View>
        <View style={[s.between, { alignItems: "flex-end", marginTop: 15 }]}>
          <Text style={[m.hours, { color: t.text }]}>
            {Math.floor(credited)}
            <Text style={[m.target, { color: t.muted }]}> / {target} h</Text>
          </Text>
          <Text style={[m.percent, { color: t.text }]}>
            {Math.floor(progress)}%
          </Text>
        </View>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Internship hours completed"
          accessibilityValue={{ min: 0, max: 100, now: Math.floor(progress) }}
          style={[m.track, { backgroundColor: t.border }]}
        >
          <View
            style={{
              width: `${progress}%`,
              height: "100%",
              borderRadius: 4,
              backgroundColor: t.accent,
            }}
          />
        </View>
        <View style={s.between}>
          <Text style={[m.detail, { color: t.muted }]}>
            {days} working {days === 1 ? "day" : "days"} completed
          </Text>
          <Text style={[m.detail, { color: t.muted }]}>
            {Math.ceil(Math.max(0, target - credited))}h to go
          </Text>
        </View>
      </Pressable>
      <View style={m.metricRow}>
        {[
          {
            label: "This month's expenses",
            value: money(spent, data.settings.currency),
            icon: Wallet,
            path: "/expenses",
          },
          {
            label: "Journal entries",
            value: String(data.journals.length).padStart(2, "0"),
            icon: NotebookPen,
            path: "/journal",
          },
        ].map(({ label, value, icon: Icon, path }) => (
          <Pressable
            key={path}
            accessibilityRole="button"
            onPress={() => go(path)}
            style={({ pressed }: any) => [
              m.metric,
              {
                borderColor: t.border,
                backgroundColor: t.surface,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Icon size={18} color={t.muted} />
            <Text
              adjustsFontSizeToFit
              numberOfLines={1}
              style={[m.metricNumber, { color: t.text }]}
            >
              {value}
            </Text>
            <Text style={[m.detail, { color: t.muted }]}>{label}</Text>
          </Pressable>
        ))}
      </View>
      <View>
        <Heading
          t={t}
          title="From your notebook"
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View all journal entries"
              onPress={() => go("/journal")}
              style={m.textAction}
            >
              <Text style={[m.detail, { color: t.text }]}>View all</Text>
              <ArrowUpRight size={15} color={t.text} />
            </Pressable>
          }
        />
        <View
          style={[
            m.journal,
            { backgroundColor: t.surface, borderColor: t.border },
          ]}
        >
          {recent.length ? (
            <JournalRows entries={recent} />
          ) : (
            <View style={{ gap: 12 }}>
              <Text style={[m.emptyTitle, { color: t.text }]}>
                The first page is yours.
              </Text>
              <Text style={[m.intro, { color: t.muted }]}>
                A new skill, a small win, a lesson learned. Give it a place in
                your notebook.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => open("journal")}
                style={[m.write, { backgroundColor: t.action }]}
              >
                <Plus size={17} color={t.inverse} />
                <Text
                  style={{
                    fontFamily: font.medium,
                    color: t.inverse,
                    fontSize: 13,
                  }}
                >
                  Write your first entry
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="View allowance and expenses"
        onPress={() => go("/expenses")}
        style={[m.allowance, { borderColor: t.border }]}
      >
        <View style={{ gap: 6 }}>
          <Text style={[m.detail, { color: t.muted }]}>
            Your allowance balance
          </Text>
          <Text style={[m.balance, { color: t.text }]}>
            {money(balance(data.transactions), data.settings.currency)}
          </Text>
        </View>
        <ArrowUpRight size={22} color={t.muted} />
      </Pressable>
    </NotebookEntrance>
  );
}
const m = StyleSheet.create({
  date: { fontFamily: font.medium, fontSize: 11, letterSpacing: 0.5 },
  greeting: {
    fontFamily: font.bold,
    fontSize: 31,
    letterSpacing: -0.9,
    lineHeight: 38,
    marginTop: 8,
  },
  intro: {
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 4,
  },
  companion: {
    position: "relative",
    overflow: "visible",
    marginTop: 20,
    borderRadius: 22,
    padding: 18,
    paddingRight: 112,
    minHeight: 118,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  companionTitle: { fontFamily: font.bold, fontSize: 17, lineHeight: 23 },
  companionCopy: {
    fontFamily: font.regular,
    fontSize: 12,
    lineHeight: 19,
    maxWidth: 180,
  },
  mascot: {
    position: "absolute",
    right: 0,
    bottom: -3,
    width: 118,
    height: 158,
    resizeMode: "contain",
    zIndex: 1,
  },
  actions: { flexDirection: "row", gap: 10, justifyContent: "space-between" },
  action: { flex: 1, alignItems: "center", gap: 9, minHeight: 82 },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    borderWidth: 1,
    shadowColor: "#000000",
    shadowOpacity: 0.035,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    justifyContent: "center",
    alignItems: "center",
  },
  actionLabel: { fontFamily: font.medium, fontSize: 11 },
  progress: { borderRadius: 23, borderWidth: 1, padding: 21 },
  sectionLabel: { fontFamily: font.medium, fontSize: 10, letterSpacing: 1 },
  hours: { fontFamily: font.medium, fontSize: 43, letterSpacing: -1.4 },
  target: { fontFamily: font.regular, fontSize: 15, letterSpacing: 0 },
  percent: { fontFamily: font.medium, fontSize: 17, marginBottom: 6 },
  track: {
    height: 6,
    borderRadius: 4,
    overflow: "hidden",
    marginTop: 15,
    marginBottom: 12,
  },
  detail: { fontFamily: font.regular, fontSize: 11, lineHeight: 17 },
  metricRow: { flexDirection: "row", gap: 12 },
  metric: { flex: 1, padding: 17, gap: 10, borderRadius: 20, borderWidth: 1 },
  metricNumber: { fontFamily: font.medium, fontSize: 24, letterSpacing: -0.6 },
  textAction: {
    flexDirection: "row",
    gap: 5,
    minHeight: 44,
    alignItems: "center",
  },
  journal: { padding: 19, borderWidth: 1, borderRadius: 21 },
  emptyTitle: { fontFamily: font.medium, fontSize: 20 },
  write: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  allowance: {
    paddingVertical: 18,
    borderTopWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  balance: { fontFamily: font.medium, fontSize: 24, letterSpacing: -0.6 },
});
