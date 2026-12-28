import WebsiteFaq from "./WebsiteFaq";
import { footerFaqCss } from "./footerFaqStyles";
import ScrollRevealHeading from "./ScrollRevealHeading";
import useScrollTextReveal, {
  scrollTextRevealCss,
} from "./useScrollTextReveal";
import React, { useEffect } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Cloud,
  FileText,
  Laptop,
  ShieldCheck,
  Smartphone,
} from "lucide-react-native";
import {
  StoreBadge,
  PhonePreview,
  storeUrl,
  ios,
  android,
} from "./WebsiteAssets";
import WebsiteTour, { WebsiteGuide } from "./WebsiteTour";
import { websiteCss } from "./websiteStyles";
import HeroWorkspace from "./HeroWorkspace";
import { appLogo } from "./identity";
import { isRetiredCache } from "./legacyMigration";
import WebsiteNav from "./WebsiteNav";
import QuickStartVideo from "./QuickStartVideo";

const questions = [
  {
    question: "What is INO?",
    answer:
      "INO stands for Internship Notebook & Organizer. It is an internship workspace for tracking attendance, writing daily journal entries, recording expenses, and preparing reports. It keeps the details of your internship together.",
  },
  {
    question: "Do I need an account to get started?",
    answer:
      "You can open a local workspace without signing in. Local records stay on that device or browser. Sign in to your INO account when you want to sync your records across devices.",
  },
  {
    question: "Can I use INO in my browser?",
    answer:
      "Yes. Look for Web app in the footer below. It opens a separate welcome page where you can sign in or continue with a local workspace.",
  },
  {
    question: "Can I export my internship records?",
    answer:
      "Yes. Reports lets you preview and export your attendance, journal, and financial records as PDFs. You can also export a complete JSON backup or download attendance and transactions as CSV.",
  },
  {
    question: "Is the mobile app available yet?",
    answer:
      "Android and iOS are the planned mobile platforms. Download buttons will link to their store listings when the releases are available. Until then, you can use the web app from the footer.",
  },
];

