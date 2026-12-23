import React, { useState } from "react";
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
  Check,
  Clock3,
  NotebookPen,
  Wallet,
  X,
} from "lucide-react-native";
import { Button, Field, font, styles } from "./ui";
import { useApp } from "./shared";
import { mascotSources } from "./mascots";
import Pressable from "./SoundPressable";

export default function GettingStarted({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { data, t, run, saving } = useApp();
  const insets = useSafeAreaInsets();
  const s = styles(t);
  const [step, setStep] = useState(0),
    [name, setName] = useState(data.settings.name),
    [required, setRequired] = useState(String(data.settings.requiredHours)),
    [error, setError] = useState("");
  const next = async () => {
    setError("");
    if (step === 1) {
      if (!name.trim()) {
        setError("Add your name, or skip for now.");
        return;
      }
      if (
        !(await run((d) => ({
          ...d,
          settings: { ...d.settings, name: name.trim() },
        })))
      )
        return;
    }
    if (step === 2) {
      const value = Number(required);
      if (!Number.isFinite(value) || value <= 0 || value > 100000) {
        setError("Use a training goal between 1 and 100,000 hours.");
        return;
      }
      if (
        !(await run((d) => ({
          ...d,
          settings: { ...d.settings, requiredHours: value },
        })))
      )
        return;
    }
    if (step === 3) onClose();
    else setStep(step + 1);
  };
  const headings = [
    "A notebook for your next chapter.",
    "Let's make it yours.",
    "Give your journey a goal.",
    "Your day, in three small habits.",
  ];
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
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
            accessibilityValue={{ min: 0, max: 4, now: step + 1 }}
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
                width: `${(step + 1) * 25}%`,
                backgroundColor: t.text,
                borderRadius: 4,
              }}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close setup guide"
            onPress={onClose}
            style={s.iconButton}
          >
            <X size={21} color={t.text} />
          </Pressable>
        </View>
        <ScrollView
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
            source={step === 2 ? mascotSources.notebook : mascotSources.welcome}
            accessibilityLabel="INO cat companion"
            style={{
              height: 185,
              width: 185,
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
            YOUR NOTEBOOK / {String(step + 1).padStart(2, "0")}
          </Text>
          <Text
            style={{
              fontFamily: font.bold,
              fontSize: 29,
              lineHeight: 35,
              color: t.text,
              letterSpacing: -0.8,
              marginBottom: 14,
            }}
          >
            {headings[step]}
          </Text>
          {step === 0 && (
            <Text style={[s.body, { lineHeight: 25, color: t.muted }]}>
              I'm INO, your internship companion. Let's put a name to your
              notebook and set the hours you're working toward.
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
          {step === 3 && (
            <View style={{ gap: 19 }}>
              {[
                {
                  Icon: Clock3,
                  title: "Show up",
                  body: "Clock in, take breaks, and save your work hours.",
                },
                {
                  Icon: NotebookPen,
                  title: "Keep the lesson",
                  body: "Write down what you worked on and learned.",
                },
                {
                  Icon: Wallet,
                  title: "Know the little costs",
                  body: "Record expenses and keep your allowance in view.",
                },
              ].map(({ Icon, title, body }) => (
                <View
                  key={title}
                  style={{
                    flexDirection: "row",
                    gap: 14,
                    alignItems: "flex-start",
                  }}
                >
                  <Icon size={22} color={t.text} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text
                      style={{
                        fontFamily: font.medium,
                        fontSize: 15,
                        color: t.text,
                      }}
                    >
                      {title}
                    </Text>
                    <Text style={[s.small, { lineHeight: 21 }]}>{body}</Text>
                  </View>
                </View>
              ))}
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
          <Button
            t={t}
            disabled={saving}
            icon={step === 3 ? Check : ArrowRight}
            onPress={next}
          >
            {saving
              ? "Saving..."
              : step === 3
                ? "Open my notebook"
                : step === 0
                  ? "Let's begin"
                  : "Continue"}
          </Button>
          {step < 3 && (
            <Button t={t} kind="quiet" onPress={onClose}>
              Skip for now
            </Button>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
