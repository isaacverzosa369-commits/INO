import "react-native-url-polyfill/auto";
import { Platform, AppState } from "react-native";
import * as SecureStore from "expo-secure-store";
import { createClient, Session } from "@supabase/supabase-js";
import { Data, validateData } from "./domain";
import type {
  AttendanceSchedule,
  AutomationStatus,
} from "./attendanceSchedule";
export const projectUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.replace(
  /\/$/,
  "",
);
export const publicKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const cloudConfigured = !!(projectUrl && publicKey);
const nativeStorage = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};
export const supabase = cloudConfigured
  ? createClient(projectUrl!, publicKey!, {
      auth: {
        ...(Platform.OS !== "web" ? { storage: nativeStorage } : {}),
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === "web",
        flowType: "pkce",
      },
    })
  : null;
if (supabase && Platform.OS !== "web")
  AppState.addEventListener("change", (state) => {
    if (state === "active") supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
export type Remote = { revision: number; data: Data | null };
export class ScheduleUnavailableError extends Error {}
async function rpc(
  name: string,
  body: unknown,
  session: Session,
): Promise<any> {
  const abort = new AbortController(),
    timer = setTimeout(() => abort.abort(), 12000);
  try {
    const response = await fetch(`${projectUrl}/rest/v1/rpc/${name}`, {
      method: "POST",
      headers: {
        apikey: publicKey!,
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: abort.signal,
    });
    const result = await response.json();
    if (
      !response.ok &&
      name === "attendance_schedule_status" &&
      result.code === "PGRST202"
    )
      throw new ScheduleUnavailableError();
    if (!response.ok)
      throw new Error(result.message || "Cloud request failed.");
    return result;
  } finally {
    clearTimeout(timer);
  }
}
export async function readRemote(session: Session): Promise<Remote> {
  const remote = await rpc("read_workspace", {}, session);
  if (!Number.isSafeInteger(remote.revision) || remote.revision < 0)
    throw new Error("Cloud returned an invalid revision.");
  return {
    revision: remote.revision,
    data: remote.data ? validateData(remote.data) : null,
  };
}
export const readAttendanceAutomation = (
  session: Session,
): Promise<AutomationStatus> => rpc("attendance_schedule_status", {}, session);
export const saveAttendanceAutomation = (
  session: Session,
  schedule: AttendanceSchedule,
): Promise<AutomationStatus> =>
  rpc(
    "save_attendance_schedule",
    {
      expected_version: schedule.version,
      enabled_value: schedule.enabled,
      days: schedule.weekdays,
      in_time: schedule.timeIn,
      out_time: schedule.timeOut,
    },
    session,
  );
export const chooseAttendanceHoliday = (
  session: Session,
  day: string,
  pause: boolean,
): Promise<AutomationStatus> =>
  rpc(
    "choose_attendance_holiday",
    { day_value: day, pause_value: pause },
    session,
  );
export async function writeRemote(
  session: Session,
  data: Data,
  revision: number,
): Promise<number> {
  const { _sync, ...payload } = data;
  return rpc(
    data.transactions.some((x) => x.pin)
      ? "save_workspace_with_pins"
      : "save_workspace",
    { expected_revision: revision, payload },
    session,
  );
}
