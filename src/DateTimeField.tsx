import React, { useRef, useState } from "react";
import { Keyboard, ScrollView, Text, View } from "react-native";
import { ChevronDown, Check } from "lucide-react-native";
import Pressable from "./SoundPressable";
import { Theme, font } from "./ui";
type Option = { value: string; label: string };
const pad = (n: number) => String(n).padStart(2, "0");
const months = Array.from({ length: 12 }, (_, i) => ({
  value: pad(i + 1),
  label: new Date(2000, i, 1).toLocaleDateString("en-US", { month: "short" }),
}));
function Choice({
  label,
  value,
  options,
  t,
  active,
  onToggle,
  onChange,
  disabled,
}: {
  label: string;
  value: string;
  options: Option[];
  t: Theme;
  active: boolean;
  onToggle: () => void;
  onChange: (s: string) => void;
  disabled?: boolean;
}) {
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const index = options.findIndex((o) => o.value === value);
  return (
    <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
      <Pressable
        accessibilityRole="combobox"
        aria-expanded={active}
        accessibilityLabel={label}
        accessibilityValue={{ text: options[index]?.label || value }}
        accessibilityState={{ expanded: active, disabled }}
        disabled={disabled}
        onPress={() => {
          Keyboard.dismiss();
          onToggle();
        }}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 4,
          borderWidth: 1,
          borderColor: active ? t.text : t.border,
          backgroundColor: pressed ? t.tint : t.surface,
          borderRadius: 13,
          paddingHorizontal: 10,
          minHeight: 48,
        })}
      >
        <Text
          style={{
            fontFamily: font.medium,
            fontSize: 16,
            color: t.text,
            flexShrink: 1,
          }}
        >
          {options[index]?.label || value}
        </Text>
        <ChevronDown size={14} color={t.muted} />
      </Pressable>
      {active && (
        <ScrollView
          ref={ref}
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() =>
            ref.current?.scrollTo({
              y: Math.max(0, index * 44 - 44),
              animated: false,
            })
          }
          style={{
            maxHeight: 180,
            borderWidth: 1,
            borderColor: t.border,
            borderRadius: 13,
            backgroundColor: t.surface,
          }}
        >
          {options.map((o) => (
            <Pressable
              key={o.value}
              accessibilityRole="button"
              accessibilityLabel={"Choose " + o.label}
              accessibilityState={{ selected: o.value === value }}
              onPress={() => onChange(o.value)}
              style={({ pressed }) => ({
                minHeight: 44,
                paddingHorizontal: 10,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                backgroundColor:
                  pressed || value === o.value ? t.tint : t.surface,
                gap: 3,
              })}
            >
              <Text
                style={{
                  fontFamily: font.regular,
                  fontSize: 15,
                  color: t.text,
                }}
              >
                {o.label}
              </Text>
              {value === o.value && <Check size={13} color={t.text} />}
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}
export default function DateTimeField({
  label,
  value,
  onChange,
  t,
  mode = "date",
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  t: Theme;
  mode?: "date" | "time";
  disabled?: boolean;
}) {
  const [active, setActive] = useState<string | null>(null);
  const choose = (
    part: string,
    current: string,
    options: Option[],
    change: (s: string) => void,
  ) => (
    <Choice
      key={part}
      label={label + " " + part}
      value={current}
      options={options}
      t={t}
      active={active === part}
      disabled={disabled}
      onToggle={() => setActive(active === part ? null : part)}
      onChange={(v) => {
        change(v);
        setActive(null);
      }}
    />
  );
  let fields: React.ReactNode;
  if (mode === "date") {
    const fallback = new Date();
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    const year = parts ? Number(parts[1]) : fallback.getFullYear(),
      month = parts ? Number(parts[2]) : fallback.getMonth() + 1,
      day = parts ? Number(parts[3]) : fallback.getDate();
    const update = (y: number, m: number, d: number) =>
      onChange(
        y + "-" + pad(m) + "-" + pad(Math.min(d, new Date(y, m, 0).getDate())),
      );
    const years = Array.from(
      { length: Math.max(2100, year) - Math.min(1900, year) + 1 },
      (_, i) => {
        const y = Math.min(1900, year) + i;
        return { value: String(y), label: String(y) };
      },
    );
    fields = (
      <>
        {choose("month", pad(month), months, (v) =>
          update(year, Number(v), day),
        )}
        {choose(
          "day",
          pad(day),
          Array.from(
            { length: new Date(year, month, 0).getDate() },
            (_, i) => ({ value: pad(i + 1), label: pad(i + 1) }),
          ),
          (v) => update(year, month, Number(v)),
        )}
        {choose("year", String(year), years, (v) =>
          update(Number(v), month, day),
        )}
      </>
    );
  } else {
    const [h, m] = value.split(":").map(Number);
    const hour = Number.isFinite(h) ? h : 8,
      minute = Number.isFinite(m) ? m : 0;
    const period = hour >= 12 ? "PM" : "AM";
    const update = (h12: number, min: number, p: string) =>
      onChange(pad((h12 % 12) + (p === "PM" ? 12 : 0)) + ":" + pad(min));
    fields = (
      <>
        {choose(
          "hour",
          pad(hour % 12 || 12),
          Array.from({ length: 12 }, (_, i) => ({
            value: pad(i + 1),
            label: pad(i + 1),
          })),
          (v) => update(Number(v), minute, period),
        )}
        {choose(
          "minute",
          pad(minute),
          Array.from({ length: 60 }, (_, i) => ({
            value: pad(i),
            label: pad(i),
          })),
          (v) => update(hour % 12 || 12, Number(v), period),
        )}
        {choose(
          "period",
          period,
          [
            { value: "AM", label: "AM" },
            { value: "PM", label: "PM" },
          ],
          (v) => update(hour % 12 || 12, minute, v),
        )}
      </>
    );
  }
  return (
    <View style={{ gap: 8, marginBottom: 20 }}>
      <Text style={{ fontFamily: font.medium, fontSize: 12, color: t.muted }}>
        {label}
      </Text>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
        {fields}
      </View>
    </View>
  );
}
