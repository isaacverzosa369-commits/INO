export type Break = { start: number; end?: number };
export type Attendance = {
  id: string;
  start: number;
  end?: number;
  breaks: Break[];
  note?: string;
};
export type Journal = {
  id: string;
  date: string;
  title: string;
  body: string;
  updatedAt: number;
};
export type PurchasePin = { lat: number; lon: number; time: string };
export function validPin(p: PurchasePin) {
  return (
    !!p &&
    Number.isFinite(p.lat) &&
    Math.abs(p.lat) <= 85 &&
    Number.isFinite(p.lon) &&
    Math.abs(p.lon) <= 180 &&
    typeof p.time === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(p.time)
  );
}
export type Transaction = {
  pin?: PurchasePin;
  id: string;
  date: string;
  amount: number;
  kind: "expense" | "income";
  category: string;
  note: string;
};
export type Settings = {
  name: string;
  bio?: string;
  program?: string;
  school: string;
  company: string;
  position: string;
  requiredHours: number;
  dailyHours: number;
  allowance: number;
  theme: "light" | "dark";
  soundEffects?: boolean;
  tutorialStep?: number | "complete" | "skipped";
  timezone: string;
  currency: string;
};
export type Data = {
  attendance: Attendance[];
  journals: Journal[];
  transactions: Transaction[];
  settings: Settings;
  drafts: Record<string, Draft>;
  _sync?: { revision: number; dirty: boolean };
};
export const initialData: Data = {
  drafts: {},
  attendance: [],
  journals: [],
  transactions: [],
  settings: {
    name: "",
    school: "",
    company: "",
    position: "",
    requiredHours: 600,
    dailyHours: 8,
    allowance: 0,
    theme: "light",
    soundEffects: true,
    timezone: "Asia/Manila",
    currency: "PHP",
  },
};
export const id = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
export function elapsed(record: Attendance, now = Date.now()): number {
  const end = record.end ?? now;
  return Math.max(
    0,
    end -
      record.start -
      record.breaks.reduce(
        (total, b) =>
          total +
          Math.max(
            0,
            Math.min(b.end ?? end, end) - Math.max(b.start, record.start),
          ),
        0,
      ),
  );
}
export function clockIn(records: Attendance[], now = Date.now()): Attendance[] {
  if (records.some((r) => !r.end))
    throw new Error("You already have an active session.");
  if (records.some((r) => r.end! > now))
    throw new Error("This start time overlaps another session.");
  return [{ id: id(), start: now, breaks: [] }, ...records];
}
export function changeSession(
  records: Attendance[],
  action: "break" | "resume" | "out",
  now = Date.now(),
): Attendance[] {
  const active = records.find((r) => !r.end);
  if (!active) throw new Error("Clock in before changing your session.");
  if (now < active.start || active.breaks.some((b) => (b.end ?? b.start) > now))
    throw new Error(
      "Your device time is earlier than the last session event. Check the clock.",
    );
  const next = { ...active, breaks: active.breaks.map((b) => ({ ...b })) };
  const open = next.breaks.find((b) => !b.end);
  if (action === "break") {
    if (open) throw new Error("A break is already running.");
    next.breaks.push({ start: now });
  }
  if (action === "resume") {
    if (!open) throw new Error("No break is running.");
    open.end = now;
  }
  if (action === "out") {
    if (open) open.end = now;
    next.end = now;
  }
  return records.map((r) => (r.id === next.id ? next : r));
}
export function manualSession(
  records: Attendance[],
  start: number,
  end: number,
  breakMinutes: number,
  note: string,
): Attendance[] {
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= start ||
    end > Date.now()
  )
    throw new Error("Enter valid past times, with clock-out after clock-in.");
  if (records.some((r) => start < (r.end ?? Infinity) && end > r.start))
    throw new Error("These times overlap an existing attendance record.");
  if (
    !Number.isFinite(breakMinutes) ||
    breakMinutes < 0 ||
    breakMinutes * 60000 >= end - start
  )
    throw new Error("Break must be shorter than the session.");
  return [
    {
      id: id(),
      start,
      end,
      breaks: breakMinutes
        ? [
            {
              start: start + (end - start - breakMinutes * 60000) / 2,
              end:
                start +
                (end - start - breakMinutes * 60000) / 2 +
                breakMinutes * 60000,
            },
          ]
        : [],
      note,
    },
    ...records,
  ].sort((a, b) => b.start - a.start);
}
export function centavos(value: string): number {
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim()))
    throw new Error("Enter a positive amount with up to two decimal places.");
  const [whole, fraction = ""] = value.trim().split(".");
  const amount = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(amount) || amount <= 0)
    throw new Error("Amount must be greater than zero and within range.");
  return amount;
}
export const balance = (transactions: Transaction[]) =>
  transactions.reduce(
    (sum, t) => sum + (t.kind === "income" ? t.amount : -t.amount),
    0,
  );
