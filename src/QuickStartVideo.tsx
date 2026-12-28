import React, { useEffect, useRef, useState } from "react";
import {
  BatteryFull,
  Captions,
  Clock3,
  FileText,
  MapPin,
  NotebookPen,
  Pause,
  Play,
  Signal,
  Volume2,
  VolumeX,
  Wallet,
  Wifi,
} from "lucide-react-native";
import { quickStartCss } from "./quickStartStyles";

const chapters = [
  { start: 0, label: "Clock in and take a break", icon: Clock3 },
  { start: 9.45, label: "Write a journal entry", icon: NotebookPen },
  { start: 19.7, label: "Save an expense with a location", icon: Wallet },
  { start: 33.8, label: "Replay your day in Manila", icon: MapPin },
  { start: 55.8, label: "Export your time record", icon: FileText },
];

function timestamp(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

export default function QuickStartVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const wantsPlayback = useRef(true);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [captions, setCaptions] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(69.44);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const player = video.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    wantsPlayback.current = !motion.matches;
    let visible = false;
    const sync = () => {
      if (visible && !document.hidden && wantsPlayback.current) {
        // A blocked autoplay leaves the manual play button available.
        void player.play().catch(() => {});
      } else {
        player.pause();
      }
    };
    const onMotionChange = () => {
      if (motion.matches) {
        wantsPlayback.current = false;
        player.pause();
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.35;
        sync();
      },
      { threshold: 0.35 },
    );
    observer.observe(player);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", onMotionChange);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", onMotionChange);
      player.pause();
    };
  }, []);

  function togglePlay() {
    const player = video.current!;
    wantsPlayback.current = player.paused;
    if (player.paused) {
      if (player.error) {
        setFailed(false);
        player.load();
      }
      void player.play().catch(() => {});
    } else {
      player.pause();
    }
  }

  function jumpTo(start: number) {
    const player = video.current!;
    player.currentTime = start;
    setElapsed(start);
    if (player.paused) togglePlay();
    const bounds = player.getBoundingClientRect();
    if (bounds.top < 80 || bounds.bottom > window.innerHeight)
      player.scrollIntoView({ block: "center" });
  }

  const playLabel = failed
    ? "Retry video"
    : playing
      ? "Pause video"
      : "Play video";
  return (
    <div className="quick-film">
      <style>{quickStartCss}</style>
      <div className="quick-intro">
        <span>QUICK START</span>
        <h2>A day with INO.</h2>
        <p>
          Follow an intern’s day in Manila, from clock-in to the final report.
          Pick a chapter to jump ahead.
        </p>
      </div>
      <div className="quick-phone">
        <div className="quick-display">
          <div className="quick-status" aria-hidden="true">
            <b>9:41</b>
            <i />
            <Signal size="1em" strokeWidth={3} />
            <Wifi size="1em" strokeWidth={2.5} />
            <BatteryFull size="1.3em" />
          </div>
          <video
            ref={video}
            aria-label="INO mobile walkthrough"
            muted={muted}
            loop
            playsInline
            preload="none"
            poster="/quick-start/preview.jpg"
            src="/quick-start/ino.mp4"
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setFailed(true)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
            onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
            onClick={togglePlay}
          >
            <track
              kind="captions"
              label="English"
              srcLang="en"
              src="/quick-start/ino-en.vtt"
            />
          </video>
          {!playing && (
            <button
              className="quick-overlay"
              type="button"
              onClick={togglePlay}
              aria-label={failed ? "Retry walkthrough" : "Start walkthrough"}
            >
              <Play size={24} fill="currentColor" />
              {failed && "Retry"}
            </button>
          )}
        </div>
      </div>
      <div className="quick-controls" role="group" aria-label="Video controls">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playLabel}
          title={playLabel}
        >
          {playing ? (
            <Pause size={17} fill="currentColor" />
          ) : (
            <Play size={17} fill="currentColor" />
          )}
        </button>
        <span>{timestamp(elapsed)}</span>
        <input
          type="range"
          aria-label="Video timeline"
          style={
            {
              "--elapsed": `${(100 * elapsed) / duration}%`,
            } as React.CSSProperties
          }
          aria-valuetext={`${timestamp(elapsed)} of ${timestamp(duration)}`}
          min={0}
          max={duration}
          step={0.1}
          value={elapsed}
          onChange={(e) => {
            video.current!.currentTime = e.currentTarget.valueAsNumber;
            setElapsed(e.currentTarget.valueAsNumber);
          }}
        />
        <span>{timestamp(duration)}</span>
        <button
          type="button"
          aria-pressed={captions}
          aria-label="English captions"
          title="English captions"
          onClick={() => {
            video.current!.textTracks[0].mode = captions
              ? "disabled"
              : "showing";
            setCaptions(!captions);
          }}
        >
          <Captions size={21} />
        </button>
        <button
          type="button"
          onClick={() => {
            video.current!.muted = !muted;
            if (muted && video.current!.paused) togglePlay();
          }}
        >
          {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          {muted ? "Unmute" : "Mute"}
        </button>
      </div>
      <div className="quick-chapters" role="group" aria-label="Video chapters">
        {chapters.map(({ start, label, icon: Icon }, index) => (
          <button
            key={label}
            type="button"
            onClick={() => jumpTo(start)}
            aria-current={
              elapsed >= start &&
              elapsed < (chapters[index + 1]?.start ?? Infinity)
                ? "time"
                : undefined
            }
          >
            <span>
              <Icon size={20} strokeWidth={1.65} />
            </span>
            {label}
            <small>{timestamp(start)}</small>
          </button>
        ))}
        <details>
          <summary>Video credits</summary>
          Fictional internship and purchases. AI narration. Music by{" "}
          <a href="https://ende.app/en">Sascha Ende</a>, “Happy Beats / Business
          Moves Vol. 1” (excerpt mixed with narration and effects,{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).
          Map data ©{" "}
          <a href="https://www.openstreetmap.org/copyright">
            OpenStreetMap contributors
          </a>
          . Tiles by OpenFreeMap and OpenMapTiles.
        </details>
      </div>
    </div>
  );
}
