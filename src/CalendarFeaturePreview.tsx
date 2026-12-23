import React from "react";
import { CalendarDays, Clock3, NotebookPen, Wallet } from "lucide-react-native";
const css = `
.download-site .feature-card--calendar{background:#f7f7f2}
.download-site .calendar-example{padding:20px}
.download-site .calendar-demo-layout{display:grid;grid-template-columns:1.2fr 1fr;gap:18px;margin-top:23px;align-items:start}
.download-site .calendar-demo-month-title{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:17px}
.download-site .calendar-demo-month-title h5{font-size:18px;font-weight:500;letter-spacing:-.02em}
.download-site .calendar-demo-month-title>span{font-size:10px;color:#77776f}
.download-site .calendar-demo-week,.download-site .calendar-demo-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.download-site .calendar-demo-week{margin-bottom:6px}
.download-site .calendar-demo-week>span{text-align:center;font-size:9px;color:#77776f}
.download-site .calendar-demo-grid>span{position:relative;display:flex;align-items:center;justify-content:center;aspect-ratio:1;min-height:25px;border:1px solid #e6e6df;border-radius:9px;font-size:11px;color:#454541;background:#fafaf7}
.download-site .calendar-demo-grid>span.selected{background:#171717;color:white;border-color:#171717;font-weight:600}
.download-site .calendar-demo-grid>span.blank{background:transparent;border-color:transparent}
.download-site .calendar-demo-grid>span>i{position:absolute;bottom:3px;width:3px;height:3px;border-radius:50%;background:currentColor;opacity:.6}
.download-site .calendar-demo-legend{display:flex;align-items:center;gap:6px;font-size:8px;color:#77776f;margin-top:13px}
.download-site .calendar-demo-legend>i{width:4px;height:4px;border-radius:50%;background:#77776f}
.download-site .calendar-demo-day{background:#f0f0eb;border-radius:16px;padding:16px;min-width:0}
.download-site .calendar-demo-eyebrow{font-size:7px;letter-spacing:.06em;color:#77776f}
.download-site .calendar-demo-day>h5{font-size:20px;font-weight:500;letter-spacing:-.03em;margin-top:5px}
.download-site .calendar-demo-count{display:block;font-size:9px;color:#77776f;margin-top:7px;margin-bottom:10px}
.download-site .calendar-demo-record{display:flex;gap:8px;align-items:flex-start;padding-block:11px;border-top:1px solid #ddddd5}
.download-site .calendar-demo-record>svg{flex-shrink:0;margin-top:3px;color:#62625d}
.download-site .calendar-demo-record>div{display:flex;flex-direction:column;gap:6px;min-width:0}
.download-site .calendar-demo-record span{font-size:9px;color:#77776f}
.download-site .calendar-demo-record b{font-size:11px;font-weight:500;color:#252522;line-height:1.6}
@media(max-width:1050px){.download-site .calendar-example{padding:15px}.download-site .calendar-demo-layout{gap:12px}.download-site .calendar-demo-day{padding:12px}.download-site .calendar-demo-day>h5{font-size:17px}.download-site .calendar-demo-record{gap:5px}.download-site .calendar-demo-record b{font-size:10px}}
@media(max-width:640px){.download-site .calendar-example{padding:13px}.download-site .calendar-demo-layout{gap:10px;margin-top:22px}.download-site .calendar-demo-month-title h5{font-size:14px}.download-site .calendar-demo-month-title{gap:4px}.download-site .calendar-demo-month-title>span{font-size:8px}.download-site .calendar-demo-week,.download-site .calendar-demo-grid{gap:2px}.download-site .calendar-demo-grid>span{font-size:9px;min-height:24px;border-radius:6px}.download-site .calendar-demo-day{padding:10px;border-radius:12px}.download-site .calendar-demo-day>h5{font-size:15px}.download-site .calendar-demo-record{gap:4px;padding-block:13px}.download-site .calendar-demo-record>svg{width:11px}.download-site .calendar-demo-record b{font-size:9px}.download-site .calendar-demo-count{font-size:8px;line-height:1.5}.download-site .calendar-demo-legend{font-size:7px}}
`;
export default function CalendarFeaturePreview() {
  const days = [0, ...Array.from({ length: 31 }, (_, i) => i + 1), 0, 0, 0];
  const marked = [2, 3, 4, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18, 21, 22, 23];
  return (
    <div className="calendar-example">
      <style>{css}</style>
      <div className="example-heading">
        <div>
          <span>YOUR INTERNSHIP CALENDAR</span>
          <h4>A month in view.</h4>
        </div>
        <CalendarDays size={24} />
      </div>
      <div className="calendar-demo-layout">
        <div className="calendar-demo-month">
          <div className="calendar-demo-month-title">
            <h5>December</h5>
            <span>2026</span>
          </div>
          <div className="calendar-demo-week" aria-hidden="true">
            {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
              <span key={i}>{day}</span>
            ))}
          </div>
          <div
            className="calendar-demo-grid"
            role="img"
            aria-label="Example December 2026 calendar with December 23 selected"
          >
            {days.map((day, i) => (
              <span
                key={i}
                className={day === 23 ? "selected" : day ? "" : "blank"}
              >
                {day || ""}
                {marked.includes(day) && <i />}
              </span>
            ))}
          </div>
          <div className="calendar-demo-legend">
            <i /> Days with a record
          </div>
        </div>
        <div className="calendar-demo-day">
          <span className="calendar-demo-eyebrow">WEDNESDAY</span>
          <h5>December 23</h5>
          <span className="calendar-demo-count">3 records, one day.</span>
          {[
            { icon: Clock3, label: "Attendance", value: "7h 30m logged" },
            { icon: NotebookPen, label: "Journal", value: "Finding my feet." },
            { icon: Wallet, label: "Expenses", value: "₱120.00" },
          ].map(({ icon: Icon, label, value }) => (
            <div className="calendar-demo-record" key={label}>
              <Icon size={14} />
              <div>
                <span>{label}</span>
                <b>{value}</b>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
