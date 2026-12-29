import ExpenseReplayFeaturePreview from "./ExpenseReplayFeaturePreview";
import CalendarFeaturePreview from "./CalendarFeaturePreview";
import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Clock3,
  CalendarDays,
  MapPin,
  FileText,
  NotebookPen,
  Wallet,
} from "lucide-react-native";
import { mascots } from "./mascots";
import { tourStackCss } from "./tourStackStyles";
const tour = [
  {
    id: "attendance",
    label: "Attendance",
    icon: Clock3,
    title: "Every hour has a place.",
    copy: "Clock in, pause for a break, and clock out. See your credited hours add up toward your internship requirement.",
    detail: "A clear record of the time you put in.",
    number: "01",
  },
  {
    id: "journal",
    label: "Journal",
    icon: NotebookPen,
    title: "Keep the lessons, not just the hours.",
    copy: "Write down what you worked on, what surprised you, and what you learned. Your daily notes become a story you can look back on.",
    detail: "Your experience, in your own words.",
    number: "02",
  },
  {
    id: "expenses",
    label: "Expenses",
    icon: Wallet,
    title: "Little expenses. A clearer picture.",
    copy: "Keep track of transport, lunch, and the costs in between. Record expenses and allowance together so the numbers stay in sight.",
    detail: "One less thing to keep in your head.",
    number: "03",
  },
  {
    id: "calendar",
    label: "Calendar",
    icon: CalendarDays,
    title: "See the days come together.",
    copy: "See your attendance, journal entries, and expenses on one calendar. Choose a day to revisit the hours and moments you recorded.",
    detail: "Your internship, one day at a time.",
    number: "04",
  },
  {
    id: "expense-replay",
    label: "Expense replay",
    icon: MapPin,
    title: "Revisit where your money went.",
    copy: "Add a location to your expenses, then replay your day on the map. Follow your purchases in order and see how the small stops add up.",
    detail: "Your spending, connected to the places you visited.",
    number: "05",
  },
];

