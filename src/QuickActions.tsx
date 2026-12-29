import React, { useEffect, useRef } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  withSpring,
  ReduceMotion,
  useReducedMotion,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Clock3, NotebookPen, Wallet, Plus } from "lucide-react-native";
import Pressable from "./SoundPressable";
import { font, type Theme } from "./ui";

const actions = [
  {
    mode: "journal",
    label: "Write a journal entry",
    title: "Journal",
    icon: NotebookPen,
  },
  {
    mode: "transaction",
    label: "Add transaction",
    title: "Transaction",
    icon: Wallet,
  },
  {
    mode: "manual",
    label: "Add time manually",
    title: "Log time",
    icon: Clock3,
  },
] as const;
type Action = (typeof actions)[number];
const ease = Easing.bezier(0.23, 1, 0.32, 1);

function Choice({
  action,
  index,
  progress,
  spread,
  onPress,
  t,
}: {
  action: Action;
  index: number;
  progress: SharedValue<number>;
  spread: number;
  onPress: () => void;
  t: Theme;
}) {
  const offset = (index - 1) * spread;
  const rise = index === 1 ? 154 : 96;
  const motion = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: Math.min(1, p * 2),
      transform: [
        { translateX: offset * p },
        { translateY: -rise * p },
        { scale: 0.45 + 0.55 * p },
      ],
    };
  });
  return (
    <Animated.View style={[styles.choice, motion]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={action.label}
        onPress={onPress}
        style={({ pressed }) => ({
          alignItems: "center",
          gap: 9,
          opacity: pressed ? 0.7 : 1,
          transform: [{ scale: pressed ? 0.94 : 1 }],
        })}
      >
        <View
          style={[
            styles.disc,
            {
              backgroundColor: t.surface,
              borderWidth: 1,
              borderColor: t.border,
            },
          ]}
        >
          <action.icon size={26} strokeWidth={1.65} color={t.text} />
        </View>
        <Text
          style={{
            fontFamily: font.medium,
            fontSize: 14,
            color: "white",
            textAlign: "center",
          }}
        >
          {action.title}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function QuickActions({
  t,
  anchor,
  finish,
}: {
  t: Theme;
  anchor: number;
  finish: (mode?: Action["mode"]) => void;
}) {
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const progress = useSharedValue(reduced ? 1 : 0);
  const journal = useSharedValue(reduced ? 1 : 0);
  const transaction = useSharedValue(reduced ? 1 : 0);
  const manual = useSharedValue(reduced ? 1 : 0);
  const choices = { journal, transaction, manual };
  const closing = useRef(false);
  useEffect(() => {
    if (reduced || closing.current) return;
    const spring = () =>
      withSpring(1, {
        duration: 300,
        dampingRatio: 0.8,
        reduceMotion: ReduceMotion.System,
      });
    progress.set(spring());
    journal.set(spring());
    transaction.set(withDelay(120, spring()));
    manual.set(withDelay(240, spring()));
  }, [progress, journal, transaction, manual, reduced]);
  const shade = useAnimatedStyle(() => ({ opacity: progress.value }));
  const rotation = useAnimatedStyle(() => ({
    transform: [{ rotate: progress.value * 45 + "deg" }],
  }));
  function close(mode?: Action["mode"]) {
    if (closing.current) return;
    closing.current = true;
    if (reduced) {
      finish(mode);
      return;
    }
    // Replacing delayed springs also cancels choices that have yet to appear.
    for (const choice of Object.values(choices)) {
      choice.set(withTiming(0, { duration: 150, easing: ease }));
    }
    progress.set(
      withTiming(
        0,
        { duration: 160, easing: ease, reduceMotion: ReduceMotion.System },
        (done) => {
          if (done) scheduleOnRN(finish, mode);
        },
      ),
    );
  }
  return (
    <Modal
      transparent
      animationType="none"
      visible
      onRequestClose={() => close()}
    >
      <View
        style={{ flex: 1, justifyContent: "flex-end", alignItems: "center" }}
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: "rgba(9,9,10,0.84)" },
            shade,
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityRole="button"
            accessibilityLabel="Dismiss quick add"
            onPress={() => close()}
          />
        </Animated.View>
        <View
          pointerEvents="box-none"
          style={{
            position: "absolute",
            bottom: Math.min(anchor, Math.max(34, height - 210)),
            width: "100%",
            alignItems: "center",
          }}
        >
          {actions.map((action, index) => (
            <Choice
              key={action.mode}
              action={action}
              index={index}
              progress={choices[action.mode]}
              spread={Math.min(122, (width - 118) / 2)}
              t={t}
              onPress={() => close(action.mode)}
            />
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close quick add"
            onPress={() => close()}
            style={[
              styles.disc,
              {
                position: "absolute",
                top: -28,
                width: 56,
                height: 56,
                borderColor: t.surface,
                borderWidth: 3,
                backgroundColor: t.action,
              },
            ]}
          >
            <Animated.View style={rotation}>
              <Plus size={29} strokeWidth={2} color={t.inverse} />
            </Animated.View>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  choice: { position: "absolute", width: 102, top: -32 },
  disc: {
    alignItems: "center",
    justifyContent: "center",
    width: 64,
    height: 64,
    borderRadius: 32,
    boxShadow: "0px 6px 16px rgba(0,0,0,0.20)",
  },
});

export function DockIcon({
  active,
  t,
  children,
}: {
  active: boolean;
  t: Theme;
  children: React.ReactNode;
}) {
  const dark = t.action === "#FFFFFF";
  const selected = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    selected.set(
      withSpring(active ? 1 : 0, {
        duration: 400,
        dampingRatio: 0.8,
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [active, selected]);
  const style = useAnimatedStyle(() => ({
    opacity: Math.max(0, Math.min(1, selected.get())),
    transform: [
      { scaleX: 1.36 - 0.36 * selected.get() },
      { scaleY: 0.6 + 0.4 * selected.get() },
    ],
  }));
  return (
    <View
      style={{
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: 22,
            backgroundColor: dark
              ? "rgba(214,234,255,0.22)"
              : "rgba(255,255,255,0.74)",
            borderWidth: 1,
            borderColor: dark ? "rgba(255,255,255,0.36)" : "#FFFFFF",
            borderTopWidth: 2,
            borderTopColor: "rgba(255,255,255,0.95)",
            boxShadow: "0px 3px 9px rgba(29,53,91,0.24)",
          },
          style,
        ]}
      />
      <View style={{ zIndex: 1 }}>{children}</View>
    </View>
  );
}
