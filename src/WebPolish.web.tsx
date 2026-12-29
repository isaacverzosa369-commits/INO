import { fontFacesCss } from "./typography";
import React from "react";

export default function WebPolish() {
  React.useEffect(() => {
    // Text fields match :focus-visible even after a tap. Keep the ring for Tab navigation.
    const root = document.documentElement;
    const pointer = (event: PointerEvent) => {
      root.setAttribute("data-ino-pointer", "");
      if (!(event.target instanceof Element)) return;
      const dock = event.target.closest('[data-testid="floating-navigation"]');
      const reflection = dock?.querySelector<HTMLElement>(
        "[data-ino-reflection]",
      );
      if (
        !reflection ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const bounds = reflection.parentElement!.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      reflection.getAnimations().forEach((animation) => animation.cancel());
      reflection.animate(
        [
          { transform: `translateX(${x - 56}px) scaleX(.35)`, opacity: 0.9 },
          { transform: `translateX(${x - 56}px) scaleX(3)`, opacity: 0 },
        ],
        { duration: 520, easing: "cubic-bezier(.23,1,.32,1)" },
      );
    };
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
    :is([data-testid="dock-glass"], [data-testid="fixed-navigation"], [data-testid="workspace-sidebar"]) {
      -webkit-backdrop-filter: blur(16px) saturate(185%);
      backdrop-filter: blur(16px) saturate(185%);
      background-image:
        linear-gradient(116deg, rgba(255,255,255,.32), transparent 23%, rgba(168,211,255,.12) 58%, transparent 75%, rgba(255,255,255,.18)),
        linear-gradient(to bottom, rgba(255,255,255,.22), transparent 18%, transparent 82%, rgba(137,181,224,.16));
    }
    [data-testid="dock-glass"] {
      border-radius: 33px;
      box-shadow: inset 0 3px 4px rgba(255,255,255,.46), inset 0 -4px 7px rgba(77,113,160,.19);
    }
    [data-ino-reflection] {
      position: absolute;
      inset: 0 auto 0 0;
      width: 112px;
      opacity: 0;
      background: radial-gradient(ellipse at 50% 12%, white, rgba(199,235,255,.45) 32%, transparent 72%);
    }
    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      [data-testid="dock-glass"] { background-color: var(--dock-solid) !important; }
    }
    @media (prefers-reduced-transparency: reduce) {
      :is([data-testid="dock-glass"], [data-testid="fixed-navigation"], [data-testid="workspace-sidebar"]) {
        background-color: var(--dock-solid) !important;
        -webkit-backdrop-filter: none;
        backdrop-filter: none;
      }
    }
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
