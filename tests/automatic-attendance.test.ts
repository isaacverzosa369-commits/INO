import { test } from "node:test";
import { strict as assert } from "node:assert";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";
import { initialData, validateData, elapsed } from "../src/domain.ts";
import {
  upcomingScheduleHolidays,
  validateSchedule,
} from "../src/attendanceSchedule.ts";

test("server schedules run without a client, preserve corrections, and isolate users", async () => {
  const db = new PGlite({ extensions: { btree_gist } });
  try {
    await db.exec(`create schema auth; create schema extensions; create role anon; create role authenticated;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      grant usage on schema auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon;
      set search_path=public,extensions;`);
    for (const name of [
      "202612230001_ino",
      "202612230002_security_hardening",
      "202612230003_ino_brand",
      "202612270001_automatic_attendance",
      "202612270002_philippine_holidays",
      "202612270003_automatic_attendance_cron",
      "202612270004_expense_locations",
    ])
      await db.exec(
        await readFile(
          new URL(`../supabase/migrations/${name}.sql`, import.meta.url),
          "utf8",
        ),
      );
    const alice = "00000000-0000-4000-8000-000000000001",
      bob = "00000000-0000-4000-8000-000000000002";
    await db.query("insert into auth.users values($1),($2)", [alice, bob]);
    const signIn = async (owner: string) => {
      await db.exec("reset role; set role authenticated");
      await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
        owner,
      ]);
    };
    const apply = async (owner: string, date: string) => {
      await db.exec("reset role");
      await db.query("select public.apply_attendance_schedule($1,$2)", [
        owner,
        date,
      ]);
    };
    const records = async (owner = alice) =>
      (
        await db.query<any>(
          "select * from public.attendance_records where user_id=$1 order by started_at",
          [owner],
        )
      ).rows;
    await signIn(alice);
    const pin = { lat: 14.52, lon: 121, time: "10:45" };
    await db.query("select public.save_workspace_with_pins(0,$1)", [
      {
        ...initialData,
        transactions: [
          {
            id: "expense1",
            amount: 500,
            kind: "expense",
            date: "2026-10-18",
            category: "Food & meals",
            note: "Lunch",
            pin,
          },
        ],
      },
    ]);
    assert.deepEqual(
      (await db.query<any>("select public.read_workspace() as w")).rows[0].w
        .data.transactions[0].pin,
      pin,
    );
    await db.query(
      "select public.save_attendance_schedule(0,true,array[1,2,3,4,5],'08:00','17:00')",
    );
    await assert.rejects(
      db.query(
        "select public.save_attendance_schedule(0,true,array[1],'08:00','17:00')",
      ),
      /another device/,
    );
    await assert.rejects(
      db.query(
        "select public.save_attendance_schedule(1,true,array[7],'08:00','17:00')",
      ),
      /Choose weekdays/,
    );
    await assert.rejects(
      db.query(
        "select public.save_attendance_schedule(1,true,array[1],'17:00','08:00')",
      ),
      /Choose weekdays/,
    );
    await assert.rejects(
      db.query("select public.apply_attendance_schedule($1,now())", [bob]),
      /permission denied/,
    );
    await assert.rejects(
      db.query("select public.run_attendance_schedules()"),
      /permission denied/,
    );
    await db.exec("reset role");
    await db.query(
      "update public.attendance_schedules set effective_from='2027-01-04T00:00Z' where user_id=$1",
      [alice],
    );
    await apply(alice, "2027-01-04T04:00:00Z");
    let attendance = await records();
    assert.equal(attendance.length, 1);
    assert.equal(
      attendance[0].started_at.toISOString(),
      "2027-01-04T00:00:00.000Z",
    );
    assert.equal(attendance[0].ended_at, null);
    await apply(alice, "2027-01-04T04:00:00Z");
    assert.equal((await records()).length, 1, "runs are idempotent");
    await apply(alice, "2027-01-04T10:00:00Z");
    attendance = await records();
    assert.equal(
      attendance[0].ended_at.toISOString(),
      "2027-01-04T09:00:00.000Z",
    );
    await apply(alice, "2027-01-06T10:00:00Z");
    assert.equal((await records()).length, 3, "missed weekdays catch up");
    await db.query(
      "delete from public.attendance_records where user_id=$1 and id='auto-2027-01-05'",
      [alice],
    );
    await apply(alice, "2027-01-06T10:00:00Z");
    assert.equal((await records()).length, 2, "deleted entries remain deleted");
    await apply(alice, "2027-01-07T04:00:00Z");
    await db.query(
      "update public.attendance_records set ended_at='2027-01-07T03:00:00Z' where user_id=$1 and id='auto-2027-01-07'",
      [alice],
    );
    await apply(alice, "2027-01-07T10:00:00Z");
    assert.equal(
      (await records()).at(-1).ended_at.toISOString(),
      "2027-01-07T03:00:00.000Z",
      "early clock-out is preserved",
    );
    await db.query(
      "insert into public.attendance_records(user_id,id,started_at,ended_at) values($1,'manual','2027-01-08T01:00Z','2027-01-08T02:00Z')",
      [alice],
    );
    await apply(alice, "2027-01-11T04:00:00Z");
    assert.equal(
      (await records()).filter((a: any) => a.id === "auto-2027-01-08").length,
      0,
      "manual attendance wins",
    );
    await db.query(
      "update public.attendance_schedules set enabled=false where user_id=$1",
      [alice],
    );
    await db.query(
      "insert into public.break_records values($1,'auto-2027-01-11',0,'2027-01-11T04:00Z',null)",
      [alice],
    );
    await apply(alice, "2027-01-12T10:00:00Z");
    assert.equal(
      (await records()).at(-1).ended_at.toISOString(),
      "2027-01-11T09:00:00.000Z",
      "existing shift closes when paused",
    );
    await signIn(bob);
    assert.equal(
      (await db.query("select * from public.attendance_schedules")).rows.length,
      0,
    );
    await db.query("select public.save_workspace(0,$1)", [initialData]);
    await db.query(
      "select public.save_attendance_schedule(0,true,array[1,2,3,4,5],'08:00','17:00')",
    );
    await db.exec("reset role");
    await db.query(
      "update public.attendance_schedules set effective_from='2027-01-01T00:00Z' where user_id=$1",
      [bob],
    );
    await apply(bob, "2027-01-01T10:00Z");
    assert.equal((await records(bob)).length, 0, "unanswered holidays pause");
    await signIn(bob);
    await db.query(
      "select public.choose_attendance_holiday('2027-01-01',false)",
    );
    // Rewind only the test cursor to simulate a choice made before the holiday.
    await db.exec("reset role");
    await db.query(
      "update public.attendance_schedules set last_day=null where user_id=$1",
      [bob],
    );
    await apply(bob, "2027-01-01T10:00Z");
    assert.equal(
      (await records(bob)).length,
      1,
      "holiday opt-in logs the scheduled shift",
    );
    await signIn(bob);
    const remote = (
      await db.query<any>("select public.read_workspace() as result")
    ).rows[0].result;
    const data = validateData(remote.data);
    assert.equal(elapsed(data.attendance[0]), 9 * 3600000);
    assert.ok(remote.revision > 1);
    await assert.rejects(
      db.query("select public.save_workspace(1,$1)", [initialData]),
      /INO_CONFLICT/,
    );
    const status = (
      await db.query<any>(
        "select public.attendance_schedule_status() as result",
      )
    ).rows[0].result;
    assert.equal(status.choices["2027-01-01"], false);
    assert.equal(
      status.backgroundReady,
      false,
      "no false promise without pg_cron",
    );
    assert.equal(
      status.holidays.find((h: any) => h.holiday_date === "2026-02-17").name,
      "Chinese New Year",
    );
    assert.equal(
      status.holidays.find((h: any) => h.holiday_date === "2027-02-25").kind,
      "working",
    );
    await signIn(alice);
    const privateStatus = (
      await db.query<any>(
        "select public.attendance_schedule_status() as result",
      )
    ).rows[0].result;
    assert.deepEqual(privateStatus.choices, {});
    // A holiday decision made during today's shift can start or stop the clock.
    await db.exec("reset role");
    const localNow = (
      await db.query<any>(
        "select (now() at time zone 'Asia/Manila')::date::text as day, (now() at time zone 'Asia/Manila')::time < time '23:59' as can_test",
      )
    ).rows[0];
    if (localNow.can_test) {
      await db.query("delete from public.attendance_records where user_id=$1", [
        bob,
      ]);
      await db.query(
        "delete from public.attendance_schedule_days where user_id=$1",
        [bob],
      );
      await db.query(
        "update public.attendance_schedules set enabled=true,weekdays=array[0,1,2,3,4,5,6],time_in='00:00',time_out='23:59',effective_from=($2::date::timestamp at time zone 'Asia/Manila'),last_day=null where user_id=$1",
        [bob, localNow.day],
      );
      await db.query(
        "insert into public.ph_holidays values($1,'Test holiday','regular','https://example.com/test') on conflict(holiday_date) do update set kind='regular'",
        [localNow.day],
      );
      await signIn(bob);
      await db.query("select public.choose_attendance_holiday($1,false)", [
        localNow.day,
      ]);
      let todayAttendance = await records(bob);
      assert.equal(todayAttendance.length, 1);
      assert.equal(todayAttendance[0].ended_at, null);
      await db.query("select public.choose_attendance_holiday($1,true)", [
        localNow.day,
      ]);
      todayAttendance = await records(bob);
      assert.ok(
        todayAttendance[0].ended_at,
        "pausing today's holiday closes its automatic shift",
      );
      assert.ok(todayAttendance[0].ended_at > todayAttendance[0].started_at);
    }
    await db.exec("reset role; set role anon");
    await assert.rejects(
      db.query("select public.attendance_schedule_status()"),
      /permission denied/,
    );
  } finally {
    await db.close();
  }
});

test("holiday reminders follow Philippine weekdays, skip working holidays, and validate times", () => {
  const schedule = {
    enabled: true,
    weekdays: [1, 2, 3, 4, 5],
    timeIn: "08:00",
    timeOut: "17:00",
    version: 1,
  };
  validateSchedule(schedule);
  assert.throws(
    () => validateSchedule({ ...schedule, weekdays: [] }),
    /at least one/,
  );
  assert.throws(
    () => validateSchedule({ ...schedule, timeOut: "07:00" }),
    /later/,
  );
  const holidays = [
    {
      holiday_date: "2027-01-01",
      name: "New Year",
      kind: "regular",
      source_url: "",
    },
    {
      holiday_date: "2026-12-30",
      name: "Rizal Day",
      kind: "working",
      source_url: "",
    },
    {
      holiday_date: "2026-12-27",
      name: "Sunday",
      kind: "special",
      source_url: "",
    },
  ];
  const result = upcomingScheduleHolidays(
    {
      schedule,
      backgroundReady: true,
      choices: {},
      holidays,
      years: [2026, 2027],
    },
    Date.parse("2026-12-26T16:00:00Z"),
  );
  assert.deepEqual(
    result.map((h) => h.holiday_date),
    ["2027-01-01"],
  );
});
