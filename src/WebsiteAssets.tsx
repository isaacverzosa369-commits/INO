import React from "react";
import {
  ArrowUpRight,
  BatteryFull,
  Clock3,
  House,
  CalendarDays,
  Plus,
  UserRound,
  Wifi,
  Signal,
  Sun,
} from "lucide-react-native";

import { mascots } from "./mascots";
import { appLogo } from "./identity";
export const mascot = mascots.clipboard;
export const ios = process.env.EXPO_PUBLIC_IOS_STORE_URL;
export const android = process.env.EXPO_PUBLIC_ANDROID_STORE_URL;
export const storeUrl = (url?: string) => {
  try {
    const parsed = new URL(url || "");
    return parsed.protocol === "https:" ? parsed.href : undefined;
  } catch {
    return undefined;
  }
};
export function StoreBadge({ platform }: { platform: "ios" | "android" }) {
  const url = storeUrl(platform === "ios" ? ios : android);
  const name = platform === "ios" ? "App Store" : "Google Play";
  return (
    <a
      className={`store-badge ${!url ? "unavailable" : ""}`}
      href={url || "#availability"}
      aria-label={
        url ? `Download INO on ${name}` : `${name} release coming soon`
      }
    >
      {platform === "ios" ? (
        <svg viewBox="0 0 24 28" aria-hidden="true">
          <path
            fill="currentColor"
            d="M19.2 14.8c0-3 2.5-4.5 2.6-4.6-1.4-2.1-3.6-2.4-4.4-2.4-1.9-.2-3.7 1.1-4.7 1.1-1 0-2.5-1.1-4.1-1.1C6.5 7.8 4.5 9 3.4 11c-2.2 3.9-.6 9.7 1.5 12.8 1 1.5 2.2 3.1 3.8 3 1.5 0 2.1-1 4-1s2.5 1 4.1 1c1.7 0 2.7-1.5 3.7-3 1.2-1.7 1.7-3.4 1.7-3.5-.1 0-3-1.2-3-5.5ZM16.1 5.7c.9-1.1 1.5-2.7 1.3-4.2-1.3.1-2.9.9-3.9 2-.8 1-1.6 2.6-1.4 4.1 1.5.1 3-.8 4-1.9Z"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 28 30" aria-hidden="true">
          <path fill="#42d389" d="M2 1 17 15 2 29Z" />
          <path fill="#5ebcff" d="m2 1 18 10-3 4Z" />
          <path fill="#ffcf43" d="m17 15 3-4 7 4-7 4Z" />
          <path fill="#fa6b6b" d="m2 29 15-14 3 4Z" />
        </svg>
      )}
      <span>
        <small>
          {url
            ? platform === "ios"
              ? "Download on the"
              : "GET IT ON"
            : "COMING SOON ON"}
        </small>
        <strong>{name}</strong>
      </span>
    </a>
  );
}
export function PhonePreview() {
  const [revealed, setRevealed] = React.useState(false);
  return (
    <div className="phone-stage" onMouseLeave={() => setRevealed(false)}>
      <button
        type="button"
        className="phone-reveal"
        aria-label="Reveal INO phone screen"
        aria-pressed={revealed}
        onClick={(event) => {
          if (
            event.detail === 0 ||
            !window.matchMedia("(hover:hover) and (pointer:fine)").matches
          )
            setRevealed((v) => !v);
        }}
        onBlur={() => setRevealed(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setRevealed(false);
        }}
      />
      <div className="phone" aria-label="Preview of the INO mobile app">
        <span className="phone-keys" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <div className="phone-screen">
          <div className="phone-status">
            <b>9:41</b>
            <span className="island" />
            <span>
              <Signal size={11} strokeWidth={3} />
              <Wifi size={11} strokeWidth={2.6} />
              <BatteryFull size={16} strokeWidth={2.3} />
            </span>
          </div>
          <div className="preview-brand">
            <img className="preview-app-logo" src={appLogo} alt="" />
            <b>INO</b>
            <span>
              <Sun size={13} />
            </span>
          </div>
          <p className="preview-date">YOUR INTERNSHIP, IN FOCUS</p>
          <h3>
            A little progress.
            <br />
            Every single day.
          </h3>
          <div className="preview-greeting">
            <img src={mascots.welcome} alt="" />
            <p>
              Make today count.
              <br />
              <strong>You've got this!</strong>
            </p>
          </div>
          <div className="preview-row">
            <b>Your overview</b>
            <span>
              This week <ArrowUpRight size={9} />
            </span>
          </div>
          <div className="preview-stats">
            <div>
              <small>HOURS LOGGED</small>
              <strong>
                32<span> / 40</span>
              </strong>
              <div className="progress">
                <i />
              </div>
              <small>One step closer to your goal.</small>
            </div>
          </div>
          <div className="preview-tiles">
            <div>
              <span>
                <ArrowUpRight size={12} />
              </span>
              <strong>4 days</strong>
              <small>Attendance</small>
            </div>
            <div>
              <span>
                <ArrowUpRight size={12} />
              </span>
              <strong>3 entries</strong>
              <small>Journal</small>
            </div>
          </div>
          <div className="preview-nav" aria-hidden="true">
            <b>
              <House size={15} />
            </b>
            <Clock3 size={15} />
            <span>
              <Plus size={19} />
            </span>
            <CalendarDays size={15} />
            <UserRound size={15} />
          </div>
        </div>
      </div>
      <img
        className="phone-companion"
        src={mascots.welcome}
        alt=""
        draggable={false}
      />
    </div>
  );
}
