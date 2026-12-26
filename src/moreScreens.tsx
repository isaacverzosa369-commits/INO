import { TourTarget } from "./shared";
import NotebookCalendar from "./NotebookCalendar";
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
  return <NotebookCalendar />;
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
            <TourTarget enabled={report.key === "attendance"}>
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
            </TourTarget>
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
