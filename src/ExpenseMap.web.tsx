import { money } from "./ui";
import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Modal } from "react-native";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from "lucide-react-native";
import { useApp } from "./shared";
import {
  expenseWalkRoute as demoRoute,
  purchaseWalk,
  type PurchaseWalk,
  expenseWalkPayments,
  expenseWalkFrame,
  walkPosition,
  replayCue,
} from "./expenseWalk";

const colors: Record<string, string> = {
  "Food & drink": "#945d35",
  Shopping: "#53529c",
  Leisure: "#397368",
};
const ExpenseMap3D = lazy(() => import("./ExpenseMap3D.web"));
function project(lat: number, lon: number, zoom: number) {
  const n = 256 * 2 ** zoom,
    sin = Math.sin((lat * Math.PI) / 180);
  return {
    x: ((lon + 180) / 360) * n,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * n,
  };
}
function WalkMap({
  date,
  progress,
  preview = false,
  shown,
  expanded = true,
  finished,
  draw,
  clock,
  walk,
}: {
  date: string;
  progress: number;
  preview?: boolean;
  shown?: number;
  expanded?: boolean;
  finished?: boolean;
  draw?: React.RefObject<((value: number) => void) | null>;
  clock?: React.RefObject<number>;
  walk: PurchaseWalk;
}) {
  const expenseWalkRoute = walk?.route ?? demoRoute;
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 330, height: 230 });
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }),
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  let zoom = 15;
  while (zoom > 0) {
    const pts = expenseWalkRoute.map(([lat, lon]) => project(lat, lon, zoom));
    if (
      Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x)) <
        size.width - 90 &&
      Math.max(...pts.map((p) => p.y)) - Math.min(...pts.map((p) => p.y)) <
        size.height - 90
    )
      break;
    zoom--;
  }
  const points = expenseWalkRoute.map(([lat, lon]) => project(lat, lon, zoom));
  const left =
    (Math.min(...points.map((p) => p.x)) +
      Math.max(...points.map((p) => p.x)) -
      size.width) /
    2;
  const top =
    (Math.min(...points.map((p) => p.y)) +
      Math.max(...points.map((p) => p.y)) -
      size.height) /
    2;
  const local = (lat: number, lon: number) => {
    const p = project(lat, lon, zoom);
    return [p.x - left, p.y - top];
  };
  const scene = useRef<HTMLDivElement>(null);
  const marker = useRef<SVGGElement>(null);
  const trail = useRef<SVGPolylineElement>(null);
  // Keep the tile grid and SVG points unchanged between payment stops.
  React.useLayoutEffect(() => {
    if (!draw || !clock || walk) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paint = (value: number) => {
      const cue = replayCue(value, payments, false);
      const { coordinate, routeFraction } = walkPosition(cue.position);
      const [x, y] = local(coordinate[0], coordinate[1]);
      if (scene.current) {
        const scale = reduce.matches ? 0 : cue.focus * 0.09;
        scene.current.style.transform = scale
          ? "translate(" +
            -x * scale +
            "px," +
            -y * scale +
            "px) scale(" +
            (1 + scale) +
            ")"
          : "none";
      }
      marker.current?.setAttribute(
        "transform",
        "translate(" + x + " " + y + ")",
      );
      trail.current?.setAttribute(
        "stroke-dashoffset",
        String(1 - routeFraction),
      );
    };
    draw.current = paint;
    paint(clock.current);
    return () => {
      draw.current = null;
    };
  }, [draw, clock, walk, zoom, left, top, progress]);
  const tiles = [];
  for (
    let y = Math.floor(top / 256);
    y <= Math.floor((top + size.height) / 256);
    y++
  )
    for (
      let x = Math.floor(left / 256);
      x <= Math.floor((left + size.width) / 256);
      x++
    )
      tiles.push(
        <img
          key={`${zoom}/${x}/${y}`}
          alt=""
          draggable={false}
          referrerPolicy="strict-origin-when-cross-origin"
          onError={() => setFailed(true)}
          src={`https://tile.openstreetmap.org/${zoom}/${x}/${y}.png`}
          style={{
            position: "absolute",
            width: 256,
            height: 256,
            maxWidth: "none",
            left: x * 256 - left,
            top: y * 256 - top,
          }}
        />,
      );
  const frame = walk?.frame(progress) ?? expenseWalkFrame(date, progress);
  const payments = walk?.payments ?? expenseWalkPayments(date);
  const visible =
    shown === undefined ? frame.payments : payments.slice(0, shown);
  const complete = finished ?? progress >= 1;
  const largest = [...payments]
    .sort((a, b) => b.cents - a.cents)
    .slice(0, 3)
    .map((p) => p.id);
  const position = local(frame.coordinate[0], frame.coordinate[1]);
  return (
    <div
      ref={ref}
      className="expense-walk-map"
      style={preview ? undefined : { height: "100%" }}
      role="img"
      aria-label={
        walk
          ? "Saved expense locations"
          : "Map of a fictional spending walk through Manila"
      }
    >
      <div
        ref={scene}
        style={{ position: "absolute", inset: 0, transformOrigin: "0 0" }}
      >
        {tiles}
        <svg
          width={size.width}
          height={size.height}
          style={{ position: "absolute", inset: 0 }}
          aria-hidden="true"
        >
          {!walk && (
            <>
              <polyline
                points={expenseWalkRoute
                  .map(([lat, lon]) => local(lat, lon).join(","))
                  .join(" ")}
                fill="none"
                stroke="#53529c"
                strokeOpacity=".22"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                ref={trail}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={preview ? 0 : 1}
                points={expenseWalkRoute
                  .map(([lat, lon]) => local(lat, lon).join(","))
                  .join(" ")}
                fill="none"
                stroke="#53529c"
                strokeWidth={preview ? 3 : 5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}{" "}
          {visible.map((p) => {
            const [x, y] = local(
              expenseWalkRoute[p.index][0],
              expenseWalkRoute[p.index][1],
            );
            return (
              <circle
                key={p.id}
                cx={x}
                cy={y}
                r={preview ? 5 : 7}
                fill={colors[p.category] ?? "#53529c"}
                stroke="white"
                strokeWidth="2"
              />
            );
          })}
          {!preview && !complete && !walk && (
            <g ref={marker} transform={`translate(${position.join(",")})`}>
              <circle r="13" fill="#53529c" stroke="white" strokeWidth="3" />
              <circle r="3" fill="white" />
            </g>
          )}
        </svg>
        {!preview &&
          visible
            .filter((p) =>
              complete ? largest.includes(p.id) : p.id === visible.at(-1)?.id,
            )
            .map((p) => {
              const [x, y] = local(
                expenseWalkRoute[p.index][0],
                expenseWalkRoute[p.index][1],
              );
              return (
                <div
                  key={p.id}
                  className="walk-payment-pin"
                  style={{
                    left: Math.max(70, Math.min(size.width - 70, x)),
                    top: Math.max(30, y - 38),
                  }}
                >
                  <strong>{money(p.cents)}</strong>
                  {!complete && expanded && <span>{p.merchant}</span>}
                </div>
              );
            })}
      </div>
      {failed && (
        <div className="walk-map-error">
          Map tiles unavailable. The illustrated route still works.
        </div>
      )}
      <a
        className="walk-attribution"
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noreferrer"
      >
        © OpenStreetMap contributors
      </a>
    </div>
  );
}

const PreviewMap = React.memo(WalkMap);
export default function ExpenseMap({ date }: { date: string }) {
  const { t, data } = useApp();
  const walk = React.useMemo(
    () => purchaseWalk(date, data.transactions),
    [date, data.transactions],
  );
  const payments = React.useMemo(
    () => walk?.payments ?? expenseWalkPayments(date),
    [walk, date],
  );
  const duration = payments.length * (walk ? 3400 : 4500);
  const [opened, setOpened] = useState(false),
    [progress, publishProgress] = useState(0),
    [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1),
    [reduced, setReduced] = useState(false);
  const [threeD, setThreeD] = useState(true);
  const [unavailable3D, setUnavailable3D] = useState(false);
  const clock = useRef(0);
  const draw = useRef<((progress: number) => void) | null>(null);
  const flatDraw = useRef<((value: number) => void) | null>(null);
  const setProgress = (value: number) => {
    clock.current = value;
    (threeD ? draw : flatDraw).current?.(value);
    publishProgress(value);
  };
  const resume = useRef(false);
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(media.matches);
    change();
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    setPlaying(false);
    setProgress(0);
  }, [date]);
  useEffect(() => {
    if (!opened) return;
    const hide = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", hide);
    back.current?.focus();
    return () => document.removeEventListener("visibilitychange", hide);
  }, [opened]);
  useEffect(() => {
    if (!playing || !opened) return;
    let previous = performance.now(),
      lastPublished = 0,
      request = 0;
    const tick = (now: number) => {
      const delta = Math.min(64, Math.max(0, now - previous));
      previous = now;
      // Wait for the first map frame so a slow network cannot skip the start.
      if (threeD && !draw.current) {
        request = requestAnimationFrame(tick);
        return;
      }
      const value = Math.min(1, clock.current + (delta * speed) / duration);
      clock.current = value;
      // The map draws at display cadence. React only needs to refresh the readout.
      (threeD ? draw : flatDraw).current?.(value);
      if (now - lastPublished >= 100 || value === 1) {
        publishProgress(value);
        lastPublished = now;
      }
      if (value < 1) request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [playing, opened, speed, threeD, duration]);
  useEffect(() => {
    if (!playing) publishProgress(clock.current);
  }, [playing]);
  useEffect(() => {
    if (progress >= 1) setPlaying(false);
  }, [progress]);
  const total = payments.reduce((sum, p) => sum + p.cents, 0);
  const cue = replayCue(progress, payments, !!walk);
  const frame =
    walk?.frame(cue.position) ?? expenseWalkFrame(date, cue.position);
  const current = payments[cue.count - 1];
  const displayed = payments
    .slice(0, cue.index + Number(cue.paid))
    .reduce((sum, p) => sum + p.cents, 0);
  const categories = React.useMemo(() => {
    const amounts = new Map<string, number>();
    for (const p of payments)
      amounts.set(p.category, (amounts.get(p.category) ?? 0) + p.cents);
    return Array.from(amounts).sort((a, b) => b[1] - a[1]);
  }, [payments]);
  const actualCount = data.transactions.filter(
    (p) => p.date === date && p.kind === "expense",
  ).length;
  const close = () => {
    setPlaying(false);
    setOpened(false);
  };
  const start = () => {
    setProgress(0);
    setOpened(true);

    setPlaying(!reduced);
  };
  const variables = {
    "--walk-bg": t.surface,
    "--walk-fg": t.text,
    "--walk-muted": t.muted,
    "--walk-line": t.border,
    "--walk-raised": t.raised,
  } as React.CSSProperties;
  const style = (
    <style>{`
  .expense-walk{font-family:"DM Sans",sans-serif;color:var(--walk-fg);background:var(--walk-bg);box-sizing:border-box}
  .expense-walk *{box-sizing:border-box}.expense-walk button,.expense-walk input{font:inherit}.expense-walk button{cursor:pointer}.expense-walk button:focus-visible,.expense-walk a:focus-visible,.expense-walk input:focus-visible{outline:3px solid #7977be;outline-offset:3px}
  .expense-walk-card{border:1px solid var(--walk-line);border-radius:20px;overflow:hidden;margin:18px 0 24px}.walk-card-info{padding:18px;display:grid;gap:12px}.walk-card-info h3{font-size:20px;letter-spacing:-.5px;margin:0}.walk-card-info p{font-size:12px;line-height:1.7;color:var(--walk-muted);margin:0}.walk-card-total{font-size:29px;letter-spacing:-1px}.walk-primary{border:0;border-radius:13px;min-height:48px;padding:12px 18px;background:var(--walk-fg);color:var(--walk-bg);display:flex;align-items:center;justify-content:space-between;gap:12px}
  .expense-walk-map{position:relative;overflow:hidden;background:#e9e7df;flex:1;min-height:170px;width:100%}.walk-attribution{position:absolute;bottom:4px;right:4px;background:#fffffff0;color:#303030;font-size:10px;padding:3px 5px;z-index:3}.walk-payment-pin{position:absolute;transform:translate(-50%,-50%);padding:7px 11px;background:#fff;color:#202020;box-shadow:0 3px 12px #0002;border-radius:12px;display:grid;gap:2px;text-align:center;font-size:14px;width:max-content;max-width:145px}.walk-payment-pin span{font-size:10px}.walk-map-error{position:absolute;top:8px;left:8px;right:8px;background:#fffffff0;padding:8px;color:#333;font-size:11px;z-index:2}
  .walk-replay{height:100%;width:100%;display:flex;flex-direction:column;max-width:1100px;margin:auto}.walk-replay-header{display:flex;justify-content:space-between;align-items:center;padding:16px;gap:12px;border-bottom:1px solid var(--walk-line)}.walk-replay-header small{color:var(--walk-muted);font-size:11px}.walk-replay-header strong{display:block;font-size:25px;font-variant-numeric:tabular-nums;letter-spacing:-.6px}.walk-round{border:1px solid var(--walk-line);background:var(--walk-raised);color:var(--walk-fg);width:44px;height:44px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
  .walk-controls{overflow:auto;max-height:55%;overflow-wrap:anywhere;padding:16px;display:grid;gap:12px;border-top:1px solid var(--walk-line);padding-bottom:max(16px,env(safe-area-inset-bottom))}.walk-transport{display:flex;align-items:center;gap:12px}.walk-transport input{width:100%;accent-color:#53529c;min-height:36px}.walk-transport label{flex:1;min-width:0}.walk-time-labels{display:flex;justify-content:space-between;font-size:10px;color:var(--walk-muted)}.walk-note{font-size:11px;color:var(--walk-muted);line-height:1.5;margin:0}.walk-summary-row{display:flex;justify-content:space-between;font-size:13px;gap:10px}.walk-summary-row span{display:flex;align-items:center;gap:8px}.walk-category-dot{width:7px;height:7px;border-radius:50%;display:inline-block}.walk-demo-tag{font-size:10px;letter-spacing:1px;color:var(--walk-muted)}
  .walk-scrub{position:relative;display:flex;margin:0 6px}.walk-scrub i{position:absolute;pointer-events:none;top:50%;width:8px;height:8px;transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 1px var(--walk-bg);z-index:1}.walk-scrub input{margin:0 -6px;width:calc(100% + 12px)}
  .walk-breakdown{height:7px;display:flex;overflow:hidden;border-radius:9px;gap:1px;transform-origin:left}
  @media(prefers-reduced-motion:no-preference){
  @keyframes walk-rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  @keyframes walk-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  .walk-tally span,.walk-summary-row,.walk-transport{animation:walk-rise .34s cubic-bezier(.2,.8,.2,1) both}
  .walk-breakdown{animation:walk-grow .65s cubic-bezier(.2,.8,.2,1) both}
  .walk-payment-pin{transition:scale .32s ease;transform-origin:center bottom}
  }
  .walk-scrub i[data-current=true]{transform:translate(-50%,-50%) scale(1.65);border:1px solid white}
  @media(prefers-reduced-motion:no-preference){
    .walk-scrub i{transition:transform .24s,background-color .3s}
    .walk-controls[data-summary=true]{animation:walk-rise .55s cubic-bezier(.2,.8,.2,1)}
    .walk-tally span{animation-name:walk-digit}
    @keyframes walk-digit{from{opacity:0;transform:translateY(85%)}to{opacity:1;transform:none}}
  }
  @media(max-width:699px) and (min-height:620px){
    .walk-replay-header,.walk-controls{background:color-mix(in srgb,var(--walk-bg) 96%,transparent);border:1px solid var(--walk-line);border-radius:22px;box-shadow:0 5px 20px #0001;position:relative;z-index:3}
    .walk-replay-header{margin:calc(10px + env(safe-area-inset-top)) 10px -84px;padding:10px;gap:8px;height:74px}
    .walk-replay-header strong{font-size:22px}
    .walk-controls{margin:-10px 10px max(10px,env(safe-area-inset-bottom));padding:10px 14px;gap:5px}
    .walk-controls .walk-note{font-size:10px}
    .walk-replay .maplibregl-ctrl-top-right{top:calc(86px + env(safe-area-inset-top))}
    .walk-replay .walk-3d-status{top:calc(100px + env(safe-area-inset-top))}
    .walk-replay .maplibregl-ctrl-bottom-right,.walk-replay .walk-attribution{bottom:13px}
  }
  @media(max-width:699px) and (min-height:620px){
    .walk-controls[data-summary=false]{grid-template-columns:minmax(0,1fr) auto;gap:1px 6px;padding:7px 12px 9px}
    .walk-controls[data-summary=false]>div:first-child{grid-column:2;grid-row:1}
    .walk-controls[data-summary=false]>div:first-child span{display:none}
    .walk-controls[data-summary=false]>div:first-child button{width:44px!important}
    .walk-controls[data-summary=false]>div:nth-child(3){grid-column:1;grid-row:1;min-width:0}
    .walk-controls[data-summary=false]>div:nth-child(3)>div{min-width:0}
    .walk-controls[data-summary=false]>div:nth-child(3) strong{font-size:13px;display:block;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
    .walk-controls[data-summary=false]>p{grid-column:1/-1;grid-row:3;text-align:center;font-size:9px}
    .walk-transport{grid-column:1/-1;grid-row:2;gap:8px}
    .walk-controls .walk-round{font-size:13px}
  }
  @media(min-width:700px){.walk-replay-header{padding:22px 28px}.walk-controls{padding:22px 28px}.walk-replay-header strong{font-size:32px}}
  `}</style>
  );
  if (actualCount && !walk)
    return (
      <section
        className="expense-walk expense-walk-card walk-card-info"
        style={variables}
        aria-label="Expense map"
      >
        {style}
        <h3>Your expenses, on the map</h3>
        <p>
          No locations saved for {date}. Choose Add location below a transaction
          to put it on the map.
        </p>
      </section>
    );
  return (
    <>
      <section
        className="expense-walk expense-walk-card"
        style={variables}
        aria-label={walk ? "Expense map" : "Expense map demo"}
      >
        {style}
        <PreviewMap walk={walk} date={date} progress={1} preview />
        <div className="walk-card-info">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <h3>Your expenses, on the map</h3>
            <MapPin size={20} />
          </div>
          <span className="walk-demo-tag">
            {walk ? "SAVED EXPENSES" : "FICTIONAL DEMO - MANILA, PHILIPPINES"} -{" "}
            {date}
          </span>
          <strong className="walk-card-total">{money(total)}</strong>
          <p>
            {walk
              ? walk.payments.length +
                " of " +
                actualCount +
                " expenses mapped. Total includes only mapped purchases."
              : "To map your own spending, select Add transaction and save an expense with a location. For existing expenses, select Add location under Transactions."}
          </p>
          <button className="walk-primary" onClick={start}>
            <span>
              {walk ? "Replay expenses on the map" : "Replay Manila demo"}
            </span>
            <ArrowRight size={18} />
          </button>
        </div>
      </section>
      <Modal
        visible={opened}
        transparent={false}
        animationType={reduced ? "none" : "fade"}
        onRequestClose={close}
      >
        <div
          className="expense-walk"
          style={{ ...variables, height: "100%", overflow: "hidden" }}
        >
          {style}
          <div
            className="walk-replay"
            role="dialog"
            aria-modal="true"
            aria-label="Expense map replay"
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
            }}
          >
            <header className="walk-replay-header">
              <button
                ref={back}
                className="walk-round"
                aria-label="Close expense map"
                onClick={close}
              >
                <ArrowLeft size={19} />
              </button>
              <div style={{ flex: 1 }}>
                <small>
                  {date}
                  {walk ? "" : " - Manila"}
                </small>
                <strong>
                  {progress >= 1 ? "Your day, mapped." : frame.time}
                </strong>
              </div>
              <div style={{ textAlign: "right" }}>
                <small>{walk ? "Mapped spending" : "Demo spending"}</small>
                <strong
                  className="walk-tally"
                  style={{
                    overflow: "hidden",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {money(displayed)
                    .split("")
                    .map((digit, i, chars) => (
                      <span
                        key={chars.length - i + "-" + digit}
                        style={{
                          display: "inline-block",
                          animationDelay: i * 18 + "ms",
                        }}
                      >
                        {digit}
                      </span>
                    ))}
                </strong>
              </div>
            </header>
            <div
              style={{
                position: "relative",
                flex: 1,
                minHeight: 170,
                overflow: "hidden",
              }}
            >
              {opened && !unavailable3D && (
                <Suspense
                  fallback={
                    <div
                      hidden={!threeD}
                      className="expense-walk-map"
                      role="status"
                    >
                      Loading 3D map…
                    </div>
                  }
                >
                  <ExpenseMap3D
                    active={threeD}
                    draw={draw}
                    clock={clock}
                    walk={walk}
                    date={date}
                    reduced={reduced}
                    onUnavailable={() => {
                      setUnavailable3D(true);
                      setThreeD(false);
                    }}
                  />
                </Suspense>
              )}
              {opened && !threeD && (
                <PreviewMap
                  walk={walk}
                  date={date}
                  progress={current?.progress ?? 0}
                  shown={cue.count}
                  expanded={cue.expanded}
                  finished={cue.done}
                  draw={flatDraw}
                  clock={clock}
                />
              )}
            </div>
            <footer className="walk-controls" data-summary={cue.done}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <span className="walk-note">
                  {unavailable3D
                    ? "3D unavailable on this device · showing 2D"
                    : threeD
                      ? "Rotate with right-drag or a two-finger twist"
                      : "2D route overview"}
                </span>
                <button
                  className="walk-round"
                  style={{ width: 64, borderRadius: 12 }}
                  aria-label={threeD ? "Switch to 2D map" : "Switch to 3D map"}
                  onClick={() => {
                    setThreeD((value) => !value);
                    setUnavailable3D(false);
                  }}
                >
                  {threeD ? "2D" : "3D"}
                </button>
              </div>
              <p className="walk-note">
                {walk
                  ? "Saved stops in purchase order. No travel path recorded."
                  : "Fictional payments and route - not your saved expenses"}
              </p>
              {progress >= 1 ? (
                <>
                  <strong>
                    {payments.length}{" "}
                    {payments.length === 1 ? "payment" : "payments"} · biggest
                    purchases marked above
                  </strong>
                  <div className="walk-breakdown">
                    {categories.map(([category, amount]) => (
                      <i
                        key={category}
                        style={{
                          flex: amount,
                          background: colors[category] ?? "#53529c",
                        }}
                      />
                    ))}
                  </div>
                  {categories.map(([category, amount]) => (
                    <div className="walk-summary-row" key={category}>
                      <span>
                        <i
                          className="walk-category-dot"
                          style={{
                            background: colors[category] ?? "#53529c",
                          }}
                        />
                        {category}
                      </span>
                      <strong>{money(amount)}</strong>
                    </div>
                  ))}
                  <button
                    className="walk-primary"
                    onClick={() => {
                      setProgress(0);
                      setPlaying(true);
                    }}
                  >
                    <span>Replay this day</span>
                    <RotateCcw size={18} />
                  </button>
                </>
              ) : (
                <>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <div>
                      <strong>
                        {current?.merchant ?? "A day waiting to unfold"}
                      </strong>
                      <p className="walk-note">
                        {current
                          ? `${current.category} · ${money(current.cents)}`
                          : "Press play or drag the timeline"}
                      </p>
                    </div>
                    <button
                      className="walk-round"
                      aria-label="Change playback speed"
                      onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
                    >
                      {speed}×
                    </button>
                  </div>
                  <div className="walk-transport">
                    <button
                      className="walk-round"
                      aria-label={
                        playing ? "Pause expense replay" : "Play expense replay"
                      }
                      onClick={() => setPlaying((p) => !p)}
                    >
                      {playing ? <Pause size={18} /> : <Play size={18} />}
                    </button>
                    <label>
                      <div className="walk-scrub">
                        {payments.map((p, i) => (
                          <i
                            key={p.id}
                            data-current={i === cue.index && cue.expanded}
                            style={{
                              left:
                                replayCue(
                                  (i + 0.5) / payments.length,
                                  payments,
                                  !!walk,
                                ).marker *
                                  100 +
                                "%",
                              background:
                                i < cue.count
                                  ? (colors[p.category] ?? "#53529c")
                                  : t.muted,
                            }}
                          />
                        ))}
                        <input
                          aria-label="Expense replay timeline"
                          type="range"
                          min="0"
                          max="1"
                          step="0.001"
                          value={progress}
                          onPointerDown={() => {
                            resume.current = playing;
                            setPlaying(false);
                          }}
                          onPointerUp={() => {
                            setPlaying(resume.current);
                            resume.current = false;
                          }}
                          onChange={(e) => setProgress(Number(e.target.value))}
                        />
                      </div>
                      <span className="walk-time-labels">
                        <span>{walk?.start ?? "09:15"}</span>
                        <span>{walk?.end ?? "20:40"}</span>
                      </span>
                    </label>
                    <button
                      className="walk-round"
                      aria-label="Skip to expense summary"
                      onClick={() => {
                        setPlaying(false);
                        setProgress(1);
                      }}
                    >
                      <SkipForward size={18} />
                    </button>
                  </div>
                </>
              )}
            </footer>
          </div>
        </div>
      </Modal>
    </>
  );
}
