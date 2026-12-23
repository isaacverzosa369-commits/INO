import { Platform } from "react-native";
import { Data, initialData, validateData } from "./domain";
import type { SQLiteDatabase } from "expo-sqlite";
import { migrateBrowserRecords, migrateNativeRecords } from "./legacyMigration";
let scope = "guest";
export const getStorageScope = () => scope;
export const setStorageScope = (next: string) => {
  scope = next;
};
let database: Promise<SQLiteDatabase> | undefined;
const getSQLite = () =>
  (database ??= import("expo-sqlite").then(async ({ openDatabaseAsync }) => {
    const db = await openDatabaseAsync("ino.db");
    await db.execAsync(
      "PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS app_state(id INTEGER PRIMARY KEY,payload TEXT NOT NULL); CREATE TABLE IF NOT EXISTS workspaces(scope TEXT PRIMARY KEY,payload TEXT NOT NULL);",
    );
    await migrateNativeRecords(db, openDatabaseAsync);
    return db;
  }));
let indexed: Promise<IDBDatabase> | undefined;
const getIndexed = () =>
  (indexed ??= new Promise((resolve, reject) => {
    const request = indexedDB.open("ino", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("state");
    request.onsuccess = () => {
      const db = request.result;
      migrateBrowserRecords(db).then(() => resolve(db), reject);
    };
    request.onerror = () => reject(request.error);
  }));
const revisions = new Map<string, number>();
const keyFor = (owner: string) =>
  owner === "guest" ? "data" : `data:${owner}`;
const revisionKey = (owner: string) =>
  owner === "guest" ? "revision" : `revision:${owner}`;
const channel =
  Platform.OS === "web" && typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("ino-changes")
    : null;
export const onStorageChange = (callback: () => void) => {
  if (!channel) return () => {};
  const listener = (event: MessageEvent) => {
    if (event.data === scope) callback();
  };
  channel.addEventListener("message", listener);
  return () => channel.removeEventListener("message", listener);
};
export async function loadData(owner = scope): Promise<Data> {
  let raw: string | undefined;
  if (Platform.OS === "web") {
    const db = await getIndexed();
    const result = await new Promise<{ raw?: string; revision: number }>(
      (resolve, reject) => {
        const tx = db.transaction("state"),
          store = tx.objectStore("state");
        let raw: string | undefined,
          revision = 0;
        const a = store.get(keyFor(owner)),
          b = store.get(revisionKey(owner));
        a.onsuccess = () => (raw = a.result);
        b.onsuccess = () => (revision = b.result ?? 0);
        tx.oncomplete = () => resolve({ raw, revision });
        tx.onerror = () => reject(tx.error);
      },
    );
    raw = result.raw;
    revisions.set(owner, result.revision);
  } else {
    const db = await getSQLite();
    raw = (
      await db.getFirstAsync<{ payload: string }>(
        "SELECT payload FROM workspaces WHERE scope=?",
        owner,
      )
    )?.payload;
    if (!raw && owner === "guest")
      raw = (
        await db.getFirstAsync<{ payload: string }>(
          "SELECT payload FROM app_state WHERE id=1",
        )
      )?.payload;
  }
  if (!raw) return { ...initialData, drafts: {} };
  const parsed = JSON.parse(raw);
  const clean = validateData({
    ...initialData,
    ...parsed,
    settings: { ...initialData.settings, ...parsed.settings },
  });
  return {
    ...clean,
    ...(parsed._sync &&
    Number.isSafeInteger(parsed._sync.revision) &&
    parsed._sync.revision >= 0
      ? {
          _sync: {
            revision: parsed._sync.revision,
            dirty: parsed._sync.dirty === true,
          },
        }
      : {}),
  };
}
export class StorageConflict extends Error {
  constructor() {
    super(
      "Another tab updated your records. The latest version has been loaded. Please try again.",
    );
  }
}
export async function persistData(data: Data, owner = scope) {
  const raw = JSON.stringify(data),
    expected = revisions.get(owner) ?? 0;
  if (Platform.OS === "web") {
    const db = await getIndexed();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("state", "readwrite"),
        store = tx.objectStore("state");
      let conflict = false;
      const request = store.get(revisionKey(owner));
      request.onsuccess = () => {
        if ((request.result ?? 0) !== expected) {
          conflict = true;
          tx.abort();
          return;
        }
        store.put(raw, keyFor(owner));
        store.put(expected + 1, revisionKey(owner));
      };
      tx.oncomplete = () => {
        revisions.set(owner, expected + 1);
        channel?.postMessage(owner);
        resolve();
      };
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(conflict ? new StorageConflict() : tx.error);
    });
  } else {
    const db = await getSQLite();
    await db.runAsync(
      "INSERT INTO workspaces(scope,payload) VALUES(?,?) ON CONFLICT(scope) DO UPDATE SET payload=excluded.payload",
      owner,
      raw,
    );
  }
}
