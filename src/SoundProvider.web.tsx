import React, { useCallback, useEffect, useRef } from "react";
import { ButtonSoundContext } from "./sound-context";

export default function SoundProvider({
  enabled,
  children,
}: {
  enabled: boolean;
  children: React.ReactNode;
}) {
  const context = useRef<AudioContext | null>(null);
  const last = useRef(0);
  useEffect(
    () => () => {
      void context.current?.close().catch(() => {});
      context.current = null;
    },
    [],
  );
  const play = useCallback(() => {
    if (!enabled || Date.now() - last.current < 35) return;
    last.current = Date.now();
    try {
      // Created only in a user gesture; no autoplay or remote audio request.
      const audio = context.current ?? (context.current = new AudioContext());
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      if (audio.state === "closed") return;
      const start = audio.currentTime;
      const gain = audio.createGain();
      const tone = audio.createOscillator();
      tone.type = "sine";
      tone.frequency.setValueAtTime(1250, start);
      tone.frequency.exponentialRampToValueAtTime(500, start + 0.035);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.065, start + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.045);
      tone.connect(gain);
      gain.connect(audio.destination);
      tone.onended = () => {
        tone.disconnect();
        gain.disconnect();
      };
      tone.start(start);
      tone.stop(start + 0.05);
    } catch {
      /* Unsupported or blocked audio never blocks the button. */
    }
  }, [enabled]);
  return (
    <ButtonSoundContext.Provider value={play}>
      {children}
    </ButtonSoundContext.Provider>
  );
}
