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
import { ArrowLeft, ArrowRight, Pointer } from "lucide-react-native";
import { StyleSheet, useWindowDimensions } from "react-native";
import Pressable from "./SoundPressable";
import Svg, { Path } from "react-native-svg";
import { Button, Field, font, styles, themes } from "./ui";
import { useApp } from "./shared";
import { mascotSources } from "./mascots";

const lessons = [
  {
    path: "/attendance",
    title: "Track your hours",
    body: "Clock in when you start, pause for breaks and clock out when you finish. Try it here without logging time.",
  },
  {
    path: "/journal",
    title: "Capture a lesson",
    body: "Open Journal and write about one thing you learned today. INO keeps your draft until you save it.",
  },
  {
    path: "/expenses",
    title: "Map your spending",
    body: "Add a transaction in Expenses. Include the time and location to see the purchase on your web map.",
  },
  {
    path: "/calendar",
    title: "Revisit any day",
    body: "Switch months with the arrows, then pick a day to see your hours, notes, expenses and Philippine holidays.",
  },
  {
    path: "/reports",
    title: "Share your progress",
    body: "Preview your time record, journal or financial report before exporting a PDF. Replay this tour anytime in Settings.",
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
  const { setTourPath } = useApp();
  const path = lesson?.path ?? "/";
  React.useLayoutEffect(() => {
    setTourPath(path);
    return () => setTourPath(null);
  }, [path, setTourPath]);
  if (step === 0 || lesson)
    return (
      <Coach
        key={step}
        step={step}
        error={error}
        advance={() => move(last ? "complete" : step + 1)}
        back={() => move(step - 1)}
        skip={skip}
      />
    );
  const headings = ["", "What should INO call you?", "Set your training goal"];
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
          <Text style={[s.body, { textAlign: "center", marginBottom: 20 }]}>
            {step === 1
              ? "Hi, I’m INO. It’s great to meet you!"
              : "Let’s set a goal together."}
          </Text>
          <Image
            source={step === 1 ? mascotSources.welcome : mascotSources.notebook}
            accessibilityLabel="INO cat companion"
            style={{
              height: 175,
              width: 175,
              resizeMode: "contain",
              alignSelf: "center",
              marginBottom: 25,
            }}
          />
          <Text
            style={{
              fontFamily: font.medium,
              textAlign: "center",
              fontSize: 10,
              letterSpacing: 1.5,
              color: t.muted,
              marginBottom: 13,
            }}
          >
            STEP {step + 1} OF {pageCount}{" "}
          </Text>
          <Text
            accessibilityRole="header"
            accessibilityLiveRegion="polite"
            style={{
              fontFamily: font.bold,
              textAlign: "center",
              fontSize: 29,
              lineHeight: 35,
              color: t.text,
              letterSpacing: -0.8,
              marginBottom: 14,
            }}
          >
            {headings[step]}
          </Text>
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
                icon={ArrowRight}
                onPress={() => move(last ? "complete" : step + 1)}
              >
                Next
              </Button>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
function Coach({
  step,
  error,
  advance,
  back,
  skip,
}: {
  step: number;
  error: string;
  advance: () => void;
  back: () => void;
  skip: () => void;
}) {
  const { tutorialTarget, tourPath, saving, data } = useApp();
  const { width: w, height: h } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [practice, setPractice] = useState(0);
  const lesson = lessons[step - 3];
  const [box, setBox] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  }>();
  const [size, setSize] = useState(210);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!lesson || lesson.path !== tourPath) return;
    let live = true;
    const measure = () =>
      tutorialTarget.current?.measureInWindow((x, y, width, height) => {
        if (live && width && height) setBox({ x, y, width, height });
      });
    const timers = [30, 250, 600].map((delay) => setTimeout(measure, delay));
    return () => {
      live = false;
      timers.forEach(clearTimeout);
    };
  }, [lesson, tourPath, tutorialTarget, w, h]);
  const minY = insets.top + 64,
    maxY = h - insets.bottom - 16;
  const width = Math.min(w - 32, lesson ? 342 : 430);
  const cx = box ? box.x + box.width / 2 : w / 2;
  const left = Math.max(16, Math.min(w - width - 16, cx - width / 2));
  const above =
    box && box.y + box.height + size + 24 > maxY && box.y - size - 24 >= minY;
  const y = box
    ? above
      ? box.y - size - 24
      : box.y + box.height + 24
    : (h - size) / 2;
  const top = Math.max(minY, Math.min(maxY - size, y));
  const hole =
    box && box.y >= minY - 12 && box.y + box.height < h && Math.abs(top - y) < 2
      ? box
      : null;
  const white = { color: "#fff", fontFamily: font.medium, fontSize: 14 };
  const label =
    step === 0
      ? "Start tutorial"
      : step === pageCount - 1
        ? "Finish tutorial"
        : "Next";
  const first = (data.settings.name || "").trim().split(/\s+/)[0];
  return (
    <Modal
      transparent
      animationType={reduced ? "none" : "fade"}
      onRequestClose={skip}
    >
      <View style={{ flex: 1 }}>
        <Svg
          width="100%"
          height="100%"
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          <Path
            fill="rgba(0,0,0,0.76)"
            fillRule="evenodd"
            d={
              `M0 0H${w}V${h}H0Z` +
              (hole
                ? ` M${hole.x + 10} ${hole.y - 5} h${hole.width - 20} q15 0 15 15 v${hole.height - 20} q0 15 -15 15 h${20 - hole.width} q-15 0 -15 -15 v${20 - hole.height} q0 -15 15 -15Z`
                : "")
            }
          />
        </Svg>
        <Pressable
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel={label}
          style={StyleSheet.absoluteFill}
          onPress={advance}
        />
        <View
          pointerEvents="box-none"
          style={{
            paddingTop: insets.top + 8,
            paddingBottom: 6,
            backgroundColor: "rgba(15,15,16,0.94)",
            paddingHorizontal: 20,
            flexDirection: "row",
            gap: 16,
            alignItems: "center",
          }}
        >
          {step > 0 && (
            <Pressable
              accessibilityRole="button"
              disabled={saving}
              onPress={back}
              style={{ paddingVertical: 14 }}
            >
              <Text style={white}>Back</Text>
            </Pressable>
          )}
          <View
            pointerEvents="none"
            accessibilityRole="progressbar"
            accessibilityValue={{ now: step + 1, min: 0, max: pageCount }}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 4,
              backgroundColor: "#ffffff40",
            }}
          >
            <View
              style={{
                width: `${(100 * (step + 1)) / pageCount}%`,
                height: 4,
                borderRadius: 4,
                backgroundColor: "white",
              }}
            />
          </View>
          <Pressable
            accessibilityLabel="Skip tutorial"
            accessibilityRole="button"
            disabled={saving}
            onPress={skip}
            style={{ paddingVertical: 14 }}
          >
            <Text style={white}>Skip</Text>
          </Pressable>
        </View>
        <View
          pointerEvents="box-none"
          onLayout={(e) => setSize(e.nativeEvent.layout.height)}
          style={{
            position: "absolute",
            left,
            top,
            width,
            alignItems: "center",
            gap: 14,
          }}
        >
          <View
            pointerEvents="box-none"
            style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
          >
            {!lesson && (
              <Image
                pointerEvents="none"
                source={mascotSources.welcome}
                style={{
                  width: width * 0.28,
                  height: 135,
                  resizeMode: "contain",
                }}
              />
            )}
            <View
              pointerEvents="box-none"
              style={{
                flex: 1,
                backgroundColor: "#1c1c1e",
                borderRadius: 22,
                padding: 18,
                gap: 8,
              }}
            >
              {(!lesson || hole) && (
                <View
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    width: 16,
                    height: 16,
                    backgroundColor: "#1c1c1e",
                    transform: [{ rotate: "45deg" }],
                    ...(!lesson
                      ? { left: -7, top: "56%" }
                      : {
                          left: Math.min(
                            width - 34,
                            Math.max(18, cx - left - 8),
                          ),
                          ...(above ? { bottom: -7 } : { top: -7 }),
                        }),
                  }}
                />
              )}
              <Text
                pointerEvents="none"
                accessibilityLiveRegion="polite"
                style={{ ...white, fontFamily: font.bold, fontSize: 19 }}
              >
                {lesson?.title ??
                  (first ? `Welcome, ${first}!` : "Welcome to INO!")}
              </Text>
              <Text
                pointerEvents="none"
                style={{
                  ...white,
                  fontFamily: font.regular,
                  color: "#d1d1d6",
                  fontSize: 15,
                  lineHeight: 21,
                }}
              >
                {lesson?.body ??
                  "I’m INO. I’ll show you how to track your internship hours, save your notes and see where your money goes."}
              </Text>
              {step === 3 &&
                (practice === 2 ? (
                  <Text pointerEvents="none" style={white}>
                    Well done! No time was logged.
                  </Text>
                ) : (
                  <Button
                    t={themes.dark}
                    onPress={() => setPractice(practice + 1)}
                  >
                    {practice ? "Practice clock out" : "Practice clock in"}
                  </Button>
                ))}
              {error ? <Text style={white}>{error}</Text> : null}
            </View>
          </View>
          <View pointerEvents="none" style={{ alignItems: "center", gap: 6 }}>
            <Pointer color="white" size={20} />
            <Text style={white}>
              Tap anywhere to{" "}
              {label === "Finish tutorial" ? "finish" : "continue"}
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}
