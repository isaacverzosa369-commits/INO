import React from "react";
import { Image, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { CalendarDays, NotebookPen } from "lucide-react-native";
import { dayKey, elapsed } from "./domain";
import { font, styles } from "./ui";
import { useApp } from "./shared";
import { mascotSources } from "./mascots";

export default function InternshipProgress() {
  const { data, t } = useApp();
  const s = styles(t);
  const records = data.attendance.filter((record) => record.end);
  const completed =
    records.reduce((sum, record) => sum + elapsed(record), 0) / 3600000;
  const target = data.settings.requiredHours;
  const progress = Math.min(
    100,
    Math.max(0, (completed / Math.max(1, target)) * 100),
  );
  const remaining = Math.max(0, target - completed);
  const days = new Set(
    records.map((record) => dayKey(record.start, data.settings.timezone)),
  ).size;
  const number = (value: number) =>
    value.toLocaleString(undefined, { maximumFractionDigits: 2 });
  const circumference = 2 * Math.PI * 62;
  return (
    <View
      style={[
        s.panel,
        {
          flex: 1.3,
          minHeight: 340,
          padding: 26,
          justifyContent: "space-between",
          overflow: "hidden",
        },
      ]}
    >
      <View style={[s.between, { alignItems: "flex-start" }]}>
        <View style={{ gap: 8, flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
            <NotebookPen size={14} color={t.muted} />
            <Text
              style={{
                fontFamily: font.medium,
                fontSize: 10,
                letterSpacing: 1.3,
                color: t.muted,
              }}
            >
              YOUR NEXT CHAPTER
            </Text>
          </View>
          <Text
            style={{
              fontFamily: font.medium,
              fontSize: 23,
              letterSpacing: -0.6,
              color: t.text,
            }}
          >
            Every hour counts.
          </Text>
        </View>
        <Text
          style={{
            fontFamily: font.medium,
            fontSize: 11,
            color: t.muted,
            backgroundColor: t.raised,
            paddingHorizontal: 10,
            paddingVertical: 7,
            borderRadius: 9,
          }}
        >
          Training progress
        </Text>
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 18,
          flexWrap: "wrap",
          paddingVertical: 18,
        }}
      >
        <View style={{ flex: 1, minWidth: 125, gap: 7 }}>
          <Text
            accessibilityLabel={number(completed) + " hours credited"}
            style={{
              fontFamily: font.medium,
              fontSize: 48,
              letterSpacing: -1.5,
              color: t.text,
              fontVariant: ["tabular-nums"],
            }}
          >
            {number(completed)}
          </Text>
          <Text
            style={{ fontFamily: font.regular, fontSize: 13, color: t.muted }}
          >
            hours credited of {target}
          </Text>
          <View
            style={{
              marginTop: 7,
              width: 34,
              height: 2,
              backgroundColor: t.text,
            }}
          />
          <Text
            style={{
              fontFamily: font.regular,
              fontSize: 12,
              lineHeight: 20,
              color: t.muted,
              marginTop: 3,
              maxWidth: 230,
            }}
          >
            {remaining === 0
              ? "Your training goal is complete."
              : number(remaining) + " hours to your next chapter."}
          </Text>
        </View>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Training goal completed"
          accessibilityValue={{ min: 0, max: 100, now: progress }}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          style={{
            width: 142,
            height: 158,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            pointerEvents="none"
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            <Svg width={142} height={142} viewBox="0 0 142 142">
              <Circle
                cx={71}
                cy={71}
                r={62}
                stroke={t.border}
                strokeWidth={3}
                fill="none"
              />
              <Circle
                cx={71}
                cy={71}
                r={62}
                stroke={t.text}
                strokeWidth={4}
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - progress / 100)}
                strokeLinecap="round"
                rotation={-90}
                origin="71,71"
                opacity={progress > 0 ? 1 : 0}
              />
            </Svg>
          </View>
          <Image
            source={mascotSources.notebook}
            accessibilityLabel="INO cat tracking your internship progress"
            style={{
              width: 101,
              height: 121,
              resizeMode: "contain",
              marginTop: -16,
            }}
          />
          <View
            style={{
              position: "absolute",
              bottom: 0,
              backgroundColor: t.text,
              paddingHorizontal: 13,
              paddingVertical: 7,
              borderRadius: 12,
            }}
          >
            <Text
              style={{ fontFamily: font.medium, fontSize: 11, color: t.bg }}
            >
              {number(progress)}% complete
            </Text>
          </View>
        </View>
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
          paddingTop: 16,
          borderTopWidth: 1,
          borderColor: t.border,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
          <CalendarDays size={15} color={t.muted} />
          <Text
            style={{ fontFamily: font.regular, fontSize: 12, color: t.muted }}
          >
            {days} {days === 1 ? "day" : "days"} completed
          </Text>
        </View>
        <Text
          numberOfLines={1}
          style={{
            fontFamily: font.regular,
            fontSize: 12,
            color: t.muted,
            flex: 1,
            textAlign: "right",
          }}
        >
          {data.settings.company || "Your internship"}
        </Text>
      </View>
    </View>
  );
}
