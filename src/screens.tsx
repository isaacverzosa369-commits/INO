import DesktopNotebook from "./DesktopNotebook";
import InternshipProgress from "./InternshipProgress";
import MobileOverview from "./MobileOverview";
import React, { useState } from "react";
import { Text, TextInput, View, useWindowDimensions } from "react-native";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Download,
  NotebookPen,
  Plus,
  Search,
  Wallet,
} from "lucide-react-native";
import Svg, { Circle } from "react-native-svg";
import { balance, dayKey, elapsed, hours } from "./domain";
import { Button, Empty, Heading, font, money, styles } from "./ui";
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
  const { compact } = useApp();
  return compact ? <MobileOverview /> : <DesktopNotebook />;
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
