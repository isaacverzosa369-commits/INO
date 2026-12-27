import { TourTarget } from "./shared";
import React, { useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  NotebookPen,
  Plus,
} from "lucide-react-native";
import Pressable from "./SoundPressable";
import { dayKey, elapsed, hours } from "./domain";
import { Button, Heading, font, styles } from "./ui";
import { AttendanceList, JournalRows, TransactionRows, useApp } from "./shared";
import { usePhilippineHolidays } from "./AttendanceAutomation";
import ExpenseMap from "./ExpenseMap";
export default function NotebookCalendar() {
  const { data, t, now, compact, open } = useApp();
  const s = styles(t);
  const { holidays, years } = usePhilippineHolidays();
  const { width } = useWindowDimensions();
  const stacked = width < 1250;
  const today = dayKey(now, data.settings.timezone);
  const [offset, setOffset] = useState(0),
    [selected, setSelected] = useState(today);
  const selectedHoliday = holidays.find(
    (holiday) => holiday.holiday_date === selected,
  );
  const base = new Date(today + "T12:00:00");
  base.setDate(1);
  base.setMonth(base.getMonth() + offset);
  const year = base.getFullYear(),
    month = base.getMonth();
  const blanks = (base.getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((blanks + count) / 7) * 7;
  const key = (day: number) =>
    year +
    "-" +
    String(month + 1).padStart(2, "0") +
    "-" +
    String(day).padStart(2, "0");
  const sessions = data.attendance.filter(
    (a) => dayKey(a.start, data.settings.timezone) === selected,
  );
  const journals = data.journals.filter((j) => j.date === selected);
  const transactions = data.transactions.filter((x) => x.date === selected);
  return (
    <View style={{ gap: 25 }}>
      <View style={[s.between, { flexWrap: "wrap", gap: 15 }]}>
        <View style={{ gap: 8 }}>
          <Text
            style={{
              fontFamily: font.bold,
              fontSize: compact ? 29 : 37,
              lineHeight: compact ? 36 : 44,
              letterSpacing: -1,
              color: t.text,
            }}
          >
            A place for every day.
          </Text>
          <Text style={[s.small, { lineHeight: 22 }]}>
            Your hours, notes, and Philippine national holidays.
          </Text>
        </View>
        <Button
          t={t}
          kind="outline"
          icon={CalendarDays}
          onPress={() => {
            setOffset(0);
            setSelected(today);
          }}
        >
          Today
        </Button>
      </View>
      <Text style={[s.small, { lineHeight: 20 }]}>
        Philippine time · Official national dates for {years.join(", ")}.
        Additional proclamations are added when confirmed; 2027 Eid dates are
        pending. Local holidays depend on your city or province.
      </Text>
      {!years.includes(year) && (
        <Text style={s.small}>
          Holiday dates for {year} are not available yet. Automatic attendance
          pauses in years without a published calendar.
        </Text>
      )}
      <View
        style={{
          flexDirection: stacked ? "column" : "row",
          gap: 22,
          alignItems: "stretch",
        }}
      >
        <View
          style={[
            s.panel,
            { flex: stacked ? undefined : 1.5, padding: compact ? 14 : 24 },
          ]}
        >
          <TourTarget>
            <View style={[s.between, { paddingBottom: 22 }]}>
              <View>
                <Text
                  style={{
                    fontFamily: font.medium,
                    fontSize: compact ? 23 : 29,
                    letterSpacing: -0.7,
                    color: t.text,
                  }}
                >
                  {base.toLocaleDateString("en-US", { month: "long" })}
                </Text>
                <Text
                  style={{
                    fontFamily: font.regular,
                    fontSize: 12,
                    color: t.muted,
                    marginTop: 5,
                  }}
                >
                  {year} / Your internship calendar
                </Text>
              </View>
              <View style={[s.row, { gap: 6 }]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Previous month"
                  onPress={() => setOffset((v) => v - 1)}
                  style={[
                    s.iconButton,
                    { backgroundColor: t.raised, borderRadius: 15 },
                  ]}
                >
                  <ArrowLeft size={18} color={t.text} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Next month"
                  onPress={() => setOffset((v) => v + 1)}
                  style={[
                    s.iconButton,
                    { backgroundColor: t.raised, borderRadius: 15 },
                  ]}
                >
                  <ArrowRight size={18} color={t.text} />
                </Pressable>
              </View>
            </View>
          </TourTarget>
          <View style={{ flexDirection: "row", marginBottom: 7 }}>
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <Text
                key={day}
                style={{
                  width: "14.2857%",
                  textAlign: "center",
                  fontFamily: font.medium,
                  fontSize: compact ? 10 : 11,
                  color: t.muted,
                  paddingVertical: 10,
                }}
              >
                {day}
              </Text>
            ))}
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {Array.from({ length: cellCount }, (_, i) => {
              const day = i - blanks + 1;
              if (day < 1 || day > count)
                return (
                  <View
                    key={i}
                    style={{ width: "14.2857%", height: compact ? 64 : 108 }}
                  />
                );
              const date = key(day),
                attendance = data.attendance.filter(
                  (a) => dayKey(a.start, data.settings.timezone) === date,
                ),
                notes = data.journals.filter((j) => j.date === date),
                costs = data.transactions.filter((x) => x.date === date);
              const marked =
                attendance.length + notes.length + costs.length > 0;
              const active = selected === date;
              const holiday = holidays.find(
                (holiday) => holiday.holiday_date === date,
              );

              return (
                <View key={date} style={{ width: "14.2857%", padding: 3 }}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      date +
                      (holiday
                        ? `, ${holiday.name}, ${holiday.kind === "working" ? "special working day" : "non-working holiday"}`
                        : "")
                    }
                    accessibilityState={{ selected: active }}
                    aria-selected={active}
                    onPress={() => setSelected(date)}
                    style={({ pressed }: any) => ({
                      minHeight: compact ? 58 : 102,
                      borderRadius: compact ? 13 : 17,
                      borderWidth: 1,
                      borderColor: active
                        ? t.text
                        : marked
                          ? t.muted
                          : t.border,
                      backgroundColor: active
                        ? t.text
                        : holiday
                          ? t.raised
                          : date === today
                            ? t.tint
                            : t.surface,
                      padding: compact ? 6 : 10,
                      gap: compact ? 5 : 9,
                      opacity: pressed ? 0.75 : 1,
                    })}
                  >
                    {holiday && (
                      <View
                        pointerEvents="none"
                        style={{
                          position: "absolute",
                          top: 0,
                          right: compact ? 8 : 12,
                          width: compact ? 5 : 7,
                          height: compact ? 12 : 18,
                          backgroundColor:
                            holiday.kind === "working"
                              ? "transparent"
                              : active
                                ? t.inverse
                                : t.text,
                          borderWidth: holiday.kind === "working" ? 1 : 0,
                          borderColor: active ? t.inverse : t.muted,
                          borderBottomLeftRadius: 2,
                          borderBottomRightRadius: 2,
                        }}
                      />
                    )}
                    <Text
                      style={{
                        fontFamily: date === today ? font.bold : font.medium,
                        fontSize: compact ? 13 : 17,
                        color: active ? t.inverse : t.text,
                      }}
                    >
                      {day}
                    </Text>
                    {holiday && (
                      <Text
                        numberOfLines={1}
                        style={{
                          fontFamily: font.medium,
                          fontSize: compact ? 8 : 10,
                          color: active ? t.inverse : t.muted,
                        }}
                      >
                        {compact
                          ? holiday.kind === "working"
                            ? "Work"
                            : "Off"
                          : holiday.name}
                      </Text>
                    )}
                    {compact ? (
                      <View
                        style={{ flexDirection: "row", gap: 3, marginTop: 8 }}
                      >
                        {[attendance.length, notes.length, costs.length].map(
                          (value, index) =>
                            value > 0 ? (
                              <View
                                key={index}
                                style={{
                                  width: 3,
                                  height: 3,
                                  borderRadius: 3,
                                  backgroundColor: active ? t.inverse : t.muted,
                                }}
                              />
                            ) : null,
                        )}
                      </View>
                    ) : (
                      <>
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: font.regular,
                            fontSize: 9,
                            color: active ? t.inverse : t.muted,
                          }}
                        >
                          {attendance.length
                            ? hours(
                                attendance.reduce(
                                  (n, a) => n + elapsed(a, now),
                                  0,
                                ),
                              ) + " logged"
                            : ""}
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: font.regular,
                            fontSize: 9,
                            color: active ? t.inverse : t.muted,
                          }}
                        >
                          {notes[0]?.title ||
                            (costs.length
                              ? costs.length + " transactions"
                              : "")}
                        </Text>
                      </>
                    )}
                  </Pressable>
                </View>
              );
            })}
          </View>
          <View
            style={{
              flexDirection: "row",
              gap: 15,
              flexWrap: "wrap",
              paddingTop: 18,
            }}
          >
            {[
              "Non-working holiday",
              "Special working day",
              "Attendance",
              "Journal",
              "Expenses",
            ].map((label, index) => (
              <View
                key={label}
                style={{ flexDirection: "row", gap: 5, alignItems: "center" }}
              >
                <View
                  style={{
                    height: index < 2 ? 8 : 4,
                    width: index < 2 ? 8 : 4,
                    borderRadius: 3,
                    backgroundColor:
                      index === 0
                        ? t.text
                        : index === 1
                          ? "transparent"
                          : t.muted,
                    borderWidth: index === 1 ? 1 : 0,
                    borderColor: t.muted,
                  }}
                />
                <Text
                  style={{
                    fontFamily: font.regular,
                    fontSize: 10,
                    color: t.muted,
                  }}
                >
                  {label}
                </Text>
              </View>
            ))}
          </View>
        </View>
        <View style={[s.panel, { flex: stacked ? undefined : 1 }]}>
          <View
            style={{
              gap: 8,
              paddingBottom: 18,
              borderBottomWidth: 1,
              borderColor: t.border,
              marginBottom: 20,
            }}
          >
            <Text
              style={{
                fontFamily: font.medium,
                fontSize: 10,
                letterSpacing: 1,
                color: t.muted,
              }}
            >
              A PAGE FROM YOUR DAYS
            </Text>
            <Text
              style={{
                fontFamily: font.medium,
                fontSize: 25,
                letterSpacing: -0.6,
                color: t.text,
              }}
            >
              {new Date(selected + "T12:00:00").toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
              })}
            </Text>
            <Text style={s.small}>
              {new Date(selected + "T12:00:00").toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
              })}
            </Text>
          </View>
          {selectedHoliday && (
            <View style={{ gap: 8, paddingBottom: 20 }}>
              <Text style={s.body}>{selectedHoliday.name}</Text>
              <Text style={[s.small, { lineHeight: 20 }]}>
                {selectedHoliday.kind === "working"
                  ? "Special working day · your normal schedule applies"
                  : "Philippine non-working holiday · automatic attendance pauses unless you choose to continue under Time > Set a schedule"}
              </Text>
            </View>
          )}
          <Heading t={t} title="Attendance" />
          <AttendanceList condensed records={sessions} />
          <View style={{ height: 23 }} />
          <Heading t={t} title="Notebook" />
          <JournalRows entries={journals} />
          <View style={{ height: 23 }} />
          <Heading t={t} title="Expenses" />
          <ExpenseMap key={selected} date={selected} />
          <TransactionRows records={transactions} />
        </View>
      </View>
    </View>
  );
}
