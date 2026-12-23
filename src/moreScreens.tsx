import SettingsNotebook from "./SettingsNotebook";
import Pressable from "./SoundPressable";
import CloudAccount from "./CloudAccount";
import React, { useState } from "react";
import { Alert, Platform, Text, View } from "react-native";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  FileText,
  HardDrive,
  Moon,
  NotebookPen,
  Pencil,
  Sun,
  Wallet,
} from "lucide-react-native";
import { dayKey } from "./domain";
import { Button, Heading, dateLabel, money, styles } from "./ui";
import { AttendanceList, PageTitle, TransactionRows, useApp } from "./shared";
import { exportData, exportReport, readBackup } from "./exports";
export function CalendarScreen() {
  const { data, t, compact, now } = useApp(),
    s = styles(t),
    today = dayKey(now),
    [offset, setOffset] = useState(0),
    [selected, setSelected] = useState(today);
  const base = new Date(today + "T12:00");
  base.setDate(1);
  base.setMonth(base.getMonth() + offset);
  const year = base.getFullYear(),
    m = base.getMonth(),
    blanks = (base.getDay() + 6) % 7,
    count = new Date(year, m + 1, 0).getDate(),
    key = (d: number) =>
      `${year}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return (
    <>
      <PageTitle
        title="See how your days connect."
        subtitle="Time, notes, and expenses in one place."
      />
      <View style={[s.grid, compact && { flexDirection: "column" }]}>
        <View style={[s.panel, { flex: 1.5 }]}>
          <Heading
            t={t}
            title={base.toLocaleDateString("en-PH", {
              month: "long",
              year: "numeric",
            })}
            right={
              <View style={s.row}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Previous month"
                  onPress={() => setOffset((v) => v - 1)}
                  style={s.iconButton}
                >
                  <ChevronLeft size={18} color={t.text} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Next month"
                  onPress={() => setOffset((v) => v + 1)}
                  style={s.iconButton}
                >
                  <ChevronRight size={18} color={t.text} />
                </Pressable>
              </View>
            }
          />
          <View style={{ flexDirection: "row" }}>
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
              <Text
                key={i}
                style={[
                  s.small,
                  {
                    width: "14.2857%",
                    textAlign: "center",
                    paddingVertical: 12,
                  },
                ]}
              >
                {d}
              </Text>
            ))}
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {Array.from({ length: blanks + count }, (_, i) => {
              const d = i - blanks + 1,
                date = key(d),
                events = [
                  data.attendance.some((a) => dayKey(a.start) === date),
                  data.journals.some((j) => j.date === date),
                  data.transactions.some((x) => x.date === date),
                ];
              return (
                <View key={i} style={{ width: "14.2857%", padding: 2 }}>
                  {d > 0 ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={date}
                      onPress={() => setSelected(date)}
                      style={{
                        alignItems: "center",
                        justifyContent: "center",
                        height: compact ? 52 : 70,
                        gap: 8,
                        borderRadius: 10,
                        backgroundColor:
                          selected === date
                            ? t.text
                            : date === today
                              ? t.raised
                              : "transparent",
                        borderWidth: date === today ? 1 : 0,
                        borderColor: t.border,
                      }}
                    >
                      <Text
                        style={[
                          s.body,
                          { color: selected === date ? t.inverse : t.text },
                        ]}
                      >
                        {d}
                      </Text>
                      <View style={{ flexDirection: "row", gap: 3 }}>
                        {events.map(
                          (v, n) =>
                            v && (
                              <View
                                key={n}
                                style={{
                                  width: 3,
                                  height: 3,
                                  borderRadius: n === 1 ? 0 : 3,
                                  backgroundColor:
                                    selected === date ? t.inverse : t.muted,
                                }}
                              />
                            ),
                        )}
                      </View>
                    </Pressable>
                  ) : (
                    <View style={{ height: 52 }} />
                  )}
                </View>
              );
            })}
          </View>
        </View>
        <View style={[s.panel, { flex: 1 }]}>
          <Heading t={t} title={dateLabel(selected)} />
          <Text style={s.eyebrow}>ATTENDANCE</Text>
          <AttendanceList
            condensed
            records={data.attendance.filter(
              (a) => dayKey(a.start) === selected,
            )}
          />
          <Text style={[s.eyebrow, { marginTop: 24 }]}>JOURNAL</Text>
          {data.journals
            .filter((j) => j.date === selected)
            .map((j) => (
              <Text key={j.id} style={[s.body, { marginTop: 12 }]}>
                {j.title}
              </Text>
            ))}
          {!data.journals.some((j) => j.date === selected) && (
            <Text style={[s.small, { marginTop: 12 }]}>No journal entry.</Text>
          )}
          <Text style={[s.eyebrow, { marginTop: 24 }]}>TRANSACTIONS</Text>
          <TransactionRows
            records={data.transactions.filter((x) => x.date === selected)}
          />
        </View>
      </View>
    </>
  );
}
export function ReportsScreen() {
  const { data, t, compact, notify } = useApp(),
    s = styles(t);
  return (
    <>
      <PageTitle
        title="Ready for the next step."
        subtitle="Turn your records into clean, school-ready documents."
      />
      <View style={[s.grid, { flexWrap: "wrap" }]}>
        {[
          {
            title: "Daily time record",
            desc: "Clock-in, clock-out, breaks, and credited hours for every completed session.",
            key: "attendance",
            icon: Clock3,
          },
          {
            title: "Internship journal",
            desc: "A dated collection of your daily notes and learning reflections.",
            key: "journal",
            icon: NotebookPen,
          },
          {
            title: "Financial report",
            desc: "Income and expenses in a print-friendly record.",
            key: "expenses",
            icon: Wallet,
          },
        ].map((report) => (
          <View
            style={[s.panel, { minWidth: compact ? "100%" : 250, flex: 1 }]}
            key={report.key}
          >
            <report.icon color={t.muted} size={23} strokeWidth={1.3} />
            <Text style={[s.body, { fontSize: 17, marginTop: 26 }]}>
              {report.title}
            </Text>
            <Text
              style={[
                s.small,
                { lineHeight: 21, marginTop: 10, marginBottom: 24 },
              ]}
            >
              {report.desc}
            </Text>
            <Button
              t={t}
              kind="outline"
              icon={Download}
              onPress={() =>
                exportReport(report.key as any, data).catch((e) =>
                  notify(String(e)),
                )
              }
            >
              Preview & export PDF
            </Button>
          </View>
        ))}
      </View>
      <View style={[s.panel, { marginTop: 24 }]}>
        <Heading t={t} title="Take your data with you" />
        <Text style={[s.small, { lineHeight: 21, marginBottom: 20 }]}>
          Export a complete JSON backup, or download attendance and transactions
          as CSV for Excel.
        </Text>
        <View style={[s.row, { flexWrap: "wrap" }]}>
          <Button
            t={t}
            kind="outline"
            icon={Download}
            onPress={() =>
              exportData(data, "json").catch((e) => notify(String(e)))
            }
          >
            Export backup
          </Button>
          <Button
            t={t}
            kind="outline"
            icon={Download}
            onPress={() =>
              exportData(data, "csv").catch((e) => notify(String(e)))
            }
          >
            Export CSV
          </Button>
        </View>
      </View>
    </>
  );
}
export function SettingsScreen() {
  const { data, t, open, run, notify } = useApp(),
    s = styles(t);
  const restore = async () => {
    try {
      const backup = await readBackup();
      if (!backup) return;
      const apply = () => {
        run(() => backup, "Backup restored on this device.");
      };
      if (Platform.OS === "web") {
        if (
          window.confirm(
            "Replace all records on this device with the selected backup? Export your current data first if you want to keep it.",
          )
        )
          apply();
      } else
        Alert.alert(
          "Replace local data?",
          "Export your current records first if you want to keep them.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Restore", style: "destructive", onPress: apply },
          ],
        );
    } catch (e) {
      notify(String(e));
    }
  };
  return <SettingsNotebook restore={restore} />;
}