export default function WebsiteTour() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let disposed = false;
    let media:
      ReturnType<(typeof import("gsap"))["gsap"]["matchMedia"]> | undefined;
    const setup = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      await document.fonts.ready;
      if (disposed || !root.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const host = root.current;
      const cards = Array.from(
        host.querySelectorAll<HTMLElement>(".feature-card"),
      );
      const markers = Array.from(
        host.querySelectorAll<HTMLElement>(".feature-card-anchor"),
      );
      media = gsap.matchMedia();
      media.add("screen and (prefers-reduced-motion: no-preference)", () => {
        let ctx: ReturnType<typeof gsap.context> | undefined;
        let layoutKey = "";
        let frame = 0;
        const configure = () => {
          frame = 0;
          const viewport = window.visualViewport?.height ?? window.innerHeight;
          const tops = cards.map((card, i) =>
            Math.min(96 + i * 12, viewport - card.offsetHeight - 24 + i * 12),
          );
          const nextKey = [
            window.innerWidth,
            Math.round(viewport),
            ...cards.map((card) => card.offsetHeight),
          ].join(":");
          if (nextKey === layoutKey) return;
          layoutKey = nextKey;
          ctx?.revert();
          host.dataset.stacked = "true";
          ctx = gsap.context(() => {
            cards.forEach((card, i) =>
              gsap.set(card, { top: tops[i], transformOrigin: "50% 0%" }),
            );
            cards.slice(0, -1).forEach((card, i) => {
              gsap.to(card, {
                scale: 1 - (0.07 / (cards.length - 1)) * (cards.length - i - 1),
                ease: "none",
                scrollTrigger: {
                  trigger: markers[i + 1],
                  start: "top bottom-=60",
                  end: () => "top " + tops[i + 1],
                  scrub: 0.35,
                  invalidateOnRefresh: true,
                },
              });
            });
          }, host);
          ScrollTrigger.refresh();
        };
        const schedule = () => {
          if (!frame) frame = requestAnimationFrame(configure);
        };
        const resize = new ResizeObserver(schedule);
        cards.forEach((card) => resize.observe(card));
        window.addEventListener("resize", schedule);
        window.visualViewport?.addEventListener("resize", schedule);
        configure();
        return () => {
          cancelAnimationFrame(frame);
          resize.disconnect();
          window.removeEventListener("resize", schedule);
          window.visualViewport?.removeEventListener("resize", schedule);
          ctx?.revert();
          delete host.dataset.stacked;
        };
      });
    };
    void setup().catch((error) =>
      console.error("Feature animation could not start.", error),
    );
    return () => {
      disposed = true;
      media?.revert();
    };
  }, []);
  return (
    <div className="product-tour" ref={root}>
      <style>{tourStackCss}</style>

      <div className="tour-stack-list">
        {tour.map((item, index) => (
          <React.Fragment key={item.id}>
            <div
              className="feature-card-anchor"
              id={"feature-" + item.id}
              style={{ scrollMarginTop: 16 + index * 16 }}
              aria-hidden="true"
            />
            <article
              className={"feature-card feature-card--" + item.id}
              id={"feature-card-" + item.id}
              aria-labelledby={"feature-title-" + item.id}
              style={{ top: 112 + index * 16, zIndex: index + 1 }}
            >
              <div className="tour-story">
                <div className="feature-card-label">
                  <item.icon size={18} />
                  <span>
                    {item.number} / {item.label}
                  </span>
                </div>
                <h3 id={"feature-title-" + item.id}>{item.title}</h3>
                <div className="feature-card-description">
                  <p>{item.copy}</p>
                  <span className="tour-detail">
                    <Check size={16} />
                    {item.detail}
                  </span>
                </div>
              </div>
              <div className="feature-card-visual">
                <FeaturePreview selected={index} />
              </div>
            </article>
            {index < tour.length - 1 && (
              <div className="feature-card-gap" aria-hidden="true" />
            )}
          </React.Fragment>
        ))}
      </div>
      <div className="tour-bottom">
        <FileText size={16} />
        <span>
          Attendance, journal, and expenses can become print-ready reports.
        </span>
        <a href="#guide">
          See how to start <ArrowUpRight size={14} />
        </a>
      </div>
    </div>
  );
}
function FeaturePreview({ selected }: { selected: number }) {
  const active = tour[selected];
  return (
    <div
      className="tour-example"
      aria-label={`Example ${active.label.toLowerCase()} screen`}
    >
      <div className="example-top">
        <span className="example-dots">
          <i />
          <i />
          <i />
        </span>
        <span>INO / {active.id}</span>
        <span>EXAMPLE</span>
      </div>
      {selected === 0 ? (
        <div className="attendance-example">
          <div className="example-heading">
            <div>
              <span>WEDNESDAY, DECEMBER 23</span>
              <h4>Time well spent.</h4>
            </div>
            <Clock3 size={24} />
          </div>
          <div className="example-timer">
            <span>COMPLETED SESSION</span>
            <strong>
              07<span>:</span>30<span>:</span>00
            </strong>
            <div>
              <span className="status-dot" /> Saved to your attendance
            </div>
          </div>
          <div className="session-times">
            <div>
              <span>Clock in</span>
              <b>8:00 AM</b>
            </div>
            <div>
              <span>Break</span>
              <b>30 min</b>
            </div>
            <div>
              <span>Clock out</span>
              <b>4:00 PM</b>
            </div>
          </div>
          <div className="example-progress">
            <span>YOUR INTERNSHIP GOAL</span>
            <div>
              <b>
                240 <small>/ 600 hrs</small>
              </b>
              <span>40%</span>
            </div>
            <div className="progress-track">
              <i style={{ width: "40%" }} />
            </div>
          </div>
        </div>
      ) : selected === 1 ? (
        <div className="journal-example">
          <div className="example-heading">
            <div>
              <span>YOUR JOURNAL</span>
              <h4>A day worth keeping.</h4>
            </div>
            <NotebookPen size={24} />
          </div>
          <div className="journal-paper">
            <span>DEC 23 · DAILY REFLECTION</span>
            <h5>Finding my feet.</h5>
            <p>
              Today I helped prepare the team’s weekly report. I learned that
              asking a good question is just as useful as knowing the answer.
            </p>
            <p>A small win: finishing my first task independently.</p>
            <div className="journal-rule" />
            <div className="journal-rule short" />
          </div>
          <div className="journal-saved">
            <Check size={14} /> A little progress, documented.
          </div>
        </div>
      ) : selected === 2 ? (
        <div className="expenses-example">
          <div className="example-heading">
            <div>
              <span>THIS WEEK</span>
              <h4>Know where it goes.</h4>
            </div>
            <Wallet size={24} />
          </div>
          <div className="expense-balance">
            <span>TOTAL SPENDING</span>
            <strong>
              ₱435<span>.00</span>
            </strong>
          </div>
          <div className="expense-lines">
            {[
              {
                name: "Transport",
                detail: "To the office and back",
                value: "₱120.00",
                letter: "T",
              },
              {
                name: "Food",
                detail: "Lunch & a coffee",
                value: "₱235.00",
                letter: "F",
              },
              {
                name: "Supplies",
                detail: "Notebook for daily notes",
                value: "₱80.00",
                letter: "S",
              },
            ].map((row) => (
              <div key={row.name}>
                <span className="category-letter">{row.letter}</span>
                <div>
                  <b>{row.name}</b>
                  <small>{row.detail}</small>
                </div>
                <strong>{row.value}</strong>
              </div>
            ))}
          </div>
        </div>
      ) : selected === 3 ? (
        <CalendarFeaturePreview />
      ) : (
        <ExpenseReplayFeaturePreview />
      )}
    </div>
  );
}

