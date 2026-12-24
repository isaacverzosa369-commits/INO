import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play, Check } from "lucide-react-native";
import { FeaturePreview } from "./WebsiteTour";
import HeroWorkspace from "./HeroWorkspace";
import { mascots } from "./mascots";
import { productShowcaseCss } from "./productShowcaseStyles";
const slides = [
  {
    name: "Attendance",
    title: "Make every hour count.",
    copy: "Clock in, pause for breaks, and keep your credited hours together.",
  },
  {
    name: "Journal",
    title: "Keep the little lessons.",
    copy: "Turn the work you do into a journal you can return to.",
  },
  {
    name: "Expenses",
    title: "A little clarity for your costs.",
    copy: "Record the everyday expenses that come with your internship.",
  },
  {
    name: "Calendar",
    title: "Your days, connected.",
    copy: "Find your hours, reflections, and expenses by date.",
  },
];
export default function ProductShowcase() {
  const [paused, setPaused] = useState(false),
    [reduced, setReduced] = useState(false),
    [selected, setSelected] = useState(0),
    [visible, setVisible] = useState(false);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(m.matches);
    update();
    m.addEventListener("change", update);
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries[0].isIntersecting),
      { threshold: 0.05 },
    );
    if (root.current) observer.observe(root.current);
    return () => {
      m.removeEventListener("change", update);
      observer.disconnect();
    };
  }, []);
  useEffect(() => {
    if (paused || reduced || !visible) return;
    const timer = setInterval(() => {
      if (!document.hidden) setSelected((i) => (i + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused, reduced, visible]);
  return (
    <section
      className="product-showcase"
      ref={root}
      aria-labelledby="showcase-title"
    >
      <style>{productShowcaseCss}</style>
      <div className="wrap showcase-heading">
        <div>
          <span className="showcase-kicker">A CLOSER LOOK AT INO</span>
          <h2 id="showcase-title">
            A notebook for every part
            <br />
            <span>of your internship.</span>
          </h2>
        </div>
        <button
          type="button"
          className="showcase-pause"
          onClick={() => setPaused((v) => !v)}
          aria-pressed={paused}
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}{" "}
          {paused ? "Play previews" : "Pause previews"}
        </button>
      </div>
      <div
        className="showcase-gallery"
        data-paused={paused || reduced || !visible}
      >
        <div className="showcase-track">
          {[0, 1].map((copy) => (
            <div
              className="showcase-group"
              key={copy}
              aria-hidden={copy === 1 ? true : undefined}
            >
              {slides.map((slide, i) => (
                <article
                  className={"showcase-poster poster-" + i}
                  key={slide.name}
                >
                  <span className="poster-label">INO / {slide.name}</span>
                  <h3>{slide.title}</h3>
                  <p>{slide.copy}</p>
                  <div className="poster-preview">
                    <FeaturePreview selected={i} />
                  </div>
                  <img
                    src={i % 2 ? mascots.notebook : mascots.clipboard}
                    alt=""
                    loading="lazy"
                  />
                  <span className="poster-example">EXAMPLE SCREEN</span>
                </article>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="wrap showcase-experience">
        <div className="showcase-phone-area">
          <div className="showcase-phone">
            <div className="showcase-phone-top">
              <span>9:41</span>
              <i />
              <span>INO</span>
            </div>
            <div className="showcase-phone-screen" key={selected}>
              <FeaturePreview selected={selected} />
            </div>
            <div className="showcase-phone-companion">
              <img src={mascots.notebook} alt="" />
              <div>
                <b>One day at a time.</b>
                <span>Your next chapter starts here.</span>
              </div>
            </div>
            <div className="showcase-home-indicator" />
          </div>
          <span className="showcase-example-note">Example records shown</span>
        </div>
        <div className="showcase-experience-copy">
          <span className="showcase-kicker">
            THE SAME NOTEBOOK. FOUR WAYS IN.
          </span>
          <h2>
            Your internship,
            <br />
            <span>in your pocket.</span>
          </h2>
          <p>
            From your first clock-in to the moments worth writing down. Get a
            feel for the tools that keep it all together.
          </p>
          <div className="showcase-options" aria-label="Choose a phone preview">
            {slides.map((slide, i) => (
              <button
                type="button"
                key={slide.name}
                aria-pressed={i === selected}
                onClick={() => {
                  setSelected(i);
                  setPaused(true);
                }}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <b>{slide.name}</b>
                  <small>{slide.title}</small>
                </div>
                <ArrowUpRight size={18} />
              </button>
            ))}
          </div>
          <span className="showcase-example-note">
            Mobile store releases are coming soon.
          </span>
        </div>
      </div>
      <div className="wrap">
        <div className="showcase-web">
          <div className="showcase-web-copy">
            <span className="showcase-kicker">ROOM FOR THE BIGGER PICTURE</span>
            <h2>
              A little more space.
              <br />
              <span>The same INO.</span>
            </h2>
            <p>
              Open your internship workspace in your browser. Review your
              records, write a reflection, and bring your reports together.
            </p>
            <div className="showcase-web-points">
              <span>
                <Check size={14} /> Local workspace available
              </span>
              <span>
                <Check size={14} /> Sign in for account sync
              </span>
            </div>
            <a className="showcase-web-link" href="/web">
              Explore the web app <ArrowUpRight size={17} />
            </a>
          </div>
          <div className="showcase-web-art">
            <HeroWorkspace />
            <img
              src={mascots.welcome}
              alt="INO cat welcoming you to the web workspace"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
