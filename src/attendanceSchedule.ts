export type PhilippineHoliday = {
  holiday_date: string;
  name: string;
  kind: string;
  source_url: string;
};
export type AttendanceSchedule = {
  enabled: boolean;
  weekdays: number[];
  timeIn: string;
  timeOut: string;
  version: number;
};
export type AutomationStatus = {
  schedule: AttendanceSchedule | null;
  backgroundReady: boolean;
  holidays: PhilippineHoliday[];
  years: number[];
  choices: Record<string, boolean>;
};
export function validateSchedule(schedule: AttendanceSchedule) {
  if (
    !schedule.weekdays.length ||
    schedule.weekdays.some(
      (day) => !Number.isInteger(day) || day < 0 || day > 6,
    )
  )
    throw new Error("Choose at least one day.");
  const time = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (
    !time.test(schedule.timeIn) ||
    !time.test(schedule.timeOut) ||
    schedule.timeOut <= schedule.timeIn
  )
    throw new Error("Time-out must be later than time-in on the same day.");
}
export function upcomingScheduleHolidays(
  status: AutomationStatus,
  now: number,
  days = 7,
) {
  const schedule = status.schedule;
  if (!schedule?.enabled) return [];
  return status.holidays.filter((holiday) => {
    const start = Date.parse(
      `${holiday.holiday_date}T${schedule.timeIn}:00+08:00`,
    );
    const end = Date.parse(
      `${holiday.holiday_date}T${schedule.timeOut}:00+08:00`,
    );
    const weekday = new Date(`${holiday.holiday_date}T00:00:00Z`).getUTCDay();
    return (
      holiday.kind !== "working" &&
      schedule.weekdays.includes(weekday) &&
      end > now &&
      start <= now + days * 86400000
    );
  });
}
