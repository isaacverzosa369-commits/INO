import React, { useCallback, useEffect, useRef } from "react";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
import { ButtonSoundContext } from "./sound-context";

export default function SoundProvider({
  enabled,
  children,
}: {
  enabled: boolean;
  children: React.ReactNode;
}) {
  const player = useAudioPlayer(require("../assets/button-tap.wav"));
  const last = useRef(0);
  useEffect(() => {
    player.volume = 0.35;
    void setAudioModeAsync({
      playsInSilentMode: false,
      shouldPlayInBackground: false,
      interruptionMode: "mixWithOthers",
    }).catch(() => {});
  }, [player]);
  const play = useCallback(() => {
    if (!enabled || Date.now() - last.current < 35) return;
    last.current = Date.now();
    // Audio is decorative: an unavailable player must never block an action.
    try {
      void player
        .seekTo(0)
        .then(() => player.play())
        .catch(() => {});
    } catch {}
  }, [enabled, player]);
  return (
    <ButtonSoundContext.Provider value={play}>
      {children}
    </ButtonSoundContext.Provider>
  );
}