export function dayKey(timestamp = Date.now(), timezone = "Asia/Manila") {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(timestamp));
}
export function timer(ms: number) {
  const s = Math.floor(ms / 1000);
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
export const hours = (ms: number) =>
  `${Math.floor(ms / 3600000)}h ${Math.floor(ms / 60000) % 60}m`;

export type Draft = { date: string; title: string; body: string };
export function correctSession(
  records: Attendance[],
  originalId: string,
  start: number,
  end: number,
  breakMinutes: number,
  note: string,
) {
  if (!records.some((r) => r.id === originalId))
    throw new Error("This session no longer exists.");
  const next = manualSession(
    records.filter((r) => r.id !== originalId),
    start,
    end,
    breakMinutes,
    note,
  );
  return next.map((r) =>
    r.start === start && r.end === end ? { ...r, id: originalId } : r,
  );
}
export function validateData(input: unknown): Data {
  if (!input || typeof input !== "object")
    throw new Error("This file is not a INO backup.");
  const d = input as Data;
  if (
    d.settings?.soundEffects !== undefined &&
    typeof d.settings.soundEffects !== "boolean"
  )
    throw new Error("Backup contains an invalid sound preference.");
  if (
    !Array.isArray(d.attendance) ||
    !Array.isArray(d.journals) ||
    !Array.isArray(d.transactions) ||
    !d.settings
  )
    throw new Error("Backup is missing required records.");
  const strings = (o: any, fields: string[]) =>
    fields.every((k) => typeof o[k] === "string");
  const finite = (x: unknown) => typeof x === "number" && Number.isFinite(x);
  const date = (x: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(x) &&
    Number.isFinite(Date.parse(x)) &&
    new Date(x).toISOString().slice(0, 10) === x;
  if (
    !strings(d.settings, [
      "name",
      "school",
      "company",
      "position",
      "timezone",
      "currency",
    ]) ||
    (d.settings.bio !== undefined && typeof d.settings.bio !== "string") ||
    (d.settings.program !== undefined &&
      typeof d.settings.program !== "string") ||
    !["dark", "light"].includes(d.settings.theme) ||
    !finite(d.settings.requiredHours) ||
    d.settings.requiredHours <= 0 ||
    !finite(d.settings.dailyHours) ||
    d.settings.dailyHours <= 0 ||
    d.settings.dailyHours > 24 ||
    !Number.isSafeInteger(d.settings.allowance) ||
    d.settings.allowance < 0
  )
    throw new Error("Backup contains invalid internship settings.");
  if (d.settings.timezone !== "Asia/Manila" || d.settings.currency !== "PHP")
    throw new Error("This version supports Asia/Manila and PHP backups.");
  for (const list of [d.attendance, d.journals, d.transactions])
    if (
      list.some((r) => !r || typeof r.id !== "string" || !r.id) ||
      new Set(list.map((r) => r.id)).size !== list.length
    )
      throw new Error("Backup contains missing or duplicate record IDs.");
  const ordered = [...d.attendance].sort((a, b) => a.start - b.start);
  for (let i = 0; i < ordered.length; i++) {
    const a = ordered[i];
    if (
      !finite(a.start) ||
      (a.end !== undefined && (!finite(a.end) || a.end <= a.start)) ||
      !Array.isArray(a.breaks)
    )
      throw new Error("Backup contains invalid attendance.");
    if (i && (ordered[i - 1].end ?? Infinity) > a.start)
      throw new Error("Backup contains overlapping attendance.");
    let last = a.start;
    for (const b of a.breaks) {
      if (
        !finite(b.start) ||
        b.start < last ||
        b.start > (a.end ?? Infinity) ||
        (b.end !== undefined &&
          (!finite(b.end) || b.end < b.start || b.end > (a.end ?? Infinity))) ||
        (a.end !== undefined && b.end === undefined)
      )
        throw new Error("Backup contains invalid breaks.");
      last = b.end ?? Infinity;
    }
  }
  if (
    d.journals.some(
      (j) =>
        !strings(j, ["date", "title", "body"]) ||
        !date(j.date) ||
        !finite(j.updatedAt),
    )
  )
    throw new Error("Backup contains invalid journal entries.");
  if (
    d.transactions.some(
      (x) =>
        (x.pin !== undefined && (x.kind !== "expense" || !validPin(x.pin))) ||
        !strings(x, ["date", "category", "note"]) ||
        !date(x.date) ||
        !["expense", "income"].includes(x.kind) ||
        !Number.isSafeInteger(x.amount) ||
        x.amount <= 0,
    )
  )
    throw new Error("Backup contains invalid transactions.");
  return {
    attendance: d.attendance,
    journals: d.journals,
    transactions: d.transactions,
    settings: d.settings,
    drafts:
      d.drafts && typeof d.drafts === "object"
        ? Object.fromEntries(
            Object.entries(d.drafts).filter(
              ([, v]) =>
                v &&
                typeof v.title === "string" &&
                typeof v.body === "string" &&
                typeof v.date === "string",
            ),
          )
        : {},
  };
}
