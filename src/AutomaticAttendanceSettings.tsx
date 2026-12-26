import React, { useState } from "react";
import { Text, View } from "react-native";
import { Clock3 } from "lucide-react-native";
import Pressable from "./SoundPressable";
import DateTimeField from "./DateTimeField";
import { useAttendanceAutomation } from "./AttendanceAutomation";
import {
  type AttendanceSchedule,
  upcomingScheduleHolidays,
} from "./attendanceSchedule";
import { useStore } from "./store";
import { useApp } from "./shared";
import { Button, styles } from "./ui";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function ScheduleForm({ initial }: { initial: AttendanceSchedule }) {
  const { t, notify, now } = useApp(),
    s = styles(t);
  const { status, save, choose } = useAttendanceAutomation();
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const act = async (action: () => Promise<void>, message: string) => {
    setBusy(true);
    setError("");
    try {
      await action();
      notify(message);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not save. Please retry.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ gap: 16 }}>
      <View style={s.between}>
        <Text style={s.body}>Automatic time-in & time-out</Text>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="Automatic attendance"
          aria-checked={draft.enabled}
          accessibilityState={{ checked: draft.enabled, disabled: busy }}
          disabled={busy}
          onPress={() => setDraft({ ...draft, enabled: !draft.enabled })}
          style={{
            minWidth: 52,
            minHeight: 44,
            padding: 8,
            borderRadius: 14,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: draft.enabled ? t.text : t.raised,
          }}
        >
          <Text
            style={[s.small, { color: draft.enabled ? t.inverse : t.muted }]}
          >
            {draft.enabled ? "On" : "Off"}
          </Text>
        </Pressable>
      </View>
      <Text style={s.small}>Repeat on these days</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
        {[1, 2, 3, 4, 5, 6, 0].map((day) => {
          const selected = draft.weekdays.includes(day);
          return (
            <Pressable
              key={day}
              accessibilityRole="checkbox"
              accessibilityLabel={weekdays[day]}
              aria-checked={selected}
              accessibilityState={{ checked: selected, disabled: busy }}
              disabled={busy}
              onPress={() =>
                setDraft({
                  ...draft,
                  weekdays: selected
                    ? draft.weekdays.filter((value) => value !== day)
                    : [...draft.weekdays, day].sort(),
                })
              }
              style={{
                minWidth: 44,
                minHeight: 44,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: selected ? t.text : t.border,
                backgroundColor: selected ? t.text : t.surface,
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 9,
              }}
            >
              <Text
                style={[s.small, { color: selected ? t.inverse : t.muted }]}
              >
                {weekdays[day]}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
        <View style={{ flex: 1, minWidth: 200 }}>
          <DateTimeField
            label="Automatic time-in"
            mode="time"
            t={t}
            value={draft.timeIn}
            disabled={busy}
            onChange={(timeIn) => setDraft({ ...draft, timeIn })}
          />
        </View>
        <View style={{ flex: 1, minWidth: 200 }}>
          <DateTimeField
            label="Automatic time-out"
            mode="time"
            t={t}
            value={draft.timeOut}
            disabled={busy}
            onChange={(timeOut) => setDraft({ ...draft, timeOut })}
          />
        </View>
      </View>
      <Text style={[s.small, { lineHeight: 21 }]}>
        Philippine time (Asia/Manila). New schedules begin with the next
        time-in; they do not add hours from before you saved. Pausing or editing
        keeps an active shift’s original time-out. You can still clock out early
        and correct entries for breaks or absences.
      </Text>
      {!status?.backgroundReady && (
        <Text style={s.small}>
          Background attendance is not available on your account yet. You can
          configure your times, but enabling requires the service to be ready.
        </Text>
      )}
      {error ? (
        <Text accessibilityRole="alert" style={s.small}>
          {error}
        </Text>
      ) : null}
      <Button
        t={t}
        disabled={busy || (draft.enabled && !status?.backgroundReady)}
        onPress={() =>
          void act(() => save(draft), "Automatic attendance schedule saved.")
        }
      >
        {busy ? "Saving…" : "Save schedule"}
      </Button>
      {status?.schedule?.enabled && (
        <View
          style={{
            gap: 14,
            borderTopWidth: 1,
            borderColor: t.border,
            paddingTop: 18,
          }}
        >
          <Text style={s.body}>Upcoming holiday decisions</Text>
          <Text style={[s.small, { lineHeight: 20 }]}>
            Non-working holidays pause by default. Choose before time-out to
            keep your schedule on a holiday. Special working days follow your
            normal schedule.
          </Text>
          {upcomingScheduleHolidays(status, now, 90).map((holiday) => (
            <View key={holiday.holiday_date} style={{ gap: 9 }}>
              <Text style={s.small}>
                {holiday.holiday_date} · {holiday.name}
              </Text>
              <Text style={s.small}>
                {status.choices[holiday.holiday_date] === false
                  ? "Your schedule will continue"
                  : status.choices[holiday.holiday_date] === true
                    ? "Attendance will pause"
                    : "Awaiting your choice · paused by default"}
              </Text>
              <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
                <Button
                  t={t}
                  kind="outline"
                  small
                  disabled={busy}
                  onPress={() =>
                    void act(
                      () => choose(holiday.holiday_date, true),
                      "Attendance will pause on this holiday.",
                    )
                  }
                >
                  Pause this day
                </Button>
                <Button
                  t={t}
                  kind="outline"
                  small
                  disabled={busy}
                  onPress={() =>
                    void act(
                      () => choose(holiday.holiday_date, false),
                      "Your schedule will continue on this holiday.",
                    )
                  }
                >
                  Keep my schedule
                </Button>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
export default function AutomaticAttendanceSettings() {
  const { t } = useApp(),
    s = styles(t);
  const session = useStore((state) => state.session);
  const { status, loading, error, refresh } = useAttendanceAutomation();
  return (
    <View style={[s.panel, { gap: 16 }]}>
      <View style={s.row}>
        <Clock3 size={20} color={t.text} />
        <Text style={[s.body, { fontSize: 18 }]}>Automatic attendance</Text>
      </View>
      <Text style={[s.small, { lineHeight: 21 }]}>
        Set your weekly hours once. Your account logs scheduled time even while
        INO is closed, and your progress updates when you return. Philippine
        holiday notifications let you choose whether to pause.
      </Text>
      {!session ? (
        <Text style={s.small}>
          Sign in and sync your account to use automatic attendance.
        </Text>
      ) : status ? (
        <ScheduleForm
          key={`${session.user.id}:${status.schedule?.version ?? 0}`}
          initial={
            status.schedule ?? {
              enabled: false,
              weekdays: [1, 2, 3, 4, 5],
              timeIn: "08:00",
              timeOut: "17:00",
              version: 0,
            }
          }
        />
      ) : (
        <>
          <Text style={s.small}>{error || "Loading your schedule…"}</Text>
          <Button
            t={t}
            kind="outline"
            small
            disabled={loading}
            onPress={() => void refresh()}
          >
            Retry
          </Button>
        </>
      )}
    </View>
  );
}
