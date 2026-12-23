import { create } from "zustand";
import type { Session } from "@supabase/supabase-js";
import { Data, initialData } from "./domain";
import {
  getStorageScope,
  loadData,
  persistData,
  setStorageScope,
  StorageConflict,
} from "./persistence";
import { cloudConfigured, readRemote, writeRemote, Remote } from "./cloud";
import { sameWorkspace, syncDecision } from "./sync";
export type SyncStatus =
  "local" | "pending" | "syncing" | "synced" | "offline" | "error" | "conflict";
type Store = {
  data: Data;
  ready: boolean;
  saving: boolean;
  error: string;
  session: Session | null;
  syncStatus: SyncStatus;
  syncError: string;
  conflict: Remote | null;
  recovering: boolean;
  initialize: () => Promise<void>;
  selectAccount: (session: Session | null) => Promise<void>;
  update: (fn: (d: Data) => Data) => Promise<void>;
  synchronize: () => Promise<void>;
  resolveConflict: (choice: "cloud" | "device") => Promise<void>;
  importGuest: () => Promise<void>;
};
let queue: Promise<unknown> = Promise.resolve(),
  epoch = 0,
  busy: Promise<void> | null = null;
function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const next = queue.catch(() => {}).then(fn);
  queue = next.catch(() => {});
  return next;
}
export const useStore = create<Store>((set, get) => ({
  data: initialData,
  ready: false,
  saving: false,
  error: "",
  session: null,
  syncStatus: "local",
  syncError: "",
  conflict: null,
  recovering: false,
  initialize: async () => {
    try {
      set({ data: await loadData(), ready: true, error: "" });
    } catch (e) {
      set({ error: String(e) });
    }
  },
  selectAccount: async (session) => {
    const owner = session?.user.id ?? "guest";
    if (owner === getStorageScope() && get().ready) {
      set({ session });
      return;
    }
    epoch++;
    set({
      session,
      ready: false,
      conflict: null,
      syncError: "",
      syncStatus: session ? "pending" : "local",
    });
    await enqueue(async () => {
      setStorageScope(owner);
      try {
        set({ data: await loadData(owner), ready: true, error: "" });
      } catch (e) {
        set({ error: String(e) });
      }
    });
  },
  update: (fn) => {
    const owner = getStorageScope();
    return enqueue(async () => {
      if (owner !== getStorageScope())
        throw new Error("Your account changed. Reopen the editor.");
      set({ saving: true, error: "" });
      try {
        const current = await loadData(owner);
        let next = fn(current);
        if (get().session)
          next = {
            ...next,
            _sync: { revision: current._sync?.revision ?? 0, dirty: true },
          };
        await persistData(next, owner);
        set({
          data: next,
          saving: false,
          ...(get().session && get().syncStatus !== "conflict"
            ? { syncStatus: "pending" as const }
            : {}),
        });
      } catch (e) {
        if (e instanceof StorageConflict) set({ data: await loadData(owner) });
        set({
          error: e instanceof Error ? e.message : String(e),
          saving: false,
        });
        throw e;
      }
    });
  },
  synchronize: () => {
    if (busy) return busy;
    const session = get().session,
      owner = getStorageScope(),
      version = epoch;
    if (!session || !cloudConfigured || get().syncStatus === "conflict")
      return Promise.resolve();
    const current = () => epoch === version && getStorageScope() === owner;
    busy = (async () => {
      set({ syncStatus: "syncing", syncError: "" });
      try {
        const snapshot = await enqueue(() => loadData(owner));
        const remote = await readRemote(session);
        if (!current()) return;
        const decision = syncDecision(snapshot, remote);
        if (decision === "conflict") {
          set({
            conflict: remote,
            syncStatus: "conflict",
            syncError:
              "This device and the cloud both changed. Choose which version to keep in Settings.",
          });
          return;
        }
        if (decision === "upload") {
          const revision = await writeRemote(
            session,
            snapshot,
            snapshot._sync?.revision ?? 0,
          );
          if (!current()) return;
          await enqueue(async () => {
            if (!current()) return;
            const latest = await loadData(owner);
            if ((latest._sync?.revision ?? 0) > revision) return;
            const dirty = !sameWorkspace(latest, snapshot),
              next = { ...latest, _sync: { revision, dirty } };
            await persistData(next, owner);
            set({ data: next, syncStatus: dirty ? "pending" : "synced" });
          });
        } else if (decision === "pull") {
          await enqueue(async () => {
            if (!current()) return;
            const latest = await loadData(owner);
            if (latest._sync?.dirty && !sameWorkspace(latest, remote.data!)) {
              set({
                conflict: remote,
                syncStatus: "conflict",
                syncError:
                  "Local changes were preserved. Resolve the cloud conflict in Settings.",
              });
              return;
            }
            const next = {
              ...remote.data!,
              _sync: { revision: remote.revision, dirty: false },
            };
            await persistData(next, owner);
            set({ data: next, syncStatus: "synced" });
          });
        } else
          set({ syncStatus: get().data._sync?.dirty ? "pending" : "synced" });
      } catch (e) {
        if (current())
          set({
            syncStatus:
              e instanceof StorageConflict
                ? "pending"
                : typeof navigator !== "undefined" && navigator.onLine === false
                  ? "offline"
                  : "error",
            syncError: e instanceof Error ? e.message : String(e),
          });
      } finally {
        busy = null;
      }
    })();
    return busy;
  },
  resolveConflict: async (choice) => {
    const session = get().session,
      owner = getStorageScope(),
      version = epoch,
      conflict = get().conflict;
    if (!session || !conflict) return;
    set({ syncStatus: "syncing" });
    try {
      const local = await enqueue(() => loadData(owner));
      const remote = await readRemote(session);
      if (version !== epoch) return;
      if (choice === "device" && remote.revision !== conflict.revision) {
        set({ conflict: remote });
        throw new Error(
          "The cloud changed again. Review the new version before replacing it.",
        );
      }
      if (choice === "cloud") {
        if (!remote.data) throw new Error("No cloud records are available.");
        await enqueue(async () => {
          if (version !== epoch) return;
          const next = {
            ...remote.data!,
            _sync: { revision: remote.revision, dirty: false },
          };
          const latest = await loadData(owner);
          if (!sameWorkspace(latest, local))
            throw new Error(
              "This device changed while resolving the conflict. Please try again.",
            );
          await persistData(next, owner);
          set({
            data: next,
            conflict: null,
            syncStatus: "synced",
            syncError: "",
          });
        });
      } else {
        const revision = await writeRemote(session, local, remote.revision);
        await enqueue(async () => {
          if (version !== epoch) return;
          const latest = await loadData(owner),
            dirty = !sameWorkspace(latest, local),
            next = { ...latest, _sync: { revision, dirty } };
          await persistData(next, owner);
          set({
            data: next,
            conflict: null,
            syncStatus: dirty ? "pending" : "synced",
            syncError: "",
          });
        });
      }
    } catch (e) {
      set({ syncStatus: "conflict", syncError: String(e) });
    }
  },
  importGuest: async () => {
    if (!get().session) throw new Error("Sign in first.");
    const guest = await loadData("guest");
    if (
      !guest.attendance.length &&
      !guest.journals.length &&
      !guest.transactions.length &&
      !guest.settings.name
    )
      throw new Error("There are no local records to import.");
    await get().update((current) => {
      if (
        current.attendance.length ||
        current.journals.length ||
        current.transactions.length
      )
        throw new Error(
          "This account already has records. Export local records and restore them only if you intend to replace account data.",
        );
      return {
        ...guest,
        _sync: { revision: current._sync?.revision ?? 0, dirty: true },
      };
    });
  },
}));
