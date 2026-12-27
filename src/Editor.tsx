import { PurchaseLocation, manilaTime, parsePin } from "./PurchaseLocation";
import DateTimeField from "./DateTimeField";
import JournalWriting from "./JournalWriting";
import Pressable from "./SoundPressable";
import React, { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  ScrollView,
  Text,
  View,
  Platform,
} from "react-native";
import { Check, Trash2, X } from "lucide-react-native";
import {
  Attendance,
  Draft,
  Data,
  Journal,
  centavos,
  correctSession,
  dayKey,
  id,
  manualSession,
} from "./domain";
import { Button, Field, Theme, styles } from "./ui";
export type Dialog = "journal" | "transaction" | "manual" | "setup" | null;
export const categories = [
  "Food & meals",
  "Transportation",
  "Rent",
  "Utilities",
  "Groceries",
  "School",
  "Work supplies",
  "Personal",
  "Other",
];
export default function Editor({
  mode,
  attendance,
  onDraft,
  journal,
  data,
  t,
  saving,
  onClose,
  onSave,
  onDelete,
}: {
  mode: Dialog;
  attendance?: Attendance;
  onDraft: (draft: Draft) => Promise<void>;
  journal?: Journal;
  data: Data;
  t: Theme;
  saving: boolean;
  onClose: () => void;
  onSave: (fn: (d: Data) => Data) => Promise<boolean>;
  onDelete?: () => void;
}) {
  const [locating, setLocating] = useState(false);
  const [coords, setCoords] = useState(""),
    [purchaseTime, setPurchaseTime] = useState(manilaTime);
  const draft = data.drafts[journal?.id || "new"];
  const done = useRef(false);
  const [date, setDate] = useState(
      (mode === "journal" ? draft?.date : undefined) ??
        journal?.date ??
        dayKey(attendance?.start ?? Date.now(), data.settings.timezone),
    ),
    [title, setTitle] = useState(
      (mode === "journal" ? draft?.title : undefined) ??
        journal?.title ??
        attendance?.note ??
        "",
    ),
    [body, setBody] = useState(draft?.body ?? journal?.body ?? ""),
    [amount, setAmount] = useState(""),
    [kind, setKind] = useState<"expense" | "income">("expense"),
    [category, setCategory] = useState(categories[0]),
    [start, setStart] = useState(
      attendance
        ? new Date(attendance.start).toLocaleTimeString("en-GB", {
            timeZone: "Asia/Manila",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "08:00",
    ),
    [end, setEnd] = useState(
      attendance?.end
        ? new Date(attendance.end).toLocaleTimeString("en-GB", {
            timeZone: "Asia/Manila",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "17:00",
    ),
    [breakMins, setBreakMins] = useState(
      attendance
        ? String(
            Math.floor(
              attendance.breaks.reduce(
                (n, b) => n + ((b.end ?? Date.now()) - b.start),
                0,
              ) / 60000,
            ),
          )
        : "60",
    ),
    [name, setName] = useState(data.settings.name),
    [bio, setBio] = useState(data.settings.bio ?? ""),
    [program, setProgram] = useState(data.settings.program ?? ""),
    [school, setSchool] = useState(data.settings.school),
    [company, setCompany] = useState(data.settings.company),
    [position, setPosition] = useState(data.settings.position),
    [required, setRequired] = useState(String(data.settings.requiredHours)),
    [daily, setDaily] = useState(String(data.settings.dailyHours)),
    [budget, setBudget] = useState(String(data.settings.allowance / 100)),
    [error, setError] = useState("");
  const s = styles(t);
  useEffect(() => {
    if (mode !== "journal" || done.current || (!title && !body)) return;
    const timer = setTimeout(() => {
      onDraft({ date, title, body }).catch((e) => setError(String(e)));
    }, 500);
    return () => clearTimeout(timer);
  }, [date, title, body, mode]);
  const close = async () => {
    try {
      if (mode === "journal" && !done.current && (title || body))
        await onDraft({ date, title, body });
      onClose();
    } catch (e) {
      setError(String(e));
    }
  };
  const submit = async () => {
    try {
      setError("");
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date
      )
        throw new Error("Choose a valid date.");
      if (mode === "journal") {
        if (!title.trim() && !body.trim())
          throw new Error("Write a few words before saving your entry.");
        const entry: Journal = {
          id: journal?.id || id(),
          date,
          title: title.trim() || body.trim().split(/\r?\n/)[0].slice(0, 80),
          body: body.trim(),
          updatedAt: Date.now(),
        };
        done.current = true;
        const saved = await onSave((d) => ({
          ...d,
          drafts: Object.fromEntries(
            Object.entries(d.drafts).filter(
              ([key]) => key !== (journal?.id || "new"),
            ),
          ),
          journals: [entry, ...d.journals.filter((j) => j.id !== entry.id)],
        }));
        if (!saved) done.current = false;
      }
      if (mode === "transaction") {
        const value = centavos(amount);
        const pin =
          kind === "expense" ? parsePin(coords, purchaseTime) : undefined;
        await onSave((d) => ({
          ...d,
          transactions: [
            {
              id: id(),
              date,
              amount: value,
              ...(pin ? { pin } : {}),
              kind,
              category: kind === "income" ? "Allowance & income" : category,
              note: title.trim(),
            },
            ...d.transactions,
          ],
        }));
      }
      if (mode === "manual") {
        if (
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(start) ||
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(end)
        )
          throw new Error("Choose a valid clock-in and clock-out time.");
        const a = Date.parse(`${date}T${start}:00+08:00`);
        let b = Date.parse(`${date}T${end}:00+08:00`);
        if (b <= a) b += 86400000;
        await onSave((d) => ({
          ...d,
          attendance: attendance
            ? correctSession(
                d.attendance,
                attendance.id,
                a,
                b,
                Number(breakMins),
                title,
              )
            : manualSession(d.attendance, a, b, Number(breakMins), title),
        }));
      }
      if (mode === "setup") {
        if (
          !Number.isFinite(Number(required)) ||
          Number(required) <= 0 ||
          !Number.isFinite(Number(daily)) ||
          Number(daily) <= 0 ||
          Number(daily) > 24
        )
          throw new Error(
            "Enter positive hours and a daily target up to 24 hours.",
          );
        const allowance =
          budget === "0" || budget === "" ? 0 : centavos(budget);
        await onSave((d) => ({
          ...d,
          settings: {
            ...d.settings,
            name: name.trim(),
            bio: bio.trim(),
            program: program.trim(),
            school: school.trim(),
            company: company.trim(),
            position: position.trim(),
            requiredHours: Number(required),
            dailyHours: Number(daily),
            allowance,
          },
        }));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  if (mode === "journal")
    return (
      <JournalWriting
        t={t}
        date={date}
        title={title}
        body={body}
        error={error}
        saving={saving}
        onDate={setDate}
        onTitle={setTitle}
        onBody={setBody}
        onClose={close}
        onSave={submit}
        onDelete={onDelete}
      />
    );
  return (
    <Modal
      visible={!!mode}
      transparent
      animationType="fade"
      onRequestClose={close}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{
          flex: 1,
          justifyContent: "center",
          backgroundColor: "#00000088",
          padding: 16,
        }}
      >
        <View
          style={{
            backgroundColor: t.surface,
            borderColor: t.border,
            borderWidth: 1,
            borderRadius: 28,
            shadowColor: "#000",
            shadowOpacity: 0.2,
            shadowRadius: 40,
            shadowOffset: { width: 0, height: 16 },
            width: "100%",
            maxWidth: 550,
            maxHeight: "92%",
            alignSelf: "center",
          }}
        >
          <View
            style={{
              padding: 24,
              borderBottomWidth: 1,
              borderColor: t.border,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={[s.body, { fontSize: 19 }]}>
              {mode === "transaction"
                ? "Add a transaction"
                : mode === "manual"
                  ? "Manual attendance"
                  : "Your internship details"}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close editor"
              onPress={close}
              style={s.iconButton}
            >
              <X size={20} color={t.muted} />
            </Pressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 24 }}
          >
            {mode !== "setup" && (
              <DateTimeField
                label="Date"
                value={date}
                onChange={setDate}
                t={t}
              />
            )}
            {mode === "transaction" && (
              <>
                <View style={[s.row, { marginBottom: 24 }]}>
                  {(["expense", "income"] as const).map((v) => (
                    <Button
                      t={t}
                      kind={kind === v ? "primary" : "outline"}
                      key={v}
                      onPress={() => setKind(v)}
                    >
                      {v === "expense" ? "Expense" : "Income"}
                    </Button>
                  ))}
                </View>
                <Field
                  label="Amount · PHP"
                  numeric
                  value={amount}
                  onChange={setAmount}
                  t={t}
                  placeholder="0.00"
                />
                <Field
                  label="Description"
                  value={title}
                  onChange={setTitle}
                  t={t}
                  placeholder="e.g. Lunch at the office"
                />
                {kind === "expense" && (
                  <>
                    <Text style={[s.small, { marginBottom: 10 }]}>
                      Category
                    </Text>
                    <View style={[s.row, { flexWrap: "wrap" }]}>
                      {categories.map((c) => (
                        <Button
                          key={c}
                          small
                          t={t}
                          kind={category === c ? "primary" : "outline"}
                          onPress={() => setCategory(c)}
                        >
                          {c}
                        </Button>
                      ))}
                    </View>
                    <PurchaseLocation
                      setLocating={setLocating}
                      t={t}
                      value={coords}
                      setValue={setCoords}
                      time={purchaseTime}
                      setTime={setPurchaseTime}
                    />
                  </>
                )}
              </>
            )}
            {mode === "manual" && (
              <>
                <Text style={[s.small, { lineHeight: 20, marginBottom: 20 }]}>
                  Times use Asia/Manila. Clock-out earlier than clock-in means
                  the following day.
                </Text>
                <DateTimeField
                  mode="time"
                  label="Clock in"
                  value={start}
                  onChange={setStart}
                  t={t}
                />
                <DateTimeField
                  mode="time"
                  label="Clock out"
                  value={end}
                  onChange={setEnd}
                  t={t}
                />
                <Field
                  label="Unpaid break · minutes"
                  value={breakMins}
                  onChange={setBreakMins}
                  t={t}
                  numeric
                />
                <Field
                  label="Note (optional)"
                  value={title}
                  onChange={setTitle}
                  t={t}
                />
              </>
            )}
            {mode === "setup" && (
              <>
                <Field
                  label="Full name"
                  value={name}
                  onChange={setName}
                  t={t}
                />
                <Field
                  label="About me (optional)"
                  value={bio}
                  onChange={setBio}
                  t={t}
                  placeholder="What are you learning or working toward?"
                />
                <Field
                  label="Course or program (optional)"
                  value={program}
                  onChange={setProgram}
                  t={t}
                />
                <Field
                  label="School or university"
                  value={school}
                  onChange={setSchool}
                  t={t}
                />
                <Field
                  label="Company"
                  value={company}
                  onChange={setCompany}
                  t={t}
                />
                <Field
                  label="Internship position"
                  value={position}
                  onChange={setPosition}
                  t={t}
                />
                <Field
                  label="Required training hours"
                  value={required}
                  onChange={setRequired}
                  t={t}
                  numeric
                />
                <Field
                  label="Daily working hours"
                  value={daily}
                  onChange={setDaily}
                  t={t}
                  numeric
                />
                <Field
                  label="Monthly budget · PHP (optional)"
                  value={budget}
                  onChange={setBudget}
                  t={t}
                  numeric
                />
              </>
            )}
            {error ? (
              <Text
                accessibilityLiveRegion="polite"
                style={[s.body, { marginTop: 20, lineHeight: 22 }]}
              >
                {error}
              </Text>
            ) : null}
          </ScrollView>
          <View
            style={{
              padding: 24,
              borderTopWidth: 1,
              borderColor: t.border,
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
            }}
          >
            {onDelete && (
              <Button t={t} kind="quiet" icon={Trash2} onPress={onDelete}>
                Delete
              </Button>
            )}
            <View style={{ flex: 1 }} />
            <Button t={t} kind="outline" onPress={close}>
              Cancel
            </Button>
            <Button
              t={t}
              icon={Check}
              disabled={saving || locating}
              onPress={submit}
            >
              {saving ? "Saving…" : "Save"}
            </Button>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
