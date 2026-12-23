import { fontFacesCss } from "./typography";
import React from "react";

export default function WebPolish() {
  return React.createElement(
    "style",
    null,
    fontFacesCss +
      `
    body { font-family:"DM Sans",sans-serif; }
    button,input,textarea,select { font-family:inherit; }
    html { -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
    [role="button"] { touch-action: manipulation; transition: background-color 160ms ease, opacity 120ms ease, transform 160ms cubic-bezier(.2,.8,.2,1); }
    [role="button"]:active { transition-duration: 60ms; }
    [role="button"]:focus-visible, input:focus-visible, textarea:focus-visible {
      outline: 3px solid #9BA8AB; outline-offset: 3px;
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
