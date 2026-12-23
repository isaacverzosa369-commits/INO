import React from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check, ChevronLeft, Trash2 } from "lucide-react-native";
import { Button, Theme, font, styles } from "./ui";
import Pressable from "./SoundPressable";
const prompts = [
  { title: "A small win", text: "Today, I made progress on..." },
  {
    title: "Something I learned",
    text: "One thing I understand better now...",
  },
  { title: "For tomorrow", text: "The next thing I want to try..." },
];
export default function JournalWriting({
  t,
  date,
  title,
  body,
  error,
  saving,
  onDate,
  onTitle,
  onBody,
  onClose,
  onSave,
  onDelete,
}: {
  t: Theme;
  date: string;
  title: string;
  body: string;
  error: string;
  saving: boolean;
  onDate: (s: string) => void;
  onTitle: (s: string) => void;
  onBody: (s: string) => void;
  onClose: () => void;
  onSave: () => void;
  onDelete?: () => void;
}) {
  const { width } = useWindowDimensions();
  const compact = width < 700;
  const insets = useSafeAreaInsets();
  const s = styles(t);
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  return (
    <Modal
      visible
      transparent={!compact}
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{
          flex: 1,
          backgroundColor: compact ? t.surface : "#0008",
          padding: compact ? 0 : 24,
          justifyContent: "center",
        }}
      >
        <View
          style={{
            width: "100%",
            maxWidth: 820,
            alignSelf: "center",
            flex: compact ? 1 : undefined,
            height: compact ? "100%" : "92%",
            backgroundColor: t.surface,
            borderRadius: compact ? 0 : 28,
            paddingTop: compact ? insets.top : 0,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              padding: compact ? 16 : 24,
              borderBottomWidth: 1,
              borderColor: t.border,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close editor"
              onPress={onClose}
              disabled={saving}
              style={[
                s.iconButton,
                { backgroundColor: t.raised, borderRadius: 16 },
              ]}
            >
              <ChevronLeft size={21} color={t.text} />
            </Pressable>
            <View style={{ flex: 1, gap: 3 }}>
              <Text
                style={{ fontFamily: font.medium, color: t.text, fontSize: 16 }}
              >
                A page of your internship
              </Text>
              <Text style={[s.small, { fontSize: 10 }]}>
                Draft kept on this device
              </Text>
            </View>
            <Button t={t} small icon={Check} onPress={onSave} disabled={saving}>
              {saving ? "Saving..." : "Save entry"}
            </Button>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              padding: compact ? 22 : 38,
              gap: 22,
              flexGrow: 1,
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <Text style={[s.small, { fontSize: 11 }]}>ENTRY DATE</Text>
              <TextInput
                accessibilityLabel="Date / YYYY-MM-DD"
                value={date}
                onChangeText={onDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={t.muted}
                style={{
                  fontFamily: font.regular,
                  color: t.text,
                  fontSize: 16,
                  borderBottomWidth: 1,
                  borderColor: t.border,
                  padding: 8,
                  minWidth: 140,
                }}
              />
            </View>
            <TextInput
              accessibilityLabel="Title"
              value={title}
              onChangeText={onTitle}
              placeholder="Give this day a title..."
              placeholderTextColor={t.muted}
              multiline
              style={{
                fontFamily: font.medium,
                fontSize: compact ? 27 : 34,
                lineHeight: compact ? 35 : 42,
                color: t.text,
                padding: 0,
              }}
            />
            <TextInput
              accessibilityLabel="Notes & reflections"
              value={body}
              onChangeText={onBody}
              placeholder="Start with what is on your mind.

What you worked on. What surprised you. What you want to remember."
              placeholderTextColor={t.muted}
              multiline
              autoFocus
              textAlignVertical="top"
              style={{
                fontFamily: font.regular,
                fontSize: 17,
                lineHeight: 29,
                color: t.text,
                padding: 0,
                minHeight: compact ? 265 : 300,
                flexGrow: 1,
              }}
            />
            <View style={{ gap: 12 }}>
              <Text style={[s.small, { fontSize: 11 }]}>
                NEED A STARTING POINT?
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {prompts.map((p) => (
                  <Pressable
                    key={p.title}
                    accessibilityRole="button"
                    accessibilityLabel={"Use prompt: " + p.title}
                    disabled={saving}
                    onPress={() => {
                      if (!title.trim()) onTitle(p.title);
                      onBody(body + (body.trim() ? "\n\n" : "") + p.text + " ");
                    }}
                    style={({ pressed }) => ({
                      borderWidth: 1,
                      borderColor: t.border,
                      backgroundColor: pressed ? t.tint : t.raised,
                      paddingHorizontal: 14,
                      paddingVertical: 12,
                      borderRadius: 15,
                      minHeight: 44,
                    })}
                  >
                    <Text
                      style={{
                        fontFamily: font.medium,
                        fontSize: 12,
                        color: t.text,
                      }}
                    >
                      {p.title}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
            {error ? (
              <Text
                accessibilityRole="alert"
                style={{ fontFamily: font.medium, color: t.text, fontSize: 14 }}
              >
                {error}
              </Text>
            ) : null}
            <View
              style={[
                s.between,
                {
                  paddingTop: 12,
                  borderTopWidth: 1,
                  borderColor: t.border,
                  gap: 12,
                  flexWrap: "wrap",
                },
              ]}
            >
              <Text style={[s.small, { fontSize: 11 }]}>
                {words} {words === 1 ? "word" : "words"} / Title is optional
              </Text>
              {onDelete && (
                <Button
                  t={t}
                  kind="quiet"
                  small
                  icon={Trash2}
                  disabled={saving}
                  onPress={onDelete}
                >
                  Delete entry
                </Button>
              )}
            </View>
          </ScrollView>
          <View style={{ height: Math.max(insets.bottom, 12) }} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
