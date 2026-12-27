import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState, Modal, Text, View } from "react-native";
import { Bell } from "lucide-react-native";
import {
  ScheduleUnavailableError,
  readAttendanceAutomation,
  saveAttendanceAutomation,
  chooseAttendanceHoliday,
} from "./cloud";
import {
  type AttendanceSchedule,
  type AutomationStatus,
  upcomingScheduleHolidays,
  validateSchedule,
} from "./attendanceSchedule";
import { useStore } from "./store";
import { Button, styles, themes } from "./ui";
import bundledHolidays from "../assets/ph-holidays.json";

type AutomationContextValue = {
  status: AutomationStatus | null;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  save: (schedule: AttendanceSchedule) => Promise<void>;
  choose: (day: string, pause: boolean) => Promise<void>;
};
const AutomationContext = createContext<AutomationContextValue>(null!);
export const useAttendanceAutomation = () => useContext(AutomationContext);
export function usePhilippineHolidays() {
  const { status } = useAttendanceAutomation();
  return status
    ? { holidays: status.holidays, years: status.years }
    : bundledHolidays;
}
export default function AttendanceAutomation({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = useStore((state) => state.session);
  const ready = useStore((state) => state.ready);
  const theme = useStore((state) => state.data.settings.theme);
  const t = themes[theme],
    s = styles(t);
  const owner = session?.user.id;
  const ownerRef = useRef(owner);
  const requestVersion = useRef(0);
  ownerRef.current = owner;
  const [result, setResult] = useState<{
    owner: string;
    status: AutomationStatus;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [clock, setClock] = useState(Date.now());
  const status = result && result.owner === owner ? result.status : null;
  const refresh = useCallback(async () => {
    if (!session) return;
    const version = ++requestVersion.current;
    setLoading(true);
    try {
      const status = await readAttendanceAutomation(session);
      if (
        ownerRef.current === session.user.id &&
        version === requestVersion.current
      ) {
        setResult({ owner: session.user.id, status });
        setError("");
      }
    } catch (cause) {
      if (
        ownerRef.current === session.user.id &&
        version === requestVersion.current
      )
        setError(
          cause instanceof ScheduleUnavailableError
            ? "Automatic attendance has not been set up on the server. Use the time tracker or Manual entry for now."
            : "Could not load your schedule. Try again or check your connection.",
        );
    } finally {
      if (ownerRef.current === session.user.id) setLoading(false);
    }
  }, [session]);
  useEffect(() => {
    setResult(null);
    setError("");
    setDismissed([]);
    setLoading(false);
  }, [owner]);
  useEffect(() => {
    if (!session || !ready) return;
    void refresh();
    const interval = setInterval(() => {
      setClock(Date.now());
      void refresh();
    }, 60000);
    const state = AppState.addEventListener("change", (value) => {
      if (value === "active") {
        setClock(Date.now());
        void refresh();
      }
    });
    return () => {
      clearInterval(interval);
      state.remove();
    };
  }, [session, ready, refresh]);
  const mutate = async (action: () => Promise<AutomationStatus>) => {
    if (!session) throw new Error("Sign in to use automatic attendance.");
    const expectedOwner = session.user.id;
    const status = await action();
    if (ownerRef.current !== expectedOwner)
      throw new Error("Your account changed. Reopen your schedule in Time.");
    requestVersion.current++;
    setResult({ owner: expectedOwner, status });
    setError("");
    await useStore.getState().synchronize();
  };
  const save = async (schedule: AttendanceSchedule) => {
    if (!session) throw new Error("Sign in to use automatic attendance.");
    validateSchedule(schedule);
    if (schedule.enabled && !status?.backgroundReady)
      throw new Error(
        "Background attendance is not available yet. Try again later.",
      );
    await useStore.getState().synchronize();
    if (ownerRef.current !== session.user.id)
      throw new Error("Your account changed. Reopen your schedule in Time.");
    // A new empty account has nothing to upload until a setting is changed.
    if (
      useStore.getState().syncStatus === "synced" &&
      !useStore.getState().data._sync?.revision
    ) {
      await useStore.getState().update((data) => data);
      await useStore.getState().synchronize();
    }
    if (useStore.getState().syncStatus !== "synced")
      throw new Error(
        "Finish syncing your workspace before saving a schedule.",
      );
    await mutate(() => saveAttendanceAutomation(session, schedule));
  };
  const choose = async (day: string, pause: boolean) =>
    mutate(() => chooseAttendanceHoliday(session!, day, pause));
  const pending = status
    ? upcomingScheduleHolidays(status, clock).find(
        (holiday) =>
          status.choices[holiday.holiday_date] === undefined &&
          !dismissed.includes(holiday.holiday_date),
      )
    : undefined;
  const [responding, setResponding] = useState(false);
  const [noticeError, setNoticeError] = useState("");
  const respond = async (pause: boolean) => {
    if (!pending) return;
    setResponding(true);
    setNoticeError("");
    try {
      await choose(pending.holiday_date, pause);
    } catch (error) {
      setNoticeError(
        error instanceof Error ? error.message : "Could not save your choice.",
      );
    } finally {
      setResponding(false);
    }
  };
  return (
    <AutomationContext.Provider
      value={{ status, loading, error, refresh, save, choose }}
    >
      {children}
      <Modal
        transparent
        visible={!!pending}
        animationType="fade"
        onRequestClose={() =>
          pending && setDismissed((days) => [...days, pending.holiday_date])
        }
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#0006",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <View
            accessibilityViewIsModal
            style={[s.panel, { width: "100%", maxWidth: 450, gap: 16 }]}
          >
            <Bell color={t.text} size={24} />
            <Text style={[s.title, { fontSize: 24 }]}>
              A holiday is coming up
            </Text>
            <Text style={s.body}>
              {pending?.name} · {pending?.holiday_date}
            </Text>
            <Text style={[s.small, { lineHeight: 21 }]}>
              Should automatic attendance pause on this holiday? Your schedule
              will stay paused that day until you choose. All times follow
              Philippine time. Keeping your schedule records the planned shift;
              correct your attendance for any hours you did not work.
            </Text>
            {noticeError ? (
              <Text accessibilityRole="alert" style={s.small}>
                {noticeError}
              </Text>
            ) : null}
            <Button
              t={t}
              disabled={responding}
              onPress={() => void respond(true)}
            >
              Pause this day
            </Button>
            <Button
              t={t}
              kind="outline"
              disabled={responding}
              onPress={() => void respond(false)}
            >
              Keep my schedule
            </Button>
            <Button
              t={t}
              kind="quiet"
              disabled={responding}
              onPress={() =>
                pending &&
                setDismissed((days) => [...days, pending.holiday_date])
              }
            >
              Remind me later
            </Button>
          </View>
        </View>
      </Modal>
    </AutomationContext.Provider>
  );
}
