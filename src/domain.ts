export type Break = { start: number; end?: number };
export type Attendance = { id: string; start: number; end?: number; breaks: Break[]; note?: string };
export type Journal = { id: string; date: string; title: string; body: string; updatedAt: number };
export type Transaction = { id: string; date: string; amount: number; kind: 'expense' | 'income'; category: string; note: string };
export type Settings = { name: string; school: string; company: string; position: string; requiredHours: number; dailyHours: number; allowance: number; theme: 'light' | 'dark'; timezone: string; currency: string };
export type Data = { attendance: Attendance[]; journals: Journal[]; transactions: Transaction[]; settings: Settings };
export const initialData: Data = { attendance: [], journals: [], transactions: [], settings: { name: '', school: '', company: '', position: '', requiredHours: 600, dailyHours: 8, allowance: 0, theme: 'light', timezone: 'Asia/Manila', currency: 'PHP' } };
export const id = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
export function elapsed(record: Attendance, now = Date.now()): number {
  const end = record.end ?? now;
  return Math.max(0, end - record.start - record.breaks.reduce((total, b) => total + Math.max(0, Math.min(b.end ?? end, end) - Math.max(b.start, record.start)), 0));
}
export function clockIn(records: Attendance[], now = Date.now()): Attendance[] {
  if (records.some(r => !r.end)) throw new Error('You already have an active session.');
  if (records.some(r => r.end! > now)) throw new Error('This start time overlaps another session.');
  return [{ id: id(), start: now, breaks: [] }, ...records];
}
export function changeSession(records: Attendance[], action: 'break' | 'resume' | 'out', now = Date.now()): Attendance[] {
  const active = records.find(r => !r.end);
  if (!active) throw new Error('Clock in before changing your session.');
  if (now < active.start || active.breaks.some(b => (b.end ?? b.start) > now)) throw new Error('Your device time is earlier than the last session event. Check the clock.');
  const next = { ...active, breaks: active.breaks.map(b => ({ ...b })) };
  const open = next.breaks.find(b => !b.end);
  if (action === 'break') { if (open) throw new Error('A break is already running.'); next.breaks.push({ start: now }); }
  if (action === 'resume') { if (!open) throw new Error('No break is running.'); open.end = now; }
  if (action === 'out') { if (open) open.end = now; next.end = now; }
  return records.map(r => r.id === next.id ? next : r);
}
export function manualSession(records: Attendance[], start: number, end: number, breakMinutes: number, note: string): Attendance[] {
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || end > Date.now()) throw new Error('Enter valid past times, with clock-out after clock-in.');
  if (records.some(r => start < (r.end ?? Infinity) && end > r.start)) throw new Error('These times overlap an existing attendance record.');
  if (!Number.isFinite(breakMinutes) || breakMinutes < 0 || breakMinutes * 60000 >= end - start) throw new Error('Break must be shorter than the session.');
  return [{ id: id(), start, end, breaks: breakMinutes ? [{ start: start + (end - start) / 2, end: start + (end - start) / 2 + breakMinutes * 60000 }] : [], note }, ...records].sort((a, b) => b.start - a.start);
}
export function centavos(value: string): number {
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) throw new Error('Enter a positive amount with up to two decimal places.');
  const [whole, fraction = ''] = value.trim().split('.');
  const amount = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('Amount must be greater than zero and within range.');
  return amount;
}
export const balance = (transactions: Transaction[]) => transactions.reduce((sum, t) => sum + (t.kind === 'income' ? t.amount : -t.amount), 0);
export function dayKey(timestamp = Date.now(), timezone = 'Asia/Manila') { return new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(timestamp)); }
export function timer(ms: number) { const s = Math.floor(ms / 1000); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':'); }
export const hours = (ms: number) => `${Math.floor(ms / 3600000)}h ${Math.floor(ms / 60000) % 60}m`;
