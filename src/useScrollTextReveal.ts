import { useEffect, useRef } from "react";
export const scrollTextRevealCss = `
.download-site{--ease-out:cubic-bezier(.23,1,.32,1)}
.download-site h2>.reveal-line{display:block;overflow:hidden;padding-bottom:.13em;margin-bottom:-.13em;color:inherit!important;font:inherit!important}
.download-site .reveal-line-inner{display:block;opacity:1;transform:translateY(0);transition:transform 850ms var(--ease-out),opacity 700ms var(--ease-out)}
.download-site .reveal-line-inner>span{color:#77776f}
.download-site .chapter-section .reveal-line-inner>span{color:#bdbdb3}
.download-site .closing-content .reveal-line-inner>span{font-style:normal;font-weight:400}
.download-site [data-scroll-text="heading"][data-revealed="false"] .reveal-line-inner{opacity:0;transform:translateY(110%)}
.download-site [data-scroll-text="paragraph"]{transition:opacity 650ms var(--ease-out),transform 650ms var(--ease-out);transition-delay:160ms}
.download-site [data-scroll-text="paragraph"][data-revealed="false"]{opacity:0;transform:translateY(28px)}
@media(prefers-reduced-motion:reduce){.download-site [data-scroll-text],.download-site .reveal-line-inner{opacity:1!important;transform:none!important;transition:none!important}}
@media print{.download-site [data-scroll-text],.download-site .reveal-line-inner{opacity:1!important;transform:none!important;transition:none!important}}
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
      { threshold: 0.2, rootMargin: "0px 0px -24% 0px" },
    );
    for (const element of elements) {
      element.dataset.scrollText =
        element.tagName === "P" ? "paragraph" : "heading";
      const rect = element.getBoundingClientRect();
      element.dataset.revealed =
        rect.top < window.innerHeight * 0.76 ? "true" : "false";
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
