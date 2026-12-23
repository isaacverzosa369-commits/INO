import React from "react";
import { Image } from "react-native";
import { mascotSources } from "./mascots";

export default function InoMascot({ size = 240 }: { size?: number }) {
  return (
    <Image
      source={mascotSources.welcome}
      accessibilityLabel="INO cat mascot waving hello"
      style={{ width: size, height: size, resizeMode: "contain" }}
    />
  );
}
