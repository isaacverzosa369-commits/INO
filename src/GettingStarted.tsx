import { useStore } from "./store";
import { useReducedMotion } from "react-native-reanimated";
import React, { useState, useEffect } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ArrowRight,
  CalendarDays,
  FileText,
  Check,
  Clock3,
  NotebookPen,
  Wallet,
  ArrowLeft,
} from "lucide-react-native";
import { Button, Field, font, styles } from "./ui";
import { useApp } from "./shared";
import { mascotSources } from "./mascots";

const lessons = [
  {
    icon: Clock3,
    title: "Track your hours",
    section: "Attendance",
    body: "Clock in when you start. Use Break when you step away, then clock out at the end of your shift. You can also set a weekly schedule in Settings.",
  },
  {
    icon: NotebookPen,
    title: "Capture a lesson",
    section: "Journal",
    body: "Open Journal and choose Write an entry. Give it a title, then note what you did and what you learned. Your draft stays available until you save.",
    example:
      "Today I tested the sign-in form and learned how to describe a bug.",
  },
  {
    icon: Wallet,
    title: "Record your spending",
    section: "Expenses",
    body: "Choose Add transaction to record an expense or income. For the expense map, add the purchase location and time. Only purchases with a location appear on the web map.",
    example: "Lunch  /  Food & meals  /  ₱85.00",
  },
  {
    icon: CalendarDays,
    title: "Revisit any day",
    section: "Calendar",
    body: "Select a date to see your hours, journal and expenses together. Holiday markers show Philippine holidays. If you use automatic attendance, you can choose whether to work on a holiday.",
    example: "Monday  /  8 hours  /  1 entry  /  ₱85.00",
  },
  {
    icon: FileText,
    title: "Share your progress",
    section: "Reports",
    body: "Open Reports and choose Preview & export PDF. Check your details before sharing. You can also download a backup of your notebook.",
    example: "You can replay this tutorial anytime in Settings.",
  },
];
const pageCount = 3 + lessons.length;

export function FirstRunTutorial({ blocked }: { blocked: boolean }) {
  const { data } = useApp();
  const session = useStore((s) => s.session);
  const syncStatus = useStore((s) => s.syncStatus);
  const recovering = useStore((s) => s.recovering);
  const [started, setStarted] = useState(false);
  const saved = data.settings.tutorialStep;
  const user = session?.user;
  useEffect(() => {
    if (!user || blocked || recovering || syncStatus !== "synced" || started)
      return;
    const firstLogin =
      Math.abs(
        Date.parse(user.last_sign_in_at ?? "") - Date.parse(user.created_at),
      ) < 120000;
    const fresh =
      user.user_metadata?.ino_tutorial === 1 ||
      (user.app_metadata?.provider === "google" &&
        firstLogin &&
        !data._sync?.revision);
    if (typeof saved === "number" || (saved === undefined && fresh))
      setStarted(true);
  }, [
    user,
    blocked,
    recovering,
    syncStatus,
    started,
    saved,
    data._sync?.revision,
  ]);
  if (
    !started ||
    blocked ||
    recovering ||
    saved === "complete" ||
    saved === "skipped"
  )
    return null;
  const fullName = user?.user_metadata?.full_name;
  return (
    <GettingStarted
      visible
      automatic
      suggestedName={typeof fullName === "string" ? fullName : ""}
      onClose={() => setStarted(false)}
    />
  );
}

