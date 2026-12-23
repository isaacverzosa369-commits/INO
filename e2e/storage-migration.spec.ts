import { test, expect } from "@playwright/test";
import { initialData } from "../src/domain";

test("previous workspaces migrate once to INO without replacing current data", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(async (data) => {
    const old = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("clockfolio", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("state");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = old.transaction("state", "readwrite");
      const store = tx.objectStore("state");
      store.put(
        JSON.stringify({
          ...data,
          settings: { ...data.settings, name: "Migrated Intern" },
        }),
        "data",
      );
      store.put(4, "revision");
      store.put(
        JSON.stringify({
          ...data,
          settings: { ...data.settings, name: "Account owner" },
        }),
        "data:account-one",
      );
      store.put(8, "revision:account-one");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    old.close();
    sessionStorage.setItem("clockfolio-local-workspace", "true");
  }, initialData);
  await page.goto("/web");
  await expect(page.getByText("Your internship, in focus.")).toBeVisible();
  const inspect = () =>
    page.evaluate(async () => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const r = indexedDB.open("ino", 1);
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      });
      const read = async (key: string) =>
        new Promise<any>((resolve, reject) => {
          const r = db.transaction("state").objectStore("state").get(key);
          r.onsuccess = () => resolve(r.result);
          r.onerror = () => reject(r.error);
        });
      const result = {
        guest: JSON.parse(await read("data")).settings.name,
        revision: await read("revision"),
        account: JSON.parse(await read("data:account-one")).settings.name,
        accountRevision: await read("revision:account-one"),
        marker: await read("migration:ino-v1"),
        session: sessionStorage.getItem("ino-local-workspace"),
        oldSession: sessionStorage.getItem("clockfolio-local-workspace"),
      };
      db.close();
      return result;
    });
  await expect.poll(inspect).toEqual({
    guest: "Migrated Intern",
    revision: 4,
    account: "Account owner",
    accountRevision: 8,
    marker: true,
    session: "true",
    oldSession: null,
  });
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve) => {
      const r = indexedDB.open("ino", 1);
      r.onsuccess = () => resolve(r.result);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("state", "readwrite"),
        store = tx.objectStore("state"),
        r = store.get("data");
      r.onsuccess = () => {
        const data = JSON.parse(r.result);
        data.settings.name = "Current INO Intern";
        store.put(JSON.stringify(data), "data");
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  });
  await page.reload();
  await expect
    .poll(async () => (await inspect()).guest)
    .toBe("Current INO Intern");
});
