import type { Data } from "./domain.ts";
export function sameWorkspace(a: Data, b: Data): boolean {
  const normalize = (value: any): any =>
    Array.isArray(value)
      ? (value.every(
          (x) => x && typeof x === "object" && typeof x.id === "string",
        )
          ? [...value].sort((x, y) => x.id.localeCompare(y.id))
          : value
        ).map(normalize)
      : value && typeof value === "object"
        ? Object.fromEntries(
            Object.keys(value)
              .filter((k) => k !== "_sync")
              .sort()
              .map((k) => [k, normalize(value[k])]),
          )
        : value;
  return JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));
}
export function syncDecision(
  local: Data,
  remote: { revision: number; data: Data | null },
): "upload" | "pull" | "conflict" | "none" {
  const base = local._sync?.revision ?? 0;
  if (local._sync?.dirty) {
    if (remote.revision !== base)
      return remote.data && sameWorkspace(local, remote.data)
        ? "pull"
        : "conflict";
    return "upload";
  }
  return remote.data && remote.revision !== base ? "pull" : "none";
}
