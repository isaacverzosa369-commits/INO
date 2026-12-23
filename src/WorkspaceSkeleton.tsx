import React, { useEffect } from "react";
import { View, useWindowDimensions } from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { Theme, themes } from "./ui";
export default function WorkspaceSkeleton({ t = themes.light }: { t?: Theme }) {
  const { width } = useWindowDimensions();
  const desktop = width >= 1050,
    compact = width < 700;
  const reduced = useReducedMotion();
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.value = reduced
      ? 1
      : withRepeat(withTiming(0.45, { duration: 900 }), -1, true);
    return () => cancelAnimation(opacity);
  }, [reduced, opacity]);
  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const block = (w: number | `${number}%`, h: number, r = 12) => (
    <View
      style={{ width: w, height: h, borderRadius: r, backgroundColor: t.tint }}
    />
  );
  const panel = {
    backgroundColor: t.surface,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: t.border,
    padding: 24,
    gap: 20,
  };
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Loading your INO workspace"
      accessibilityState={{ busy: true }}
      aria-busy={true}
      style={{
        flex: 1,
        backgroundColor: t.bg,
        paddingTop: desktop ? 14 : 20,
        paddingHorizontal: desktop ? 14 : 20,
      }}
    >
      <Animated.View
        aria-hidden={true}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[{ flex: 1, flexDirection: "row", gap: 32 }, pulse]}
      >
        {desktop && (
          <View
            style={{
              width: 222,
              borderRadius: 27,
              borderWidth: 1,
              borderColor: t.border,
              backgroundColor: t.surface,
              padding: 24,
              gap: 29,
              marginBottom: 14,
            }}
          >
            {block(125, 34)}
            <View style={{ height: 22 }} />
            {Array.from({ length: 6 }, (_, i) => (
              <View
                key={i}
                style={{ flexDirection: "row", gap: 14, alignItems: "center" }}
              >
                {block(23, 23, 7)}
                {block(105, 12, 5)}
              </View>
            ))}
          </View>
        )}
        <View
          style={{
            flex: 1,
            gap: compact ? 23 : 28,
            paddingTop: desktop ? 15 : 0,
            paddingRight: desktop ? 18 : 0,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            {block(compact ? 95 : 155, compact ? 32 : 12)}
            <View style={{ flexDirection: "row", gap: 12 }}>
              {block(36, 36, 13)}
              {block(36, 36, 13)}
            </View>
          </View>
          <View style={{ gap: 12, marginTop: desktop ? 26 : 8 }}>
            {block(compact ? "80%" : "45%", 35)}
            {block(compact ? "93%" : "58%", 13)}
          </View>
          <View style={{ flexDirection: "row", gap: 12 }}>
            {Array.from({ length: 4 }, (_, i) => (
              <View
                key={i}
                style={{
                  flex: 1,
                  backgroundColor: t.surface,
                  borderColor: t.border,
                  borderWidth: 1,
                  borderRadius: 20,
                  padding: compact ? 14 : 20,
                  gap: 15,
                }}
              >
                {block(28, 28, 10)}
                {!compact && block("70%", 11)}
              </View>
            ))}
          </View>
          <View style={{ flexDirection: compact ? "column" : "row", gap: 22 }}>
            <View
              style={[
                panel,
                {
                  flex: compact ? undefined : 1.3,
                  minHeight: compact ? 205 : 310,
                },
              ]}
            >
              {block("52%", 14)}
              {block("70%", 26)}
              <View style={{ height: compact ? 12 : 42 }} />
              {block("36%", 38)}
              {block("100%", 7, 4)}
              {block("64%", 11)}
            </View>
            <View
              style={[
                panel,
                {
                  flex: compact ? undefined : 1,
                  minHeight: compact ? 180 : 310,
                  justifyContent: "center",
                  alignItems: "center",
                },
              ]}
            >
              {block("48%", 12)}
              {block("80%", 46)}
              {block(112, 43, 16)}
            </View>
          </View>
          {!compact && (
            <View style={[panel, { flexDirection: "row" }]}>
              {Array.from({ length: 3 }, (_, i) => (
                <View key={i} style={{ flex: 1, gap: 17 }}>
                  {block("55%", 11)}
                  {block("35%", 30)}
                </View>
              ))}
            </View>
          )}
          {!desktop && (
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-around",
                marginTop: "auto",
                paddingVertical: 16,
              }}
            >
              {Array.from({ length: 5 }, (_, i) => (
                <View key={i}>{block(26, 26, 9)}</View>
              ))}
            </View>
          )}
        </View>
      </Animated.View>
    </View>
  );
}
