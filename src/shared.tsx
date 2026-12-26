import { PurchaseLocation, manilaTime, parsePin } from "./PurchaseLocation";
import Pressable from "./SoundPressable";
import React, { createContext, useContext, useState } from "react";
import { Text, View } from "react-native";
import {
  Pencil,
  ArrowUpRight,
  Clock3,
  Coffee,
  NotebookPen,
  Play,
  Plus,
  Square,
  Trash2,
  Wallet,
} from "lucide-react-native";
import {
  Attendance,
  Data,
  Journal,
  Transaction,
  dayKey,
  elapsed,
  hours,
  timer,
} from "./domain";
import { Dialog } from "./Editor";
import {
  Button,
  Empty,
  Theme,
  dateLabel,
  font,
  money,
  styles,
  themes,
  timeLabel,
} from "./ui";
export function TourTarget({
  children,
  enabled = true,
}: {
  enabled?: boolean;
  children: React.ReactNode;
}) {
  const { tutorialTarget, tourPath } = useApp();
  if (!enabled || !tourPath) return <>{children}</>;
  return (
    <View
      testID="tutorial-target"
      style={tourPath === "/attendance" ? { alignSelf: "center" } : undefined}
      ref={tutorialTarget}
      collapsable={false}
    >
      {children}
    </View>
  );
}
export type AppContext = {
  tourPath: string | null;
  tutorialTarget: React.RefObject<React.ComponentRef<typeof View> | null>;
  setTourPath: (path: string | null) => void;
  startTutorial: () => void;
  setTheme: (mode: Data["settings"]["theme"]) => void;
  data: Data;
  t: Theme;
  compact: boolean;
  now: number;
  saving: boolean;
  leaving: boolean;
  leaveWorkspace: () => Promise<void>;
  open: (d: Dialog) => void;
  edit: (j: Journal) => void;
  editAttendance: (a: Attendance) => void;
  go: (path: string) => void;
  run: (fn: (d: Data) => Data, message?: string) => Promise<boolean>;
  notify: (m: string) => void;
  remove: (label: string, fn: () => void) => void;
  timerAction: (a: "in" | "break" | "resume" | "out") => void;
};
export const Context = createContext<AppContext>(null!);
export const useApp = () => useContext(Context);
export function PageTitle({
  title,
  subtitle,
  action,
  eyebrow,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
  eyebrow?: string;
}) {
  const { t, compact } = useApp(),
    s = styles(t);
  return (
    <View
      style={{
        flexDirection: compact ? "column" : "row",
        alignItems: compact ? "flex-start" : "center",
        justifyContent: "space-between",
        gap: compact ? 16 : 22,
        marginBottom: compact ? 25 : 30,
      }}
    >
      <View style={{ flexShrink: 1 }}>
        {eyebrow && <Text style={s.eyebrow}>{eyebrow}</Text>}
        <Text
          style={[
            s.title,
            compact && {
              fontSize: 28,
              lineHeight: 35,
              letterSpacing: -0.8,
              marginTop: 0,
            },
          ]}
        >
          {title}
        </Text>
        <Text style={s.subtitle}>{subtitle}</Text>
      </View>
      {action}
    </View>
  );
}
export function Tracker() {
  const { data, t, compact, now, saving, timerAction, open } = useApp(),
    s = styles(t),
    active = data.attendance.find((a) => !a.end),
    paused = active?.breaks.some((b) => !b.end);
  return (
    <View
      style={{
        backgroundColor: "#191919",
        borderWidth: 1,
        borderColor: "#343434",
        borderRadius: 24,
        padding: compact ? 20 : 28,
        minHeight: compact ? 270 : 340,
      }}
    >
      <View style={s.between}>
        <View style={s.row}>
          <Clock3 size={16} color="#C7C7C7" />
          <Text
            style={{ fontFamily: font.medium, fontSize: 12, color: "#C0D0DA" }}
          >
            Time tracker
          </Text>
        </View>
        <View
          style={{
            borderWidth: 1,
            borderColor: "#2b2b2b",
            borderRadius: 20,
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 9,
            paddingVertical: 6,
            gap: 6,
          }}
        >
          <View
            style={{
              width: 5,
              height: 5,
              borderRadius: 4,
              backgroundColor: active
                ? paused
                  ? "#999999"
                  : "#FFFFFF"
                : "#C0D0DA",
            }}
          />
          <Text
            style={{ color: "#C0D0DA", fontFamily: font.regular, fontSize: 10 }}
          >
            {active ? (paused ? "On a break" : "Clocked in") : "Not clocked in"}
          </Text>
        </View>
      </View>
      <View
        style={{
          alignItems: "center",
          paddingVertical: compact ? 22 : 34,
          gap: 8,
        }}
      >
        <Text
          style={{
            fontSize: compact ? 42 : 60,
            fontFamily: font.regular,
            fontWeight: "300",
            color: "#fafafa",
            letterSpacing: -2,
            fontVariant: ["tabular-nums"],
          }}
        >
          {timer(active ? elapsed(active, now) : 0)}
        </Text>
        <Text
          style={{ fontFamily: font.regular, fontSize: 13, color: "#A3A3A3" }}
        >
          {active
            ? `Started at ${timeLabel(active.start, data.settings.timezone)} · breaks excluded`
            : "Your next session starts here"}
        </Text>
      </View>
      <TourTarget>
        <View
          style={{ flexDirection: "row", justifyContent: "center", gap: 10 }}
        >
          {active ? (
            <>
              <Button
                t={themes.dark}
                kind="outline"
                icon={paused ? Play : Coffee}
                onPress={() => timerAction(paused ? "resume" : "break")}
                disabled={saving}
              >
                {paused ? "Resume" : "Start break"}
              </Button>
              <Button
                t={themes.dark}
                icon={Square}
                onPress={() => timerAction("out")}
                disabled={saving}
              >
                Clock out
              </Button>
            </>
          ) : (
            <Button
              t={themes.dark}
              icon={Play}
              onPress={() => timerAction("in")}
              disabled={saving}
            >
              Clock in
            </Button>
          )}
        </View>
      </TourTarget>
      <Pressable
        accessibilityRole="button"
        onPress={() => open("manual")}
        style={{ alignSelf: "center", padding: 14, marginBottom: -12 }}
      >
        <Text
          style={{ fontSize: 12, color: "#A3A3A3", fontFamily: font.regular }}
        >
          Add time manually ↗
        </Text>
      </Pressable>
    </View>
  );
}
export function AttendanceList({
  records,
  condensed = false,
}: {
  records: Attendance[];
  condensed?: boolean;
}) {
  const { data, t, compact, now, editAttendance } = useApp(),
    s = styles(t);
  const short = compact || condensed;
  return records.length ? (
    <View>
      {!short && (
        <View
          style={[
            s.listRow,
            { backgroundColor: t.raised, paddingHorizontal: 12 },
          ]}
        >
          {["Date", "Clock in", "Clock out", "Breaks", "Credited time"].map(
            (x, i) => (
              <Text
                key={x}
                style={[s.cell, s.eyebrow, { flex: i === 0 ? 1.25 : 1 }]}
              >
                {x}
              </Text>
            ),
          )}
        </View>
      )}
      {records.map((a) => (
        <View
          key={a.id}
          style={[s.listRow, { paddingHorizontal: short ? 0 : 12 }]}
        >
          <View style={{ flex: 1.25, gap: 5 }}>
            <Text style={s.body}>
              {dateLabel(dayKey(a.start, data.settings.timezone))}
            </Text>
            <Text style={s.small}>
              {new Date(a.start).toLocaleDateString("en-PH", {
                weekday: "short",
                timeZone: data.settings.timezone,
              })}
              {a.id.startsWith("auto-")
                ? " · Scheduled"
                : a.note
                  ? " · Manual"
                  : ""}
            </Text>
          </View>
          {!short && (
            <>
              <Text style={s.cell}>
                {timeLabel(a.start, data.settings.timezone)}
              </Text>
              <Text style={s.cell}>
                {a.end
                  ? timeLabel(a.end, data.settings.timezone)
                  : "In progress"}
              </Text>
              <Text style={s.cell}>
                {a.breaks.length
                  ? hours(
                      a.breaks.reduce(
                        (n, b) => n + ((b.end ?? now) - b.start),
                        0,
                      ),
                    )
                  : "—"}
              </Text>
            </>
          )}
          <Text
            style={[s.cell, { textAlign: "right", fontFamily: font.medium }]}
          >
            {hours(elapsed(a, now))}
            {!a.end ? " *" : ""}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Correct attendance"
            onPress={() => editAttendance(a)}
            style={s.iconButton}
          >
            <Pencil size={14} color={t.muted} />
          </Pressable>
        </View>
      ))}
    </View>
  ) : (
    <Empty
      t={t}
      icon={Clock3}
      title="A fresh start"
      body="Clock in to record your first day. Your attendance and credited hours will appear here."
    />
  );
}
export function JournalRows({ entries }: { entries: Journal[] }) {
  const { t, edit, open } = useApp(),
    s = styles(t);
  return entries.length ? (
    <>
      {entries.map((j) => (
        <Pressable
          accessibilityRole="button"
          key={j.id}
          onPress={() => edit(j)}
          style={({ hovered }: any) => [
            s.listRow,
            hovered && { backgroundColor: t.raised },
          ]}
        >
          <View
            style={{ width: 44, alignItems: "center", gap: 3, paddingRight: 8 }}
          >
            <Text style={s.small}>
              {new Date(j.date + "T12:00")
                .toLocaleDateString("en-PH", { month: "short" })
                .toUpperCase()}
            </Text>
            <Text
              style={{ color: t.text, fontFamily: font.medium, fontSize: 22 }}
            >
              {j.date.slice(-2)}
            </Text>
          </View>
          <View style={{ flex: 1, gap: 7 }}>
            <Text numberOfLines={1} style={s.body}>
              {j.title}
            </Text>
            <Text numberOfLines={1} style={s.small}>
              {j.body || "No notes added yet."}
            </Text>
          </View>
          <ArrowUpRight size={16} color={t.muted} />
        </Pressable>
      ))}
    </>
  ) : (
    <Empty
      t={t}
      icon={NotebookPen}
      title="Your journey, in your words"
      body="Capture what you worked on, what you learned, and the little things worth remembering."
      action={
        <Button
          t={t}
          kind="outline"
          small
          onPress={() => open("journal")}
          icon={Plus}
        >
          Write your first entry
        </Button>
      }
    />
  );
}
function EditPin({ item }: { item: Transaction }) {
  const [locating, setLocating] = useState(false);
  const { t, run, saving } = useApp();
  const [open, setOpen] = useState(false),
    [coords, setCoords] = useState(""),
    [time, setTime] = useState(""),
    [error, setError] = useState("");
  if (!open)
    return (
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setCoords(item.pin ? item.pin.lat + ", " + item.pin.lon : "");
          setTime(item.pin?.time ?? manilaTime());
          setError("");
          setOpen(true);
        }}
      >
        <Text
          style={[
            styles(t).small,
            { textDecorationLine: "underline", paddingVertical: 6 },
          ]}
        >
          {item.pin ? item.pin.time + " - Edit location" : "Add location"}
        </Text>
      </Pressable>
    );
  return (
    <View>
      <PurchaseLocation
        setLocating={setLocating}
        t={t}
        value={coords}
        setValue={setCoords}
        time={time}
        setTime={setTime}
      />
      {!!error && <Text style={styles(t).small}>{error}</Text>}
      <Button
        t={t}
        disabled={saving || locating}
        onPress={async () => {
          try {
            const pin = parsePin(coords, time);
            if (
              await run(
                (d) => ({
                  ...d,
                  transactions: d.transactions.map((x) =>
                    x.id === item.id ? { ...x, pin } : x,
                  ),
                }),
                "Location updated.",
              )
            )
              setOpen(false);
          } catch (e) {
            setError(String(e));
          }
        }}
      >
        Save location
      </Button>
      <Button t={t} kind="quiet" onPress={() => setOpen(false)}>
        Cancel
      </Button>
    </View>
  );
}
export function TransactionRows({ records }: { records: Transaction[] }) {
  const { data, t, remove, run } = useApp(),
    s = styles(t);
  return records.length ? (
    <>
      {records.map((x) => (
        <View key={x.id}>
          <View style={s.listRow}>
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 30,
                backgroundColor: t.raised,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ArrowUpRight
                size={17}
                color={t.muted}
                style={{
                  transform: [
                    { rotate: x.kind === "income" ? "180deg" : "0deg" },
                  ],
                }}
              />
            </View>
            <View style={{ flex: 1, gap: 5 }}>
              <Text style={s.body}>{x.note || x.category}</Text>
              <Text style={s.small}>
                {x.category} · {dateLabel(x.date)}
              </Text>
            </View>
            <Text style={[s.body, { fontVariant: ["tabular-nums"] }]}>
              {x.kind === "income" ? "+" : "−"}
              {money(x.amount, data.settings.currency)}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Delete ${x.note || x.category}`}
              onPress={() =>
                remove("this transaction", () =>
                  run(
                    (d) => ({
                      ...d,
                      transactions: d.transactions.filter((a) => a.id !== x.id),
                    }),
                    "Transaction deleted.",
                  ),
                )
              }
              style={s.iconButton}
            >
              <Trash2 size={14} color={t.muted} />
            </Pressable>
          </View>
          {x.kind === "expense" && <EditPin item={x} />}
        </View>
      ))}
    </>
  ) : (
    <Empty
      t={t}
      icon={Wallet}
      title="Keep your allowance in view"
      body="Record income and expenses to see where your money goes. Your balance starts at zero."
    />
  );
}
