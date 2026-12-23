import React from "react";
import {
  CalendarDays,
  Check,
  Clock3,
  FileText,
  House,
  NotebookPen,
  Wallet,
} from "lucide-react-native";

import { appLogo } from "./identity";

export default function HeroWorkspace() {
  return (
    <div
      className="hero-workspace"
      aria-label="Example INO internship workspace"
    >
      <div className="workspace-chrome">
        <div className="window-controls" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <span>INO / your workspace</span>
        <span className="workspace-example">EXAMPLE</span>
      </div>
      <div className="workspace-interior">
        <aside className="workspace-sidebar" aria-hidden="true">
          <span className="workspace-monogram">
            <img src={appLogo} alt="" />
          </span>
          {[House, Clock3, NotebookPen, Wallet, CalendarDays, FileText].map(
            (Icon, index) => (
              <span
                className={
                  index === 0
                    ? "workspace-nav-icon selected"
                    : "workspace-nav-icon"
                }
                key={index}
              >
                <Icon size={15} />
              </span>
            ),
          )}
          <span className="workspace-avatar">IN</span>
        </aside>
        <div className="workspace-content">
          <div className="workspace-heading">
            <div>
              <span>Your internship</span>
              <h3>
                A little progress.
                <br />
                Every single day.
              </h3>
            </div>
            <span className="workspace-saved">
              <Check size={11} />
              Saved
            </span>
          </div>
          <div className="workspace-goal">
            <div>
              <span>CREDITED HOURS</span>
              <strong>
                240<small> / 600</small>
              </strong>
            </div>
            <span className="workspace-percent">
              40<span>%</span>
            </span>
            <div className="workspace-goal-track">
              <i />
            </div>
            <p>One step closer to your next chapter.</p>
          </div>
          <div className="workspace-mini-grid">
            <div>
              <NotebookPen size={15} />
              <span>Journal entries</span>
              <strong>
                12 <small>reflections</small>
              </strong>
            </div>
            <div>
              <Wallet size={15} />
              <span>This week’s expenses</span>
              <strong>
                ₱435<small>.00</small>
              </strong>
            </div>
          </div>
          <div className="workspace-week">
            <span>This week, documented.</span>
            <div>
              {["M", "T", "W", "T", "F"].map((day, index) => (
                <span key={index}>
                  <i className={index < 3 ? "filled" : ""}>
                    {index < 3 ? <Check size={10} /> : day}
                  </i>
                  <small>{day}</small>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
