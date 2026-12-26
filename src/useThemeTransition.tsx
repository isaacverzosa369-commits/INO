import React, { useRef, useEffect } from "react";
import { Animated, Easing, Platform, StyleSheet } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

export function useThemeTransition() {
  const reduced = useReducedMotion();
  const opacity = useRef(new Animated.Value(0)).current;
  const active = useRef(false);
  useEffect(() => () => opacity.stopAnimation(), [opacity]);

  async function transition(apply: () => Promise<boolean>) {
    if (active.current) return;
    active.current = true;
    try {
      const web = Platform.OS === "web";
      if (
        web
          ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
          : reduced
      ) {
        await apply();
        return;
      }
      if (web && typeof document.startViewTransition === "function") {
        const root = document.documentElement;
        root.classList.add("ino-theme-switch");
        try {
          const change = document.startViewTransition(async () => {
            await apply();
          });
          await change.finished;
        } finally {
          root.classList.remove("ino-theme-switch");
        }
        return;
      }
      // Native and older browsers fade through a neutral shade at the palette swap.
      const fade = (toValue: number, duration: number) =>
        new Promise<void>((resolve) => {
          Animated.timing(opacity, {
            toValue,
            duration,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: !web,
          }).start(() => resolve());
        });
      await fade(1, 130);
      try {
        await apply();
      } finally {
        await fade(0, 180);
      }
    } finally {
      active.current = false;
    }
  }
  const overlay = (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { opacity, backgroundColor: "#808080", zIndex: 1000 },
      ]}
    />
  );
  return { transition, overlay };
}
