import { useEffect, useRef } from "react";
export const scrollTextRevealCss = `
.download-site{--ease-out:cubic-bezier(.23,1,.32,1)}
.download-site [data-scroll-text]{transition:opacity 480ms var(--ease-out),transform 480ms var(--ease-out)}
.download-site [data-scroll-text="paragraph"]{transition-delay:70ms}
.download-site [data-scroll-text][data-revealed="false"]{opacity:0;transform:translateY(16px)}
@media(prefers-reduced-motion:reduce){.download-site [data-scroll-text]{opacity:1!important;transform:none!important;transition:none!important}}
@media print{.download-site [data-scroll-text]{opacity:1!important;transform:none!important;transition:none!important}}
`;
export default function useScrollTextReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (
      !root ||
      typeof IntersectionObserver === "undefined" ||
      typeof window.matchMedia !== "function"
    )
      return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const elements = Array.from(
      root.querySelectorAll<HTMLElement>(
        "main section:not(.hero) h2, main section:not(.hero) h2 + p, .section-heading > p",
      ),
    );
    const reveal = (element: HTMLElement) => {
      element.dataset.revealed = "true";
      observer.unobserve(element);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) reveal(entry.target as HTMLElement);
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );
    for (const element of elements) {
      element.dataset.scrollText =
        element.tagName === "P" ? "paragraph" : "heading";
      const rect = element.getBoundingClientRect();
      element.dataset.revealed =
        rect.top < window.innerHeight * 0.94 ? "true" : "false";
      if (element.dataset.revealed === "false") observer.observe(element);
    }
    const disable = () => {
      if (motion.matches) {
        elements.forEach(reveal);
        observer.disconnect();
      }
    };
    const focus = (event: FocusEvent) => {
      const target = (event.target as HTMLElement)?.closest<HTMLElement>(
        "[data-scroll-text]",
      );
      if (target) reveal(target);
    };
    motion.addEventListener("change", disable);
    root.addEventListener("focusin", focus);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", disable);
      root.removeEventListener("focusin", focus);
      for (const element of elements) {
        delete element.dataset.scrollText;
        delete element.dataset.revealed;
      }
    };
  }, []);
  return ref;
}
