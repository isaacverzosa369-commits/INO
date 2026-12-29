import React, { useEffect, useRef, useState } from "react";
import { BatteryFull, Signal, Wifi } from "lucide-react-native";
import { quickStartCss } from "./quickStartStyles";

export default function QuickStartVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const wantsPlayback = useRef(true);
  const [playing, setPlaying] = useState(false);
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

  return (
    <div className="quick-film">
      <style>{quickStartCss}</style>
      <div className="quick-intro">
        <span>MEET INO</span>
        <h2>Your internship, in one place.</h2>
        <p>
          INO brings your attendance, journal, expenses, and reports together,
          so you can spend more time learning and less time keeping track.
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
            muted
            loop
            playsInline
            preload="metadata"
            poster="/quick-start/home-preview.jpg"
            src="/quick-start/ino-app.mp4"
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setFailed(true)}
          />
          <button
            className="quick-toggle"
            type="button"
            onClick={togglePlay}
            aria-label={
              failed
                ? "Retry walkthrough"
                : playing
                  ? "Pause walkthrough"
                  : "Start walkthrough"
            }
          />
        </div>
      </div>
      <div className="quick-about">
        <div>
          <h3>Make every hour count.</h3>
          <p>
            Clock in, take a break, and see your progress toward your required
            internship hours.
          </p>
        </div>
        <div>
          <h3>Keep the lessons with you.</h3>
          <p>
            Give your everyday experiences a place in your journal, from your
            first task to your latest discovery.
          </p>
        </div>
        <div>
          <h3>Bring the details together.</h3>
          <p>
            Record your spending, revisit expenses on the map, and export your
            time record when it is time to report.
          </p>
        </div>
      </div>
    </div>
  );
}
