import MobileOverview from "./MobileOverview";
import React, { useState } from "react";
import { Text, TextInput, View } from "react-native";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Download,
  Flag,
  NotebookPen,
  Plus,
  Search,
  Wallet,
} from "lucide-react-native";
import Svg, { Circle } from "react-native-svg";
import { balance, dayKey, elapsed, hours } from "./domain";
import { Button, Empty, Heading, Mountain, font, money, styles } from "./ui";
import {
  AttendanceList,
  JournalRows,
  PageTitle,
  Tracker,
  TransactionRows,
  useApp,
} from "./shared";
import { exportReport } from "./exports";
import { categories } from "./Editor";
export function Overview() {
  const { data, t, compact, now, go, open } = useApp(),
    s = styles(t);
  const total = data.attendance
      .filter((a) => a.end)
      .reduce((n, a) => n + elapsed(a), 0),
    completed = total / 3600000,
    percent = Math.min(100, (completed / data.settings.requiredHours) * 100),
    days = new Set(
      data.attendance
        .filter((a) => a.end)
        .map((a) => dayKey(a.start, data.settings.timezone)),
    ).size;
  const month = dayKey(now, data.settings.timezone).slice(0, 7),
    monthly = data.transactions.filter((x) => x.date.startsWith(month)),
    spent = monthly
      .filter((x) => x.kind === "expense")
      .reduce((n, x) => n + x.amount, 0),
    income = monthly
      .filter((x) => x.kind === "income")
      .reduce((n, x) => n + x.amount, 0);
  if (compact) return <MobileOverview />;
  return (
    <>
      <PageTitle
        eyebrow="YOUR PERSONAL WORKSPACE"
        title="Your internship, in focus."
        subtitle="Time, documentation, and expenses in one place."
        action={
          <Button
            t={t}
            kind="outline"
            icon={Plus}
            onPress={() => open("journal")}
          >
            New journal entry
          </Button>
        }
      />
      <View style={[s.grid, compact && { flexDirection: "column" }]}>
        <View
          style={[s.panel, { flex: 1.3, paddingBottom: 0, overflow: "hidden" }]}
        >
          <Heading
            t={t}
            title="The journey so far"
            right={<Flag size={15} color={t.muted} />}
          />
          <View style={s.between}>
            <View>
              <Text style={s.number}>
                {Math.floor(completed)}
                <Text style={{ color: t.muted, fontSize: 16 }}>
                  {" "}
                  / {data.settings.requiredHours} hrs
                </Text>
              </Text>
              <Text style={[s.small, { marginTop: 6 }]}>
                {Math.max(
                  0,
                  data.settings.requiredHours - completed,
                ).toLocaleString(undefined, { maximumFractionDigits: 1 })}{" "}
                hours to your next chapter
              </Text>
            </View>
            <Text
              style={{ fontFamily: font.regular, fontSize: 25, color: t.muted }}
            >
              {Math.floor(percent)}
              <Text style={{ fontSize: 14 }}>%</Text>
            </Text>
          </View>
          <View style={s.track}>
            <View
              style={{
                width: `${percent}%`,
                height: 3,
                backgroundColor: t.accent,
              }}
            />
          </View>
          <View style={s.between}>
            <Text style={s.small}>{days} days completed</Text>
            <Text style={s.small}>
              {data.settings.company || "Your internship"}
            </Text>
          </View>
          <Mountain progress={percent / 100} color={t.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Tracker />
        </View>
      </View>
      <View
        style={{
          flexDirection: "row",
          paddingVertical: 34,
          flexWrap: compact ? "wrap" : "nowrap",
        }}
      >
        {[
          {
            label: "Credited hours",
            value: hours(total),
            detail: "Completed sessions",
            icon: Clock3,
          },
          {
            label: "Working days",
            value: String(days).padStart(2, "0"),
            detail: "Days with attendance",
            icon: CalendarDays,
          },
          {
            label: "This month’s spending",
            value: money(spent),
            detail: `${monthly.filter((x) => x.kind === "expense").length} recorded expenses`,
            icon: Wallet,
          },
          {
            label: "Journal entries",
            value: String(data.journals.length).padStart(2, "0"),
            detail: "Moments documented",
            icon: NotebookPen,
          },
        ].map((item, i) => (
          <View
            key={item.label}
            style={[
              {
                flex: compact ? undefined : 1,
                width: compact ? "50%" : undefined,
                paddingRight: 14,
                gap: 10,
              },
              compact && { marginBottom: 24 },
              i !== 0 &&
                !compact && {
                  borderLeftWidth: 1,
                  borderLeftColor: t.border,
                  paddingLeft: 24,
                },
            ]}
          >
            <View style={s.row}>
              <item.icon size={13} color={t.muted} />
              <Text style={s.small}>{item.label}</Text>
            </View>
            <Text style={[s.number, { fontSize: 25 }]}>{item.value}</Text>
            <Text style={s.small}>{item.detail}</Text>
          </View>
        ))}
      </View>
      <View style={[s.grid, compact && { flexDirection: "column" }]}>
        <View style={[s.panel, { flex: 1.3 }]}>
          <Heading
            t={t}
            title="Recent journal"
            right={
              <Button
                small
                t={t}
                kind="quiet"
                icon={ArrowUpRight}
                onPress={() => go("/journal")}
              >
                View all
              </Button>
            }
          />
          <JournalRows
            entries={[...data.journals]
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 3)}
          />
        </View>
        <View style={[s.panel, { flex: 1 }]}>
          <Heading
            t={t}
            title="Your allowance"
            right={
              <Button
                small
                t={t}
                kind="quiet"
                icon={Plus}
                onPress={() => open("transaction")}
              >
                Add
              </Button>
            }
          />
          <Text style={s.small}>Available balance · all time</Text>
          <Text style={[s.number, { marginTop: 8, marginBottom: 26 }]}>
            {money(balance(data.transactions))}
          </Text>
          <View style={[s.between, s.line]}>
            <Text style={s.small}>Income this month</Text>
            <Text style={s.body}>{money(income)}</Text>
          </View>
          <View style={[s.between, s.line]}>
            <Text style={s.small}>Expenses this month</Text>
            <Text style={s.body}>{money(spent)}</Text>
          </View>
          <Text style={[s.small, { marginTop: 20 }]}>
            A clearer picture, one entry at a time.
          </Text>
        </View>
      </View>
      <View style={[s.panel, { marginTop: 22 }]}>
        <Heading
          t={t}
          title="Attendance"
          right={
            <Button
              small
              t={t}
              kind="quiet"
              icon={ArrowUpRight}
              onPress={() => go("/attendance")}
            >
              View record
            </Button>
          }
        />
        <AttendanceList records={data.attendance.slice(0, 3)} />
      </View>
    </>
  );
}
export function AttendanceScreen() {
  const { data, t, compact, now, open, notify } = useApp(),
    s = styles(t),
    month = dayKey(now, data.settings.timezone).slice(0, 7),
    records = data.attendance.filter((a) =>
      dayKey(a.start, data.settings.timezone).startsWith(month),
    );
  return (
    <>
      <PageTitle
        title="Your time, accounted for."
        subtitle="Clock in, take a breather, and keep an accurate record."
        action={
          <Button
            t={t}
            icon={Plus}
            kind="outline"
            onPress={() => open("manual")}
          >
            Manual entry
          </Button>
        }
      />
      <View style={[s.grid, compact && { flexDirection: "column" }]}>
        <View style={{ flex: 1 }}>
          <Tracker />
        </View>
        <View style={[s.panel, { flex: 1 }]}>
          <Heading t={t} title="This month" />
          <Text style={s.number}>
            {hours(
              records.filter((a) => a.end).reduce((n, a) => n + elapsed(a), 0),
            )}
          </Text>
          <Text style={[s.small, { marginTop: 8 }]}>
            Credited across completed sessions
          </Text>
          <View style={[s.line, s.between, { marginTop: 22 }]}>
            <Text style={s.small}>Completed sessions</Text>
            <Text style={s.body}>{records.filter((a) => a.end).length}</Text>
          </View>
          <View style={[s.line, s.between]}>
            <Text style={s.small}>Daily target</Text>
            <Text style={s.body}>{data.settings.dailyHours} hours</Text>
          </View>
          <Text style={[s.small, { marginTop: 20, lineHeight: 19 }]}>
            Unpaid breaks are excluded. Live sessions are credited after
            clock-out.
          </Text>
        </View>
      </View>
      <View style={[s.panel, { marginTop: 24 }]}>
        <Heading
          t={t}
          title="Daily time record"
          right={
            <Button
              small
              kind="outline"
              t={t}
              icon={Download}
              onPress={() =>
                exportReport("attendance", data).catch((e) => notify(String(e)))
              }
            >
              Export PDF
            </Button>
          }
        />
        <AttendanceList records={data.attendance} />
      </View>
    </>
  );
}
export function JournalScreen() {
  const { data, t, open } = useApp(),
    s = styles(t),
    [search, setSearch] = useState("");
  const entries = [...data.journals]
    .filter((j) =>
      `${j.title} ${j.body}`.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageTitle
        title="A record of becoming."
        subtitle="The work, the lessons, and everything in between."
        action={
          <Button t={t} icon={Plus} onPress={() => open("journal")}>
            Write an entry
          </Button>
        }
      />
      <View
        style={{
          flexDirection: "row",
          gap: 10,
          alignItems: "center",
          backgroundColor: t.surface,
          borderWidth: 1,
          borderColor: t.border,
          borderRadius: 10,
          paddingHorizontal: 15,
          minHeight: 48,
          marginBottom: 24,
        }}
      >
        <Search size={16} color={t.muted} />
        <TextInput
          accessibilityLabel="Search journal"
          value={search}
          onChangeText={setSearch}
          placeholder="Find an entry…"
          placeholderTextColor={t.muted}
          style={{
            flex: 1,
            fontFamily: font.regular,
            fontSize: 14,
            color: t.text,
            padding: 8,
          }}
        />
      </View>
      <View style={s.panel}>
        <Heading
          t={t}
          title={`${entries.length} ${entries.length === 1 ? "entry" : "entries"}`}
        />
        {entries.length || !search ? (
          <JournalRows entries={entries} />
        ) : (
          <Empty
            t={t}
            title="No matching entries"
            body="Try another word or clear your search."
          />
        )}
      </View>
    </>
  );
}
export function ExpensesScreen() {
  const { data, t, compact, now, open } = useApp(),
    s = styles(t),
    month = dayKey(now).slice(0, 7),
    monthly = data.transactions.filter((x) => x.date.startsWith(month)),
    spent = monthly
      .filter((x) => x.kind === "expense")
      .reduce((n, x) => n + x.amount, 0),
    income = monthly
      .filter((x) => x.kind === "income")
      .reduce((n, x) => n + x.amount, 0),
    breakdown = categories
      .map((category) => ({
        category,
        amount: monthly
          .filter((x) => x.kind === "expense" && x.category === category)
          .reduce((n, x) => n + x.amount, 0),
      }))
      .filter((x) => x.amount);
  let offset = 0;
  const shades = [
    "#eee",
    "#aaa",
    "#777",
    "#555",
    "#444",
    "#333",
    "#bbb",
    "#888",
    "#666",
  ];
  return (
    <>
      <PageTitle
        title="A little more peace of mind."
        subtitle="Your allowance, expenses, and the space in between."
        action={
          <Button t={t} icon={Plus} onPress={() => open("transaction")}>
            Add transaction
          </Button>
        }
      />
      <View style={[s.grid, compact && { flexDirection: "column" }]}>
        <View style={[s.panel, { flex: 1 }]}>
          <Text style={s.small}>AVAILABLE BALANCE · ALL TIME</Text>
          <Text style={[s.number, { marginVertical: 22, fontSize: 37 }]}>
            {money(balance(data.transactions))}
          </Text>
          {[
            ["Income this month", money(income)],
            ["Expenses this month", money(spent)],
            [
              "Monthly budget",
              data.settings.allowance
                ? money(data.settings.allowance)
                : "Not set",
            ],
          ].map(([label, value]) => (
            <View key={label} style={[s.between, s.line]}>
              <Text style={s.small}>{label}</Text>
              <Text style={s.body}>{value}</Text>
            </View>
          ))}
        </View>
        <View style={[s.panel, { flex: 1 }]}>
          <Heading t={t} title="Where it goes" />
          <View
            style={[
              s.row,
              { justifyContent: "space-around", flexWrap: "wrap", gap: 24 },
            ]}
          >
            <Svg width={144} height={144} viewBox="0 0 144 144">
              <Circle
                cx={72}
                cy={72}
                r={56}
                fill="none"
                stroke={t.border}
                strokeWidth={14}
              />
              {breakdown.map((b, i) => {
                const part = (b.amount / spent) * 351.86,
                  start = offset;
                offset += part;
                return (
                  <Circle
                    key={b.category}
                    cx={72}
                    cy={72}
                    r={56}
                    fill="none"
                    stroke={shades[i]}
                    strokeWidth={14}
                    strokeDasharray={`${Math.max(0, part - 3)} ${351.86 - Math.max(0, part - 3)}`}
                    strokeDashoffset={-start}
                    rotation={-90}
                    origin="72,72"
                  />
                );
              })}
            </Svg>
            <View style={{ flex: 1, minWidth: 130, gap: 12 }}>
              {breakdown.length ? (
                breakdown.map((b, i) => (
                  <View key={b.category} style={s.between}>
                    <View style={s.row}>
                      <View
                        style={{
                          width: 6,
                          height: 6,
                          backgroundColor: shades[i],
                        }}
                      />
                      <Text style={s.small}>{b.category}</Text>
                    </View>
                    <Text style={s.small}>
                      {Math.round((b.amount / spent) * 100)}%
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={[s.small, { lineHeight: 20 }]}>
                  Your spending breakdown will appear after your first expense.
                </Text>
              )}
            </View>
          </View>
        </View>
      </View>
      <View style={[s.panel, { marginTop: 24 }]}>
        <Heading t={t} title="Transactions" />
        <TransactionRows
          records={[...data.transactions].sort((a, b) =>
            b.date.localeCompare(a.date),
          )}
        />
      </View>
    </>
  );
}
