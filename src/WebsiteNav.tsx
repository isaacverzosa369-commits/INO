import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react-native";
import { appLogo } from "./identity";

const links = [
  { href: "#features", label: "Features" },
  { href: "#guide", label: "Quick start" },
  { href: "#sync", label: "Your workspace" },
  { href: "#faq", label: "FAQs" },
];

export default function WebsiteNav() {
  const [compact, setCompact] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setCompact(window.scrollY > 96);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const outside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        setMenuOpen(false);
    };
    const resize = () => {
      if (window.innerWidth > 760) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", resize);
    };
  }, [menuOpen]);

  const close = () => setMenuOpen(false);
  return (
    <div className="nav-shell">
      <header
        ref={header}
        className={`site-header wrap${compact ? " is-compact" : ""}${menuOpen ? " menu-open" : ""}`}
        onKeyDown={(event) => {
          if (event.key === "Escape" && menuOpen) {
            close();
            toggle.current?.focus();
          }
        }}
      >
        <a className="brand" href="#main" aria-label="INO home" onClick={close}>
          <img src={appLogo} alt="" />
          <span>INO</span>
        </a>
        <nav
          id="website-navigation"
          className={`site-navigation${menuOpen ? " is-open" : ""}`}
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <a href={link.href} onClick={close} key={link.href}>
              <span>{link.label}</span>
              <ArrowRight className="mobile-link-arrow" size={17} />
            </a>
          ))}
        </nav>
        <a className="nav-download" href="#download" onClick={close}>
          <span>Download INO</span>
          <span className="nav-action-arrow" aria-hidden="true">
            <ArrowUpRight size={17} />
          </span>
        </a>
        <button
          ref={toggle}
          id="website-menu-toggle"
          className="mobile-menu"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="website-navigation"
          onClick={() => setMenuOpen((previous) => !previous)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>
    </div>
  );
}
