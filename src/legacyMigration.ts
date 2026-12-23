// These are the only runtime references to the retired name. They read old
// records once; all current storage and links use INO identifiers.
import type { SQLiteDatabase } from "expo-sqlite";

const retiredName = "clockfolio";
export const isRetiredCache = (name: string) =>
  name.startsWith(`${retiredName}-`);

export function migrateLocalSession() {
  const previous = `${retiredName}-local-workspace`;
  if (sessionStorage.getItem("ino-local-workspace") === null) {
    const value = sessionStorage.getItem(previous);
    if (value !== null) sessionStorage.setItem("ino-local-workspace", value);
  }
  sessionStorage.removeItem(previous);
}

export async function migrateBrowserRecords(target: IDBDatabase) {
  const marker = "migration:ino-v1";
  const marked = await new Promise<boolean>((resolve, reject) => {
    const request = target
      .transaction("state")
      .objectStore("state")
      .get(marker);
    request.onsuccess = () => resolve(request.result === true);
    request.onerror = () => reject(request.error);
  });
  if (marked) return;
  let old: IDBDatabase | undefined;
  try {
    old = await new Promise<IDBDatabase | undefined>((resolve, reject) => {
      const request = indexedDB.open(retiredName);
      let absent = false;
      request.onupgradeneeded = () => {
        absent = true;
        request.transaction?.abort();
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () =>
        absent ? resolve(undefined) : reject(request.error);
    });
    const entries: Array<{ key: IDBValidKey; value: unknown }> = [];
    if (old?.objectStoreNames.contains("state")) {
      await new Promise<void>((resolve, reject) => {
        const tx = old!.transaction("state");
        const request = tx.objectStore("state").openCursor();
        request.onsuccess = () => {
          const cursor = request.result;
          if (cursor) {
            entries.push({ key: cursor.key, value: cursor.value });
            cursor.continue();
          }
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    }
    await new Promise<void>((resolve, reject) => {
      const tx = target.transaction("state", "readwrite");
      const store = tx.objectStore("state");
      const check = store.get(marker);
      check.onsuccess = () => {
        if (check.result === true) return;
        for (const entry of entries) {
          const exists = store.getKey(entry.key);
          exists.onsuccess = () => {
            if (exists.result === undefined) store.put(entry.value, entry.key);
          };
        }
        store.put(true, marker);
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    old?.close();
  }
}

export async function migrateNativeRecords(
  target: SQLiteDatabase,
  openDatabaseAsync: (name: string) => Promise<SQLiteDatabase>,
) {
  await target.execAsync(
    "CREATE TABLE IF NOT EXISTS app_migrations(name TEXT PRIMARY KEY);",
  );
  if (
    await target.getFirstAsync(
      "SELECT name FROM app_migrations WHERE name=?",
      "ino-v1",
    )
  )
    return;
  const old = await openDatabaseAsync(`${retiredName}.db`);
  try {
    const tables = await old.getAllAsync<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type='table'",
    );
    const records = tables.some((t) => t.name === "workspaces")
      ? await old.getAllAsync<{ scope: string; payload: string }>(
          "SELECT scope,payload FROM workspaces",
        )
      : [];
    const guest = tables.some((t) => t.name === "app_state")
      ? await old.getFirstAsync<{ payload: string }>(
          "SELECT payload FROM app_state WHERE id=1",
        )
      : null;
    await target.withExclusiveTransactionAsync(async (tx) => {
      for (const row of records)
        await tx.runAsync(
          "INSERT OR IGNORE INTO workspaces(scope,payload) VALUES(?,?)",
          row.scope,
          row.payload,
        );
      if (guest)
        await tx.runAsync(
          "INSERT OR IGNORE INTO app_state(id,payload) VALUES(1,?)",
          guest.payload,
        );
      await tx.runAsync(
        "INSERT OR IGNORE INTO app_migrations(name) VALUES(?)",
        "ino-v1",
      );
    });
  } finally {
    await old.closeAsync();
  }
}
