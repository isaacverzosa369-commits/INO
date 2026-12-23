import React, { useEffect } from "react";
import { Image, Text, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Pressable from "./SoundPressable";
import { font, Theme } from "./ui";
import { mascotSources } from "./mascots";
let introduced = false;
export function NotebookEntrance({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const value = useSharedValue(introduced || reduced ? 1 : 0);
  useEffect(() => {
    if (!introduced && !reduced)
      value.value = withTiming(1, {
        duration: 440,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      });
    introduced = true;
    return () => cancelAnimation(value);
  }, [reduced, value]);
  const style = useAnimatedStyle(() => ({
    opacity: 0.92 + 0.08 * value.value,
    transform: [{ translateY: (1 - value.value) * 12 }],
  }));
  return <Animated.View style={[{ gap: 24 }, style]}>{children}</Animated.View>;
}
export function CompanionCard({ t }: { t: Theme }) {
  const reduced = useReducedMotion();
  const lift = useSharedValue(0),
    tilt = useSharedValue(0);
  const greet = () => {
    if (reduced) return;
    cancelAnimation(lift);
    cancelAnimation(tilt);
    lift.value = withSequence(
      withTiming(-7, { duration: 180 }),
      withSpring(0, { duration: 550, dampingRatio: 0.8 }),
    );
    tilt.value = withSequence(
      withTiming(-3, { duration: 160 }),
      withTiming(2, { duration: 180 }),
      withSpring(0, { duration: 400, dampingRatio: 1 }),
    );
  };
  useEffect(() => {
    if (!reduced)
      lift.value = withDelay(
        180,
        withSequence(
          withTiming(-5, { duration: 220 }),
          withSpring(0, { duration: 550, dampingRatio: 1 }),
        ),
      );
    return () => {
      cancelAnimation(lift);
      cancelAnimation(tilt);
    };
  }, [reduced, lift, tilt]);
  const pose = useAnimatedStyle(() => ({
    transform: [{ translateY: lift.value }, { rotate: `${tilt.value}deg` }],
  }));
  return (
    <View style={{ marginTop: 22, position: "relative", overflow: "visible" }}>
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 7,
          left: 5,
          right: 5,
          bottom: -6,
          borderRadius: 24,
          borderWidth: 1,
          borderColor: t.border,
          backgroundColor: t.raised,
        }}
      />
      <View
        style={{
          minHeight: 142,
          padding: 20,
          paddingRight: 119,
          borderRadius: 24,
          borderWidth: 1,
          borderColor: t.border,
          backgroundColor: t.surface,
          shadowColor: "#000",
          shadowOpacity: 0.055,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            marginBottom: 12,
          }}
        >
          <View
            style={{
              width: 5,
              height: 5,
              borderRadius: 3,
              backgroundColor: t.text,
            }}
          />
          <Text
            style={{
              fontFamily: font.medium,
              fontSize: 9,
              letterSpacing: 1.3,
              color: t.muted,
            }}
          >
            A NOTE FROM INO
          </Text>
        </View>
        <Text
          style={{
            fontFamily: font.bold,
            fontSize: 18,
            lineHeight: 24,
            letterSpacing: -0.35,
            color: t.text,
          }}
        >
          Your next chapter starts here.
        </Text>
        <Text
          style={{
            fontFamily: font.regular,
            fontSize: 12,
            lineHeight: 20,
            color: t.muted,
            marginTop: 8,
          }}
        >
          Keep the hours. Save the lessons.
        </Text>
      </View>
      <Animated.View
        style={[
          {
            position: "absolute",
            right: 0,
            bottom: 0,
            width: 123,
            height: 180,
            zIndex: 2,
          },
          pose,
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Say hello to INO"
          onPress={greet}
          style={{ flex: 1 }}
        >
          <Image
            source={mascotSources.clipboard}
            accessibilityLabel="INO cat with your internship notebook"
            style={{ width: "100%", height: "100%", resizeMode: "contain" }}
          />
        </Pressable>
      </Animated.View>
    </View>
  );
}
export function ActionMotion({
  children,
  onPress,
  label,
}: {
  children: React.ReactNode;
  onPress: () => void;
  label: string;
}) {
  const scale = useSharedValue(1);
  const reduced = useReducedMotion();
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  return (
    <Animated.View style={[{ flex: 1 }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        onPressIn={() => {
          if (!reduced)
            scale.value = withSpring(0.96, { duration: 120, dampingRatio: 1 });
        }}
        onPressOut={() => {
          scale.value = reduced
            ? 1
            : withSpring(1, { duration: 250, dampingRatio: 1 });
        }}
        style={{ alignItems: "center", gap: 10, minHeight: 84 }}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
