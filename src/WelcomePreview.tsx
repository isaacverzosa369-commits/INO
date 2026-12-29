import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Check, Clock3, NotebookPen } from "lucide-react-native";
import { mascotSources } from "./mascots";
import { font } from "./ui";

export default function WelcomePreview({ height }: { height: number }) {
  const compact = height < 150;
  return (
    <View
      accessible
      accessibilityLabel="Example INO workspace: internship hours tracked and a journal entry saved"
      pointerEvents="none"
      style={{ height, width: "100%" }}
    >
      <View style={s.backdrop} />
      <View
        style={[
          s.hours,
          { bottom: compact ? 16 : 26, padding: compact ? 10 : 16 },
        ]}
      >
        <View style={s.cardHeading}>
          <View style={[s.clock, compact && { width: 20, height: 20 }]}>
            <Clock3 size={compact ? 12 : 15} color="#4561C9" />
          </View>
          <Text style={s.label}>HOURS / PREVIEW</Text>
        </View>
        <View style={[s.total, { marginTop: compact ? 5 : 14 }]}>
          <Text
            style={[
              s.number,
              { fontSize: compact ? 26 : 38, lineHeight: compact ? 28 : 42 },
            ]}
          >
            240
          </Text>
          <Text style={s.goal}>/ 600 hrs</Text>
        </View>
        <View style={[s.track, { marginTop: compact ? 4 : 13 }]}>
          <View style={s.progress} />
        </View>
        {!compact && (
          <Text style={s.progressNote}>A little closer, every day.</Text>
        )}
      </View>
      <Image
        source={mascotSources.welcome}
        accessibilityIgnoresInvertColors
        resizeMode="contain"
        style={{
          position: "absolute",
          right: -8,
          bottom: 22,
          width: height * 0.67,
          height: height * 0.99,
        }}
      />
      <View style={[s.journal, { minHeight: compact ? 34 : 48 }]}>
        <NotebookPen size={compact ? 15 : 18} color="#4561C9" />
        <Text style={[s.journalText, { fontSize: compact ? 10 : 12 }]}>
          My first day, documented.
        </Text>
        <View style={s.saved}>
          <Check size={12} color="#4561C9" />
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 12,
    width: "62%",
    backgroundColor: "#F0F3FA",
    borderRadius: 32,
  },
  hours: {
    position: "absolute",
    left: 0,
    top: 14,
    width: "88%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E6E9EE",
    borderRadius: 23,
    padding: 16,
    boxShadow: "0px 10px 24px rgba(26,39,71,0.06)",
  },
  cardHeading: { flexDirection: "row", alignItems: "center", gap: 7 },
  clock: {
    width: 27,
    height: 27,
    borderRadius: 9,
    backgroundColor: "#EEF2FC",
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: font.medium,
    fontSize: 8,
    letterSpacing: 0.8,
    color: "#677180",
  },
  total: { flexDirection: "row", alignItems: "baseline", gap: 7 },
  number: {
    fontFamily: font.medium,
    color: "#191E27",
    letterSpacing: -1.7,
    lineHeight: 42,
  },
  goal: { fontFamily: font.regular, fontSize: 11, color: "#7D8592" },
  track: {
    height: 5,
    width: "64%",
    backgroundColor: "#EBEEF4",
    borderRadius: 5,
    overflow: "hidden",
  },
  progress: {
    height: "100%",
    width: "40%",
    backgroundColor: "#526BCA",
    borderRadius: 5,
  },
  progressNote: {
    fontFamily: font.regular,
    fontSize: 9,
    color: "#7D8592",
    marginTop: 10,
  },
  journal: {
    position: "absolute",
    bottom: 0,
    left: 12,
    right: 24,
    borderRadius: 15,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderWidth: 1,
    borderColor: "#E6E9EE",
    backgroundColor: "#FFFFFF",
    boxShadow: "0px 7px 16px rgba(26,39,71,0.04)",
  },
  journalText: { flex: 1, fontFamily: font.medium, color: "#414A58" },
  saved: {
    width: 21,
    height: 21,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#EEF2FC",
  },
});
