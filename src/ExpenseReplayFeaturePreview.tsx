import React from "react";
import { MapPin } from "lucide-react-native";

const css = `
.download-site .feature-card--expense-replay{background:#e8ece8}
.replay-example{display:flex;flex-direction:column;height:calc(100% - 34px);overflow:hidden}
.replay-example-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:17px 20px}
.replay-example-heading span{display:block;font-size:9px;letter-spacing:.05em;color:#77776f}
.replay-example-heading h4{font-size:20px;font-weight:500;letter-spacing:-.03em;margin:5px 0 0}
.replay-example-total{text-align:right;flex-shrink:0}
.replay-example-total strong{display:block;font-size:23px;font-weight:500;margin-top:4px;letter-spacing:-.04em}
.replay-example-map{position:relative;flex:1;min-height:0;background:#eeeee9;overflow:hidden}
.replay-example-map img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 46%}
.replay-example-place{position:absolute;top:14px;left:14px;display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:13px;background:#fffffff2;box-shadow:0 4px 14px #0001}
.replay-example-place div{display:grid;gap:3px}.replay-example-place b{font-size:11px;font-weight:500}.replay-example-place span{font-size:9px;color:#62625d}
.replay-example-attribution{position:absolute;bottom:0;right:0;padding:3px 5px;background:#ffffffe6;font-size:7px;line-height:1.4;color:#454541}
.download-site .replay-example-attribution a{text-decoration:underline}
.replay-example-timeline{padding:14px 20px 16px;background:#fff}
.replay-example-track{height:4px;border-radius:8px;background:linear-gradient(90deg,#787665 58%,#e5e5df 58%);display:flex;align-items:center;justify-content:space-between;margin:3px 0 11px}
.replay-example-track i{width:7px;height:7px;border-radius:50%;background:#787665;border:1px solid white}
.replay-example-times{display:flex;align-items:center;justify-content:space-between;font-size:9px;color:#77776f}
.replay-example-times span:nth-child(2){color:#454541}
@media(max-width:640px){.replay-example-heading{padding:15px 13px;gap:10px}.replay-example-heading h4{font-size:18px}.replay-example-total strong{font-size:21px}.replay-example-heading span{font-size:8px}.replay-example-timeline{padding:14px 13px}.replay-example-place{top:10px;left:10px}.replay-example-attribution{max-width:100%;font-size:6px}}
`;

export default function ExpenseReplayFeaturePreview() {
  return (
    <div className="replay-example">
      <style>{css}</style>
      <div className="replay-example-heading">
        <div>
          <span>MANILA DEMO · 15:04</span>
          <h4>Your day, mapped.</h4>
        </div>
        <div className="replay-example-total">
          <span>SPENDING SO FAR</span>
          <strong>₱98.10</strong>
        </div>
      </div>
      <div className="replay-example-map">
        <img
          src="/quick-start/expense-replay-hd.png"
          alt="INO expense replay showing a route through the 3D map of Manila"
          loading="lazy"
          width={2200}
          height={1316}
        />
        <div className="replay-example-place">
          <MapPin size={16} />
          <div>
            <b>Intramuros Studio</b>
            <span>Leisure · ₱21.00</span>
          </div>
        </div>
        <div className="replay-example-attribution">
          © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>
          {" · "}OpenFreeMap · OpenMapTiles
        </div>
      </div>
      <div className="replay-example-timeline">
        <div className="replay-example-track" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <div className="replay-example-times">
          <span>09:15</span>
          <span>7 stops, one day in Manila</span>
          <span>20:40</span>
        </div>
      </div>
    </div>
  );
}
