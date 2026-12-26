import { money } from "./ui";
import React, { useEffect, useRef, useState } from "react";
import {
  Map,
  Marker,
  NavigationControl,
  setWorkerUrl,
  getVersion,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  type PurchaseWalk,
  walkPosition,
  expenseWalkPayments,
  expenseWalkRoute,
} from "./expenseWalk";

type Props = {
  active: boolean;
  walk: PurchaseWalk;
  date: string;
  draw: React.RefObject<((progress: number) => void) | null>;
  clock: React.RefObject<number>;
  reduced: boolean;
  onUnavailable: () => void;
};
const demoRoute = expenseWalkRoute.map(
  ([lat, lon]) => [lon, lat] as [number, number],
);
const routeData = (coordinates: number[][]) => ({
  type: "Feature" as const,
  properties: {},
  geometry: { type: "LineString" as const, coordinates },
});
const categoryColors: Record<string, string> = {
  "Food & drink": "#945d35",
  Shopping: "#53529c",
  Leisure: "#397368",
};

export default function ExpenseMap3D(props: Props) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const live = useRef(props);
  live.current = props;
  const follow = useRef(true);
  const completed = useRef(false);
  const update = useRef<() => void>(() => {});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [following, setFollowing] = useState(true);

  useEffect(() => {
    if (!container.current) return;
    setWorkerUrl(`/maplibre-worker.js?v=${getVersion()}`);
    const { draw, clock, walk } = props;
    const mobile =
      window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 800;
    const initialPitch = mobile ? 48 : 58;
    completed.current = false;
    follow.current = true;
    setFollowing(true);
    let cameraRequest = 0;
    let previousPoint = -1;
    let target: [number, number] = [0, 0];
    let lastCamera = 0;
    let slowFrames = 0;
    let lightweight = false;
    let followPitch = initialPitch,
      followZoom = 16.1;
    // Time-based damping keeps corners continuous across refresh rates.
    const track = (now: number) => {
      cameraRequest = 0;
      if (
        !live.current.active ||
        !follow.current ||
        completed.current ||
        live.current.reduced
      )
        return;
      const dt = Math.min(64, Math.max(0, now - lastCamera));
      lastCamera = now;
      // Drop the extra resolution only after sustained frame pressure.
      if (mobile && !lightweight) {
        slowFrames = dt > 32 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (slowFrames >= 12) {
          lightweight = true;
          if (map.getPixelRatio() > 1) map.setPixelRatio(1);
        }
      }
      const center = map.getCenter();
      const alpha = 1 - Math.exp(-dt / 105);
      const dx = target[0] - center.lng,
        dy = target[1] - center.lat;
      const settled =
        Math.abs(dx) + Math.abs(dy) < 0.000001 &&
        Math.abs(map.getZoom() - followZoom) < 0.001 &&
        Math.abs(map.getPitch() - followPitch) < 0.01;
      const smooth = (a: number, b: number) =>
        settled ? b : a + (b - a) * alpha;
      map.jumpTo({
        center: settled
          ? target
          : [center.lng + dx * alpha, center.lat + dy * alpha],
        zoom: smooth(map.getZoom(), followZoom),
        pitch: smooth(map.getPitch(), followPitch),
      });
      if (!settled) cameraRequest = requestAnimationFrame(track);
    };
    const route =
      walk?.route.map(([lat, lon]): [number, number] => [lon, lat]) ??
      demoRoute;
    let map: Map;
    try {
      map = new Map({
        container: container.current,
        style: "https://tiles.openfreemap.org/styles/positron",
        center: route[0],
        zoom: 16.1,
        pitch: initialPitch,
        bearing: -25,
        bearingSnap: 0,
        dragRotate: { around: "center", movement: "linear" },
        touchZoomRotate: { around: "center" },
        maxPitch: 70,
        maxZoom: 19,
        minZoom: 0,
        attributionControl: { compact: true },
        pixelRatio: mobile
          ? Math.min(window.devicePixelRatio, 1.25)
          : undefined,
        canvasContextAttributes: { antialias: !mobile },
        fadeDuration: mobile ? 0 : 200,
        transformStyle: (_previous, style) =>
          mobile
            ? {
                ...style,
                layers: style.layers.filter((layer) =>
                  layer.type === "symbol"
                    ? layer.id === "highway-name-major" ||
                      layer.id === "label_city"
                    : !/^(aeroway|boundary|railway.*dashline|highway_.*casing)/.test(
                        layer.id,
                      ),
                ),
              }
            : style,
      });
    } catch {
      live.current.onUnavailable();
      return;
    }
    mapRef.current = map;
    const markers = new globalThis.Map<number, Marker>();
    const walkerElement = document.createElement("div");
    walkerElement.className = "walk-3d-person";
    walkerElement.setAttribute("aria-label", "Replay position");
    walkerElement.innerHTML =
      '<svg width="22" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13" cy="4" r="2"/><path d="m7 21 3-7 3 3v4M7 12l3-5 4 1 3 4h3M10 7v7"/></svg>';
    const walker = new Marker({
      element: walkerElement,
      subpixelPositioning: true,
    }).setLngLat(route[0]);
    const overview = () => {
      const longitudes = route.map((p) => p[0]),
        latitudes = route.map((p) => p[1]);
      map.fitBounds(
        [
          [Math.min(...longitudes), Math.min(...latitudes)],
          [Math.max(...longitudes), Math.max(...latitudes)],
        ],
        {
          maxZoom: 16.6,
          padding: { top: 70, bottom: 65, left: 55, right: 55 },
          pitch: 42,
          bearing: map.getBearing(),
          duration: live.current.reduced ? 0 : 1100,
        },
      );
    };
    map.addControl(
      new NavigationControl({
        showCompass: true,
        showZoom: true,
        visualizePitch: true,
      }),
      "top-right",
    );
    const observer = new ResizeObserver(() => map.resize());
    observer.observe(container.current);
    // A two-finger twist can also emit a drag as its midpoint shifts.
    map.on("dragstart", ({ originalEvent }) => {
      if (
        !originalEvent ||
        ("touches" in originalEvent && originalEvent.touches.length > 1) ||
        ("buttons" in originalEvent && originalEvent.buttons & 2)
      )
        return;
      previousPoint = -1;
      follow.current = false;
      setFollowing(false);
    });
    const keepTracking = () => {
      // A gesture interrupts MapLibre's flight between recorded purchases.
      if (
        walk &&
        previousPoint > 0 &&
        follow.current &&
        !completed.current &&
        !live.current.reduced &&
        !cameraRequest
      ) {
        lastCamera = performance.now();
        cameraRequest = requestAnimationFrame(track);
      }
    };
    map.on("rotate", ({ originalEvent }) => {
      if (originalEvent) keepTracking();
    });
    map.on("pitch", ({ originalEvent }) => {
      if (originalEvent) {
        followPitch = map.getPitch();
        keepTracking();
      }
    });
    map.on("zoom", ({ originalEvent }) => {
      if (originalEvent) {
        followZoom = map.getZoom();
        keepTracking();
      }
    });
    map.on("webglcontextlost", () =>
      setError("3D graphics were interrupted. Switch to 2D to continue."),
    );
    map.on("error", () =>
      setError(
        "Some map data could not load. Check your connection or use 2D.",
      ),
    );
    map.on("load", () => {
      setLoading(false);
      setError("");
      const layers = map.getStyle().layers;
      const label = layers.find((layer) => layer.type === "symbol")?.id;
      map.addLayer(
        {
          id: "ino-3d-buildings",
          source: "openmaptiles",
          "source-layer": "building",
          type: "fill-extrusion",
          minzoom: 14,
          filter: ["!=", ["get", "hide_3d"], true],
          paint: {
            "fill-extrusion-color": "#d4ccbe",
            "fill-extrusion-height": ["coalesce", ["get", "render_height"], 8],
            "fill-extrusion-base": [
              "coalesce",
              ["get", "render_min_height"],
              0,
            ],
            "fill-extrusion-opacity": mobile ? 1 : 0.94,
          },
        },
        label,
      );
      if (!walk) {
        // Upload the route once. Move the color boundary instead of rebuilding vector tiles.
        map.addSource("ino-route", {
          type: "geojson",
          lineMetrics: true,
          tolerance: 0,
          data: routeData(route),
        });
        map.addLayer({
          id: "ino-route-halo",
          type: "line",
          source: "ino-route",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": "#ffffff99", "line-width": 7 },
        });
        map.addLayer({
          id: "ino-route",
          type: "line",
          source: "ino-route",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-gradient": [
              "step",
              ["line-progress"],
              "#53529c",
              0,
              "#53529c44",
            ],
            "line-width": 4,
          },
        });
        walker.addTo(map);
      }
      let lastPaint = -Infinity,
        lastProgress = -1,
        lastCount = -1,
        summary = false;
      const all = walk?.payments ?? expenseWalkPayments(live.current.date);
      const largest = [...all]
        .sort((a, b) => b.cents - a.cents)
        .slice(0, 3)
        .map((p) => p.id);
      const paint = (progress: number) => {
        if (!live.current.active) return;
        const { reduced } = live.current;
        const now = performance.now();
        if (
          walk &&
          progress < 1 &&
          previousPoint === Math.floor(progress * walk.payments.length) + 1 &&
          !reduced
        )
          return;
        const pos = walk ? null : walkPosition(progress);
        const frame = walk
          ? walk.frame(progress)
          : {
              coordinate: pos!.coordinate,
              payments: all.filter((p) => p.progress <= progress),
            };
        if (
          pos &&
          (now - lastPaint >= (lightweight ? 100 : 50) ||
            progress === 1 ||
            progress === 0 ||
            progress < lastProgress ||
            Math.abs(progress - lastProgress) > 0.01)
        ) {
          lastPaint = now;
          map.setPaintProperty("ino-route", "line-gradient", [
            "step",
            ["line-progress"],
            "#53529c",
            pos.routeFraction,
            "#53529c44",
          ]);
        }
        if (lastCount !== frame.payments.length || summary !== progress >= 1) {
          summary = progress >= 1;
          lastCount = frame.payments.length;
          const visible = new Set(frame.payments.map((p) => p.id));
          for (const [id, marker] of markers)
            if (!visible.has(id)) {
              marker.remove();
              markers.delete(id);
            }
          for (const payment of frame.payments) {
            let marker = markers.get(payment.id);
            if (!marker) {
              const el = document.createElement("div");
              el.className = "walk-3d-payment";
              marker = new Marker({
                element: el,
                anchor: "bottom",
                offset: [0, -10],
              })
                .setLngLat(route[payment.index])
                .addTo(map);
              markers.set(payment.id, marker);
            }
            const el = marker.getElement();
            const expanded =
              progress >= 1
                ? largest.includes(payment.id)
                : payment.id === frame.payments.at(-1)?.id;
            // Payment labels are assigned as text, never interpreted as markup.
            el.replaceChildren();
            const dot = document.createElement("span");
            dot.className = "walk-3d-dot";
            dot.style.background =
              categoryColors[payment.category] ?? "#53529c";
            el.append(dot);
            if (expanded) {
              const text = document.createElement("span");
              const amount = document.createElement("strong");
              amount.textContent = money(payment.cents);
              text.append(amount);
              if (progress < 1) {
                const name = document.createElement("small");
                name.textContent = payment.merchant;
                text.append(name);
              }
              el.append(text);
            }
            el.setAttribute(
              "aria-label",
              `${payment.merchant}, ${money(payment.cents)}`,
            );
          }
        }
        if (!walk) walker.setLngLat([frame.coordinate[1], frame.coordinate[0]]);
        walkerElement.style.display = walk || progress >= 1 ? "none" : "flex";
        if (progress >= 1) {
          if (!completed.current || previousPoint === -1) {
            cancelAnimationFrame(cameraRequest);
            cameraRequest = 0;
            overview();
          }
          previousPoint = -2;
          completed.current = true;
        } else {
          if (completed.current) {
            completed.current = false;
            follow.current = true;
            setFollowing(true);
          }
          if (follow.current && !reduced) {
            target = [frame.coordinate[1], frame.coordinate[0]];
            const point = frame.payments.length;
            if (walk) {
              if (point !== previousPoint) {
                cancelAnimationFrame(cameraRequest);
                cameraRequest = 0;
                map.flyTo({
                  center: target,
                  zoom: followZoom,
                  pitch: followPitch,
                  duration:
                    previousPoint === -1
                      ? 600
                      : Math.min(1150, 10000 / walk.payments.length),
                });
              }
            } else if (!cameraRequest) {
              lastCamera = now;
              cameraRequest = requestAnimationFrame(track);
            }
            previousPoint = point;
          } else if (reduced && previousPoint === -1) {
            overview();
            previousPoint = 0;
          }
        }
        lastProgress = progress;
      };
      draw.current = paint;
      update.current = () => paint(clock.current);
      update.current();
    });
    return () => {
      cancelAnimationFrame(cameraRequest);
      draw.current = null;
      observer.disconnect();
      update.current = () => {};
      walker.remove();
      markers.forEach((marker) => marker.remove());
      map.remove();
      mapRef.current = null;
    };
  }, [props.walk]);
  useEffect(() => {
    if (props.active) update.current();
    else mapRef.current?.stop();
  }, [props.date, props.reduced, props.active]);

  return (
    <div
      className="expense-walk-map walk-map-3d"
      style={{
        height: "100%",
        position: "absolute",
        inset: 0,
        visibility: props.active ? "visible" : "hidden",
      }}
      aria-hidden={!props.active}
      data-testid="expense-map-3d"
      aria-label="3D expense map with buildings"
    >
      <style>{`
      .walk-map-3d{min-height:0;contain:strict}.walk-3d-canvas{position:absolute;inset:0}
      .walk-3d-person{width:42px;height:42px;border:3px solid white;border-radius:50%;background:#53529c;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 12px #0003}
      .walk-3d-payment{display:flex;align-items:center;gap:7px;background:#fff;color:#222;padding:6px 9px;border-radius:16px;box-shadow:0 3px 12px #0002;font:12px "DM Sans",sans-serif;max-width:180px}.walk-3d-payment strong,.walk-3d-payment small{display:block}.walk-3d-payment small{font-size:10px;margin-top:2px}.walk-3d-dot{display:block;width:10px;height:10px;border-radius:50%;flex-shrink:0}
      .walk-3d-follow{position:absolute;bottom:36px;left:12px;z-index:2;border:1px solid #ddd;border-radius:12px;background:#fff;color:#222;padding:12px;font-size:12px;min-height:44px}
      .walk-3d-status{position:absolute;top:12px;left:12px;right:54px;z-index:2;background:#fffffff0;color:#333;padding:10px;border-radius:12px;font-size:12px}
      .walk-map-3d .maplibregl-ctrl-attrib{font-size:10px}.walk-map-3d .maplibregl-ctrl button{min-height:32px}
    `}</style>
      <div ref={container} className="walk-3d-canvas" />
      {loading && (
        <div className="walk-3d-status" role="status">
          Loading 3D buildings…
        </div>
      )}
      {error && (
        <div className="walk-3d-status" role="status">
          {error}
        </div>
      )}
      {!following && (
        <button
          className="walk-3d-follow"
          onClick={() => {
            follow.current = true;
            setFollowing(true);
            update.current();
          }}
        >
          Follow replay
        </button>
      )}
    </div>
  );
}
