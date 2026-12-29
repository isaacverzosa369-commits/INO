import React, { useState } from "react";
import { Platform, Pressable, type PressableProps } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { useButtonSound } from "./sound-context";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function NativeButton(props: PressableProps) {
  const [pressed, setPressed] = useState(false);
  const reduced = useReducedMotion();
  const style =
    typeof props.style === "function" ? props.style({ pressed }) : props.style;
  return (
    <AnimatedPressable
      {...props}
      onPressIn={(event) => {
        setPressed(true);
        props.onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        props.onPressOut?.(event);
      }}
      style={[
        !reduced && {
          transform: [{ scale: pressed ? 0.97 : 1 }],
          transitionProperty: "transform",
          transitionDuration: pressed ? 100 : 150,
        },
        style,
      ]}
    />
  );
}

export default function SoundPressable(props: PressableProps) {
  const play = useButtonSound();
  const Button = Platform.OS === "web" ? Pressable : NativeButton;
  return (
    <Button
      {...props}
      onPressIn={(event) => {
        if (
          Platform.OS === "web" &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          // Independent scale keeps existing transforms and completes even on a quick tap.
          const target = event.currentTarget as unknown as HTMLElement;
          target?.animate?.(
            [{ scale: "1" }, { scale: "0.97", offset: 0.35 }, { scale: "1" }],
            { duration: 280, easing: "ease-in-out" },
          );
        }
        props.onPressIn?.(event);
      }}
      onPress={(event) => {
        if (props.disabled || !props.onPress) return;
        play();
        props.onPress(event);
      }}
    />
  );
}
