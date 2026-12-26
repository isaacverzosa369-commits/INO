import React, { useState, useRef, useEffect } from "react";
import { Text, View, Platform } from "react-native";
import { type PurchasePin, validPin } from "./domain";
import { Button, Field, styles, type Theme } from "./ui";
import DateTimeField from "./DateTimeField";

export function parsePin(input: string, time: string) {
  if (!input.trim()) return undefined;
  const parts = input.split(",").map((x) => x.trim());
  const pin = { lat: Number(parts[0]), lon: Number(parts[1]), time };
  if (parts.length !== 2 || parts.some((v) => !v) || !validPin(pin))
    throw Error("Enter latitude, longitude and a valid purchase time.");
  return pin;
}
export function manilaTime() {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Manila",
    hourCycle: "h23",
  }).format(new Date());
}
export function PurchaseLocation({
  t,
  value,
  setValue,
  time,
  setTime,
  setLocating,
}: {
  setLocating: (active: boolean) => void;
  t: Theme;
  value: string;
  setValue: (v: string) => void;
  time: string;
  setTime: (v: string) => void;
}) {
  const [status, setStatus] = useState("");
  type Fix = { point: string; accuracy: number };
  const [busy, setBusy] = useState(false);
  const [candidate, setCandidate] = useState<Fix>();
  const stop = useRef<(() => void) | null>(null);
  useEffect(
    () => () => {
      stop.current?.();
    },
    [],
  );
  function reset() {
    stop.current?.();
    setCandidate(undefined);
    setBusy(false);
    setStatus("");
  }
  function accept(fix: Fix) {
    reset();
    setValue(fix.point);
    setStatus(
      "Estimated accuracy: " +
        Math.max(1, Math.ceil(fix.accuracy)) +
        " m. Verify the purchase location before saving.",
    );
  }
  async function locate() {
    reset();
    setBusy(true);
    setLocating(true);
    const start = Date.now();
    let best: Fix | undefined,
      active = true,
      remove = () => {};
    const timeout = setTimeout(() => finish(), 15000);
    function cancel() {
      active = false;
      clearTimeout(timeout);
      remove();
      stop.current = null;
      setLocating(false);
    }
    stop.current = cancel;
    function finish(
      message = "No fresh location. Check location services and try again outdoors, or paste coordinates.",
    ) {
      if (!active) return;
      cancel();
      setBusy(false);
      if (!best) {
        setStatus(message);
        return;
      }
      if (best.accuracy <= 10) {
        accept(best);
        return;
      }
      setCandidate(best);
      setStatus(
        "Approximate location only. Estimated accuracy: " +
          Math.ceil(best.accuracy) +
          " m. Retry for a closer reading or confirm this estimate.",
      );
    }
    function sample({
      coords,
      timestamp,
    }: {
      coords: { latitude: number; longitude: number; accuracy: number | null };
      timestamp: number;
    }) {
      const { latitude, longitude, accuracy } = coords;
      if (
        !active ||
        !Number.isFinite(timestamp) ||
        timestamp < start - 1000 ||
        accuracy === null ||
        !Number.isFinite(accuracy) ||
        accuracy < 0 ||
        (best && accuracy >= best.accuracy) ||
        !validPin({ lat: latitude, lon: longitude, time: "00:00" })
      )
        return;
      best = {
        point: latitude.toFixed(6) + ", " + longitude.toFixed(6),
        accuracy,
      };
      if (accuracy <= 10) finish();
      else
        setStatus(
          "Best estimate so far: " +
            Math.ceil(accuracy) +
            " m. Checking for a closer reading...",
        );
    }
    const denied =
      "Location permission denied. Allow precise location in settings or paste coordinates.";
    try {
      if (Platform.OS === "web") {
        if (!window.isSecureContext || !navigator.geolocation)
          return finish(
            "Use HTTPS or localhost for device location, or paste coordinates.",
          );
        const id = navigator.geolocation.watchPosition(
          sample,
          (e) => {
            if (e.code === 1) finish(denied);
            else if (e.code === 3) finish();
          },
          { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 },
        );
        remove = () => navigator.geolocation.clearWatch(id);
      } else {
        const gps = await import("expo-location");
        if (!active) return;
        const permission = await gps.requestForegroundPermissionsAsync();
        if (!active) return;
        if (!permission.granted) return finish(denied);
        const subscription = await gps.watchPositionAsync(
          {
            accuracy: gps.Accuracy.Highest,
            distanceInterval: 0,
            timeInterval: 1000,
          },
          sample,
          () => finish(),
        );
        remove = () => subscription.remove();
      }
      if (!active) remove();
    } catch {
      finish();
    }
  }
  return (
    <View style={{ gap: 10, marginVertical: 14 }}>
      <Text style={styles(t).body}>Expense map (optional)</Text>
      <Text style={styles(t).small}>
        Save one location with this expense, including in synced data and
        backups. For an earlier purchase, paste coordinates from your map and
        adjust the time.
      </Text>
      <Button t={t} kind="outline" onPress={busy ? reset : locate}>
        {busy ? "Cancel location search" : "Use current location"}
      </Button>
      {!!candidate && (
        <Button t={t} kind="outline" onPress={() => accept(candidate)}>
          Use approximate location
        </Button>
      )}
      {!!status && <Text style={styles(t).small}>{status}</Text>}
      <Field
        t={t}
        label="Latitude, longitude"
        placeholder="14.59950, 120.98420"
        value={value}
        onChange={(v) => {
          reset();
          setValue(v);
          setStatus("");
        }}
      />
      {!!value && (
        <>
          <DateTimeField
            t={t}
            mode="time"
            label="Purchase time (Manila)"
            value={time}
            onChange={setTime}
          />
          <Button
            t={t}
            kind="quiet"
            onPress={() => {
              reset();
              setValue("");
              setStatus("");
            }}
          >
            Remove location
          </Button>
        </>
      )}
    </View>
  );
}