export default function GettingStarted({
  visible,
  automatic = false,
  suggestedName = "",
  onClose,
}: {
  visible: boolean;
  automatic?: boolean;
  suggestedName?: string;
  onClose: () => void;
}) {
  const { data, t, run, saving } = useApp();
  const insets = useSafeAreaInsets();
  const s = styles(t);
  const saved = data.settings.tutorialStep;
  const reduced = useReducedMotion();
  const [practice, setPractice] = useState(0);
  const [step, setStep] = useState(
      automatic &&
        typeof saved === "number" &&
        Number.isInteger(saved) &&
        saved >= 0 &&
        saved < pageCount
        ? saved
        : 0,
    ),
    [name, setName] = useState(data.settings.name || suggestedName),
    [required, setRequired] = useState(String(data.settings.requiredHours)),
    [error, setError] = useState("");
  const lesson = lessons[step - 3];
  const last = step === pageCount - 1;
  const move = async (destination: number | "skipped" | "complete") => {
    if (saving) return;
    setError("");
    const forward = destination === step + 1;
    const value = Number(required);
    if (forward && step === 1 && !name.trim()) {
      setError("Enter your name or skip the tutorial.");
      return;
    }
    if (
      forward &&
      step === 2 &&
      (!Number.isFinite(value) || value < 1 || value > 100000)
    ) {
      setError("Use a training goal between 1 and 100,000 hours.");
      return;
    }
    if (automatic || (forward && (step === 1 || step === 2))) {
      const ok = await run((d) => ({
        ...d,
        settings: {
          ...d.settings,
          ...(automatic ? { tutorialStep: destination } : {}),
          ...(forward && step === 1 ? { name: name.trim() } : {}),
          ...(forward && step === 2 ? { requiredHours: value } : {}),
        },
      }));
      if (!ok) {
        setError("Could not save this step. Please try again.");
        return;
      }
    }
    if (typeof destination === "number") setStep(destination);
    else onClose();
  };
  const skip = () => move("skipped");
  const headings = [
    "Welcome to INO",
    "What should INO call you?",
    "Set your training goal",
  ];
  return (
    <Modal
      visible={visible}
      animationType={reduced ? "none" : "fade"}
      onRequestClose={skip}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 22,
            paddingTop: 12,
            gap: 18,
          }}
        >
          <View
            accessibilityRole="progressbar"
            accessibilityLabel="Setup progress"
            accessibilityValue={{ min: 0, max: pageCount, now: step + 1 }}
            style={{
              height: 4,
              backgroundColor: t.border,
              borderRadius: 4,
              flex: 1,
            }}
          >
            <View
              style={{
                height: 4,
                width: `${((step + 1) * 100) / pageCount}%`,
                backgroundColor: t.text,
                borderRadius: 4,
              }}
            />
          </View>
          <Button kind="quiet" t={t} disabled={saving} onPress={skip}>
            Skip tutorial
          </Button>
        </View>
        <ScrollView
          key={step}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            padding: 25,
            justifyContent: "center",
            width: "100%",
            maxWidth: 500,
            alignSelf: "center",
          }}
        >
          <Image
            source={
              step === 0
                ? mascotSources.welcome
                : step === 2 || step === 4
                  ? mascotSources.notebook
                  : mascotSources.clipboard
            }
            accessibilityLabel="INO cat companion"
            style={{
              height: lesson ? 125 : 175,
              width: lesson ? 125 : 175,
              resizeMode: "contain",
              alignSelf: "center",
              marginBottom: 25,
            }}
          />
          <Text
            style={{
              fontFamily: font.medium,
              fontSize: 10,
              letterSpacing: 1.5,
              color: t.muted,
              marginBottom: 13,
            }}
          >
            STEP {step + 1} OF {pageCount}{" "}
            {lesson ? " / " + lesson.section.toUpperCase() : ""}
          </Text>
          <Text
            accessibilityRole="header"
            accessibilityLiveRegion="polite"
            style={{
              fontFamily: font.bold,
              fontSize: 29,
              lineHeight: 35,
              color: t.text,
              letterSpacing: -0.8,
              marginBottom: 14,
            }}
          >
            {lesson?.title ?? headings[step]}
          </Text>
          {step === 0 && (
            <Text style={[s.body, { lineHeight: 25, color: t.muted }]}>
              Set up your notebook, try the time tracker and see how to record
              your internship. You can skip now and return from Settings.
            </Text>
          )}
          {step === 1 && (
            <>
              <Text style={[s.small, { lineHeight: 22, marginBottom: 20 }]}>
                Use the name you'd like to see in your daily greeting. You can
                change it later in Settings.
              </Text>
              <Field
                label="Your name"
                value={name}
                onChange={setName}
                t={t}
                placeholder="What should INO call you?"
              />
            </>
          )}
          {step === 2 && (
            <>
              <Text style={[s.small, { lineHeight: 22, marginBottom: 20 }]}>
                Enter the total training hours required by your school. Your
                progress will use this goal.
              </Text>
              <Field
                label="Required training hours"
                value={required}
                onChange={setRequired}
                t={t}
                numeric
              />
            </>
          )}
          {lesson && (
            <View style={{ gap: 18 }}>
              <Text style={[s.body, { lineHeight: 24, color: t.muted }]}>
                {lesson.body}
              </Text>
              <View
                style={{
                  backgroundColor: t.surface,
                  borderColor: t.border,
                  borderWidth: 1,
                  borderRadius: 20,
                  padding: 18,
                  gap: 12,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <lesson.icon size={19} color={t.text} />
                  <Text style={s.body}>
                    {step === 3
                      ? "Practice only"
                      : last
                        ? "Good to know"
                        : "Example"}
                  </Text>
                </View>
                {step === 3 ? (
                  <>
                    <Text accessibilityLiveRegion="polite" style={s.small}>
                      {
                        [
                          "Try the buttons below. This won't create an attendance record.",
                          "You clocked in at 9 AM. Try ending your shift.",
                          "9 AM to 5 PM adds up to 8 hours. No time was logged.",
                        ][practice]
                      }
                    </Text>
                    <Button
                      t={t}
                      kind="outline"
                      onPress={() => setPractice((practice + 1) % 3)}
                    >
                      {
                        [
                          "Practice clock in",
                          "Practice clock out",
                          "Try again",
                        ][practice]
                      }
                    </Button>
                  </>
                ) : (
                  <Text style={[s.small, { lineHeight: 22 }]}>
                    {lesson.example}
                  </Text>
                )}
              </View>
            </View>
          )}
          {error ? (
            <Text
              accessibilityLiveRegion="polite"
              style={[s.small, { marginTop: 12 }]}
            >
              {error}
            </Text>
          ) : null}
        </ScrollView>
        <View
          style={{
            padding: 22,
            paddingBottom: Math.max(insets.bottom, 20),
            gap: 8,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              gap: 15,
              maxWidth: 450,
              width: "100%",
              alignSelf: "center",
            }}
          >
            {step > 0 && (
              <Button
                t={t}
                disabled={saving}
                kind="quiet"
                icon={ArrowLeft}
                onPress={() => move(step - 1)}
              >
                Back
              </Button>
            )}
            <View style={{ flex: 1 }}>
              <Button
                t={t}
                disabled={saving}
                icon={last ? Check : ArrowRight}
                onPress={() => move(last ? "complete" : step + 1)}
              >
                {last
                  ? "Finish tutorial"
                  : step === 0
                    ? "Start tutorial"
                    : "Next"}
              </Button>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