const lessons = [
  {
    title: "Make it your workspace",
    label: "Set the starting point",
    text: "Open Settings and add your name, school, company, and role. Set the required hours for your internship so your progress has a goal.",
    items: [
      "Add your internship details",
      "Set your required hours",
      "Check your timezone",
    ],
    icon: "01",
  },
  {
    title: "Log your first day",
    label: "A rhythm that works",
    text: "Use Clock in when your day starts. Pause for breaks, then Clock out when you’re done. Review the completed session in Attendance.",
    items: [
      "Clock in at the start of your day",
      "Pause and resume for a break",
      "Clock out to save your session",
    ],
    icon: "02",
  },
  {
    title: "Keep a daily reflection",
    label: "Make the day memorable",
    text: "Open Journal and choose New journal entry. Give your entry a date and a title, then write about the work you did and what you learned.",
    items: [
      "Choose your journal date",
      "Write a title and your reflection",
      "Save the entry for your records",
    ],
    icon: "03",
  },
  {
    title: "Bring your records together",
    label: "Ready for the next step",
    text: "Visit Reports to preview your daily time record, internship journal, or financial report. Export a PDF, or keep a JSON backup of your workspace.",
    items: [
      "Choose a report in Reports",
      "Preview and export your PDF",
      "Keep a backup of your data",
    ],
    icon: "04",
  },
];

export function WebsiteGuide() {
  const [selected, setSelected] = useState(0);
  const [done, setDone] = useState<number[]>([]);
  const lesson = lessons[selected];
  return (
    <div className="guide-layout">
      <div className="guide-index">
        <div className="guide-progress">
          <span>YOUR QUICK START</span>
          <b>{done.length} / 4</b>
          <div className="progress-track">
            <i style={{ width: `${done.length * 25}%` }} />
          </div>
        </div>
        <div
          className="lesson-list"
          role="tablist"
          aria-label="Getting started lessons"
          aria-orientation="vertical"
        >
          {lessons.map((item, index) => (
            <button
              role="tab"
              id={`lesson-${index}`}
              aria-controls="lesson-panel"
              aria-selected={selected === index}
              tabIndex={selected === index ? 0 : -1}
              type="button"
              key={item.title}
              onClick={() => setSelected(index)}
              onKeyDown={(event) => {
                const next =
                  event.key === "ArrowDown"
                    ? (index + 1) % lessons.length
                    : event.key === "ArrowUp"
                      ? (index + lessons.length - 1) % lessons.length
                      : event.key === "Home"
                        ? 0
                        : event.key === "End"
                          ? lessons.length - 1
                          : undefined;
                if (next !== undefined) {
                  event.preventDefault();
                  setSelected(next);
                  document.getElementById(`lesson-${next}`)?.focus();
                }
              }}
            >
              <span
                className={
                  done.includes(index)
                    ? "lesson-number complete"
                    : "lesson-number"
                }
              >
                {done.includes(index) ? <Check size={15} /> : item.icon}
              </span>
              <span>{item.title}</span>
              <ArrowUpRight size={15} />
            </button>
          ))}
        </div>
      </div>
      <div
        className="lesson-panel"
        id="lesson-panel"
        role="tabpanel"
        aria-labelledby={`lesson-${selected}`}
      >
        <div className="lesson-copy">
          <h3>{lesson.title}</h3>
          <p>{lesson.text}</p>
          <button
            className="outline-button"
            aria-pressed={done.includes(selected)}
            type="button"
            onClick={() =>
              setDone((previous) =>
                previous.includes(selected)
                  ? previous.filter((i) => i !== selected)
                  : [...previous, selected],
              )
            }
          >
            <Check size={15} />
            {done.includes(selected) ? "Marked as read" : "Mark as read"}
          </button>
          <span className="guide-session-note">
            Your reading checklist resets when you leave this page.
          </span>
        </div>
        <div className="lesson-note">
          <img
            className="guide-mascot"
            src={mascots.notebook}
            alt="INO cat mascot with a notebook"
          />
          <span className="lesson-large-number">{lesson.icon}</span>
          <span className="section-kicker">{lesson.label}</span>
          <ul>
            {lesson.items.map((item) => (
              <li key={item}>
                <Check size={16} />
                {item}
              </li>
            ))}
          </ul>
          <span className="lesson-note-footer">
            ONE STEP AT A TIME. YOU’VE GOT THIS.
          </span>
        </div>
      </div>
    </div>
  );
}