export default function WebsitePage() {
  const revealRef = useScrollTextReveal();
  useEffect(() => {
    // A direct link can arrive before the client-rendered section exists.
    if (window.location.hash !== "#guide") return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("guide")?.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    document.title = "INO — Internship Notebook & Organizer";
    if ("serviceWorker" in navigator)
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) =>
          registrations.forEach((registration) => registration.unregister()),
        )
        .catch(() => {});
    if ("caches" in window)
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((key) => key.startsWith("ino-") || isRetiredCache(key))
              .map((key) => caches.delete(key)),
          ),
        )
        .catch(() => {});
  }, []);
  const available = Boolean(storeUrl(ios) || storeUrl(android));
  return (
    <div className="download-site" ref={revealRef}>
      <style>{websiteCss + scrollTextRevealCss + footerFaqCss}</style>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <WebsiteNav />
      <main id="main">
        <section className="hero wrap" data-enter>
          <div className="hero-copy">
            <h1>
              Your internship.
              <br />
              <span>All together.</span>
            </h1>
            <p className="hero-description">
              <strong className="brand-full-name">
                Internship Notebook &amp; Organizer
              </strong>
              The hours you put in. The things you learn. The little costs along
              the way. Give your internship a place of its own.
            </p>
            <div className="store-row" id="download">
              <StoreBadge platform="ios" />
              <StoreBadge platform="android" />
            </div>
            <p className="availability" id="availability">
              {available
                ? "Made for Android & iOS. Take your workspace with you."
                : "Made for Android & iOS. Mobile downloads coming soon."}
            </p>
            <a className="tour-link" href="#features">
              <span>
                <ArrowDown size={17} />
              </span>
              Take a look inside
            </a>
          </div>
          <div className="hero-art">
            <HeroWorkspace />
            <PhonePreview />
          </div>
        </section>
        <div className="capabilities wrap" aria-label="INO workspace tools">
          <span>
            ONE WORKSPACE.
            <br />
            <b>YOUR WHOLE JOURNEY.</b>
          </span>
          <div>Attendance</div>
          <div>Journal</div>
          <div>Expenses</div>
          <div>Reports</div>
        </div>
        <section className="feature-section section wrap" id="features">
          <div className="section-heading">
            <div>
              <ScrollRevealHeading>
                A home for the details.
                <br />
                <span>Room for the bigger picture.</span>
              </ScrollRevealHeading>
            </div>
            <p>
              Build a record of your internship as it happens, one ordinary day
              at a time.
            </p>
          </div>
          <WebsiteTour />
        </section>
        <section className="chapter-section section" id="about">
          <div className="wrap chapter-layout">
            <div className="chapter-copy">
              <ScrollRevealHeading>
                You do the learning.
                <br />
                <span>Keep the story here.</span>
              </ScrollRevealHeading>
              <p>
                Your internship is more than a total number of hours. Keep your
                reflections, daily records, and progress together, ready for the
                moment you need them.
              </p>
              <a className="text-link" href="#guide">
                Make yourself at home <ArrowRight size={17} />
              </a>
            </div>
            <div
              className="report-stack"
              aria-label="Example internship report"
            >
              <div className="report-sheet">
                <div className="report-top">
                  <FileText size={19} />
                  <span>INO / REPORTS</span>
                  <ArrowUpRight size={17} />
                </div>
                <h3>
                  Internship
                  <br />
                  journal.
                </h3>
                <div className="report-line" />
                <div className="report-line short" />
                <div className="report-entry">
                  <span>01</span>
                  <div>
                    <b>The first day.</b>
                    <p>New faces. New questions. A place to begin.</p>
                  </div>
                </div>
                <div className="report-entry">
                  <span>02</span>
                  <div>
                    <b>A little more confident.</b>
                    <p>Finding a rhythm. Learning by doing.</p>
                  </div>
                </div>
                <div className="report-footer">
                  <Check size={13} /> YOUR REFLECTIONS, READY TO EXPORT
                </div>
              </div>
              <div className="report-tab">PDF · CSV · JSON</div>
            </div>
          </div>
        </section>
        <section className="guide-section section wrap" id="guide">
          <QuickStartVideo />
          <div className="section-heading">
            <div>
              <ScrollRevealHeading>
                Your first day here.
                <br />
                <span>Four small steps.</span>
              </ScrollRevealHeading>
            </div>
            <p>
              A short introduction to your workspace. Start at the beginning or
              jump to what you need.
            </p>
          </div>
          <WebsiteGuide />
        </section>
        <section className="sync-section section" id="sync">
          <div className="wrap sync-layout">
            <div
              className="sync-visual"
              aria-label="Your workspace can sync between a phone and a computer"
            >
              <div className="sync-orbit">
                <div className="sync-device phone-device">
                  <Smartphone size={33} />
                  <span>ON YOUR PHONE</span>
                  <b>
                    Your everyday
                    <br />
                    companion.
                  </b>
                  <div className="sync-mini-line" />
                  <div className="sync-mini-line short" />
                </div>
                <div className="sync-bridge">
                  <Cloud size={25} />
                  <span>SAME ACCOUNT</span>
                </div>
                <div className="sync-device laptop-device">
                  <Laptop size={38} />
                  <span>IN YOUR BROWSER</span>
                  <b>
                    A little more
                    <br />
                    room to reflect.
                  </b>
                  <div className="sync-mini-line" />
                  <div className="sync-mini-line short" />
                </div>
              </div>
              <div className="sync-assurance">
                <ShieldCheck size={17} />
                <span>Your records. A workspace that follows you.</span>
              </div>
            </div>
            <div className="sync-copy">
              <ScrollRevealHeading>
                Start on your own.
                <br />
                <span>Bring it together.</span>
              </ScrollRevealHeading>
              <p>
                A local workspace keeps your records on the device you’re using.
                Sign in to the same INO account to sync across your devices.
              </p>
              <div className="sync-options">
                <div>
                  <span className="option-icon">
                    <Smartphone size={18} />
                  </span>
                  <div>
                    <h3>Stay local</h3>
                    <p>
                      Start without an account. Keep a backup of the records on
                      your device.
                    </p>
                  </div>
                </div>
                <div>
                  <span className="option-icon">
                    <Cloud size={18} />
                  </span>
                  <div>
                    <h3>Connect your workspace</h3>
                    <p>
                      Use the same account on your phone and the web to access
                      your synced records.
                    </p>
                  </div>
                </div>
              </div>
              <a className="text-link" href="#faq">
                A few useful answers <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </section>
        <section className="faq-section section wrap" id="faq">
          <div className="faq-intro">
            <ScrollRevealHeading>
              A few things
              <br />
              <span>you might wonder.</span>
            </ScrollRevealHeading>
            <p>Getting to know your new little workspace.</p>
          </div>
          <div className="faq-list">
            {questions.map((item) => (
              <WebsiteFaq
                key={item.question}
                question={item.question}
                answer={item.answer}
              />
            ))}
          </div>
        </section>
        <section className="closing-section">
          <div className="wrap closing-content">
            <ScrollRevealHeading>
              Make your days count.
              <br />
              <span>Keep what matters.</span>
            </ScrollRevealHeading>
            <p>Your time, your story, your internship. All together in INO.</p>
            <div className="store-row">
              <StoreBadge platform="ios" />
              <StoreBadge platform="android" />
            </div>
            <span className="closing-availability">
              {available
                ? "For Android & iOS."
                : "Android & iOS releases coming soon."}
            </span>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="footer-top wrap">
          <div className="footer-intro">
            <a className="brand" href="#" aria-label="INO home">
              <img src={appLogo} alt="" />
              <span>INO</span>
            </a>
            <p>
              Internship Notebook &amp; Organizer
              <br />
              Keep the hours. Save the lessons.
            </p>
          </div>
          <div className="footer-column">
            <span>EXPLORE</span>
            <a href="#features">Features</a>
            <a href="#about">Your internship</a>
            <a href="#download">Mobile downloads</a>
          </div>
          <div className="footer-column">
            <span>GET STARTED</span>
            <a href="#guide">Quick start guide</a>
            <a href="#sync">Your workspace</a>
            <a href="#faq">FAQs</a>
          </div>
          <div className="footer-column">
            <span>ON YOUR DEVICES</span>
            <a className="web-app-link" href="/web">
              <Laptop size={15} />
              Web app
              <ArrowUpRight size={13} />
            </a>
            <span className="footer-muted">Android · coming soon</span>
            <span className="footer-muted">iOS · coming soon</span>
          </div>
        </div>
        <div className="footer-bottom wrap">
          <span>© {new Date().getFullYear()} INO</span>
          <span>Made for your internship journey.</span>
          <a href="#main">
            Back to the top <ArrowUpRight size={13} />
          </a>
        </div>
      </footer>
    </div>
  );
}
