import { fontFacesCss } from "./typography";
import React from "react";

export default function WebPolish() {
  React.useEffect(() => {
    // Text fields match :focus-visible even after a tap. Keep the ring for Tab navigation.
    const root = document.documentElement;
    const pointer = () => root.setAttribute("data-ino-pointer", "");
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Tab") root.removeAttribute("data-ino-pointer");
    };
    document.addEventListener("pointerdown", pointer, true);
    document.addEventListener("keydown", keyboard, true);
    return () => {
      document.removeEventListener("pointerdown", pointer, true);
      document.removeEventListener("keydown", keyboard, true);
      root.removeAttribute("data-ino-pointer");
    };
  }, []);
  return React.createElement(
    "style",
    null,
    fontFacesCss +
      `
    :root.ino-theme-switch::view-transition-old(root),
    :root.ino-theme-switch::view-transition-new(root) {
      animation-duration: 320ms;
      animation-timing-function: cubic-bezier(.4,0,.2,1);
    }
    .ino-theme-switch [role="button"], .ino-theme-switch input, .ino-theme-switch textarea { transition: none !important; }
    body { font-family:"DM Sans",sans-serif; }
    button,input,textarea,select { font-family:inherit; }
    html { -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
    [role="button"] { touch-action: manipulation; transition: background-color 160ms ease, opacity 120ms ease, transform 160ms cubic-bezier(.2,.8,.2,1); }
    [role="button"]:active { transition-duration: 60ms; }
    [role="button"]:focus-visible, input:focus-visible, textarea:focus-visible {
      outline: 3px solid #9BA8AB; outline-offset: 3px;
    }
    html[data-ino-pointer] :is(input, textarea, select, button, a, [role="button"], [contenteditable]):focus {
      outline: none !important;
    }
    input, textarea { transition: border-color 160ms ease, background-color 160ms ease; }
    ::selection { background: #4A5C6A80; }
    @media (prefers-reduced-motion: reduce) {
      [role="button"], input, textarea { transition: none !important; }
      [role="button"] { transform: none !important; }
    }
  `,
  );
}
