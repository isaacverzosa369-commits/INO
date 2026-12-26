import { TourTarget } from "./shared";
import React, { useState } from "react";
import { Text, TextInput, View } from "react-native";
import {
  ArrowUpRight,
  NotebookPen,
  Plus,
  Search,
  Quote,
} from "lucide-react-native";
import Pressable from "./SoundPressable";
import { useApp } from "./shared";
import { Button, font, styles, dateLabel } from "./ui";
export default function JournalNotebook() {
  const { data, t, compact, open, edit } = useApp();
  const s = styles(t);
  const [search, setSearch] = useState("");
  const entries = [...data.journals]
    .filter((j) =>
      (j.title + " " + j.body).toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt - a.updatedAt);
  const draft = data.drafts.new;
  const hasDraft = !!(draft?.title || draft?.body);
  return (
    <View style={{ gap: 24 }}>
      <View style={[s.between, { flexWrap: "wrap", gap: 18 }]}>
        <View style={{ gap: 8 }}>
          <Text
            style={{
              fontFamily: font.bold,
              fontSize: compact ? 32 : 39,
              color: t.text,
              letterSpacing: -1,
            }}
          >
            Your days, in your words.
          </Text>
          <Text style={s.small}>
            A quiet place for the work, the lessons, and what comes next.
          </Text>
        </View>
        <TourTarget>
          <Button t={t} icon={Plus} onPress={() => open("journal")}>
            {hasDraft ? "Continue writing" : "Write an entry"}
          </Button>
        </TourTarget>
      </View>
      {(hasDraft || !data.journals.length) && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            hasDraft ? "Continue journal draft" : "Start a journal entry"
          }
          onPress={() => open("journal")}
          style={({ pressed }) => ({
            padding: compact ? 24 : 30,
            borderRadius: 26,
            backgroundColor: t.text,
            opacity: pressed ? 0.9 : 1,
            gap: 18,
          })}
        >
          <View style={s.between}>
            <Quote size={28} color={t.inverse} />
            <ArrowUpRight size={22} color={t.inverse} />
          </View>
          <Text
            style={{
              color: t.inverse,
              fontFamily: font.medium,
              fontSize: compact ? 25 : 31,
              lineHeight: compact ? 33 : 39,
              maxWidth: 570,
            }}
          >
            {hasDraft
              ? draft.title || "A thought worth coming back to."
              : "What did today teach you?"}
          </Text>
          <Text
            numberOfLines={2}
            style={{
              color: t.inverse,
              opacity: 0.7,
              fontFamily: font.regular,
              fontSize: 14,
              lineHeight: 23,
              maxWidth: 540,
            }}
          >
            {hasDraft
              ? draft.body ||
                "Your unfinished page is here. Pick up where you left off."
              : "A small win. A difficult moment. Something you want to remember. Start anywhere."}
          </Text>
          <Text
            style={{
              color: t.inverse,
              fontFamily: font.medium,
              fontSize: 11,
              opacity: 0.7,
            }}
          >
            {hasDraft
              ? "UNFINISHED DRAFT / ON THIS DEVICE"
              : "ONE PAGE AT A TIME"}
          </Text>
        </Pressable>
      )}
      <View style={[s.between, { gap: 16, flexWrap: "wrap" }]}>
        <Text style={{ fontFamily: font.medium, fontSize: 21, color: t.text }}>
          The collection{" "}
          <Text style={{ color: t.muted, fontSize: 13 }}>
            {" "}
            / {entries.length}
          </Text>
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 9,
            paddingHorizontal: 14,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: t.border,
            backgroundColor: t.surface,
            minHeight: 48,
            width: compact ? "100%" : 280,
          }}
        >
          <Search size={17} color={t.muted} />
          <TextInput
            accessibilityLabel="Search journal"
            placeholder="Find a thought..."
            placeholderTextColor={t.muted}
            value={search}
            onChangeText={setSearch}
            style={{
              flex: 1,
              minWidth: 0,
              fontFamily: font.regular,
              fontSize: 16,
              color: t.text,
              paddingVertical: 11,
            }}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
        {entries.map((j) => (
          <Pressable
            key={j.id}
            accessibilityRole="button"
            accessibilityLabel={"Read journal: " + j.title}
            onPress={() => edit(j)}
            style={({ pressed }) => ({
              width: compact ? "100%" : "48%",
              flexGrow: compact ? 0 : 1,
              minWidth: compact ? 0 : 240,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: t.border,
              backgroundColor: t.surface,
              padding: 24,
              minHeight: 218,
              opacity: pressed ? 0.8 : 1,
              gap: 14,
            })}
          >
            <View style={s.between}>
              <Text style={[s.small, { fontSize: 11 }]}>
                {dateLabel(j.date)}
              </Text>
              <ArrowUpRight size={17} color={t.muted} />
            </View>
            <Text
              numberOfLines={2}
              style={{
                fontFamily: font.medium,
                fontSize: 22,
                lineHeight: 28,
                color: t.text,
              }}
            >
              {j.title}
            </Text>
            <Text
              numberOfLines={4}
              style={{
                fontFamily: font.regular,
                fontSize: 14,
                lineHeight: 23,
                color: t.muted,
              }}
            >
              {j.body ||
                "A title for a moment. Open this page to add its story."}
            </Text>
            <Text style={[s.small, { fontSize: 10, marginTop: "auto" }]}>
              {j.body.trim() ? j.body.trim().split(/\s+/).length : 0} words
            </Text>
          </Pressable>
        ))}
      </View>
      {!entries.length && (
        <View style={{ alignItems: "center", paddingVertical: 32, gap: 12 }}>
          <NotebookPen size={31} color={t.muted} />
          <Text
            style={{ fontFamily: font.medium, fontSize: 18, color: t.text }}
          >
            {search ? "No pages found" : "Your first page is waiting."}
          </Text>
          <Text
            style={[
              s.small,
              { textAlign: "center", maxWidth: 290, lineHeight: 22 },
            ]}
          >
            {search
              ? "Try another word or clear your search."
              : "You do not need a perfect story. A few honest lines are a good start."}
          </Text>
        </View>
      )}
    </View>
  );
}
