import React from "react";
import { Pressable, type PressableProps } from "react-native";
import { useButtonSound } from "./sound-context";

export default function SoundPressable(props: PressableProps) {
  const play = useButtonSound();
  return (
    <Pressable
      {...props}
      onPress={(event) => {
        if (props.disabled || !props.onPress) return;
        play();
        props.onPress(event);
      }}
    />
  );
}
