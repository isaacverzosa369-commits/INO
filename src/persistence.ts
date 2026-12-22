import { Platform } from 'react-native';
import { Data, initialData } from './domain';

let database: Promise<any> | undefined;
const getSQLite = () => database ??= import('expo-sqlite').then(async ({ openDatabaseAsync }) => {
  const db = await openDatabaseAsync('clockfolio.db');
  await db.execAsync('PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS app_state (id INTEGER PRIMARY KEY, payload TEXT NOT NULL);');
  return db;
});
let indexed: Promise<IDBDatabase> | undefined;
const getIndexed = () => indexed ??= new Promise((resolve, reject) => {
  const request = indexedDB.open('clockfolio', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('state');
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
export async function loadData(): Promise<Data> {
  let raw: string | undefined;
  if (Platform.OS === 'web') {
    const db = await getIndexed();
    raw = await new Promise((resolve, reject) => { const r = db.transaction('state').objectStore('state').get('data'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  } else {
    const db = await getSQLite();
    raw = (await db.getFirstAsync('SELECT payload FROM app_state WHERE id = 1'))?.payload;
  }
  if (!raw) return initialData;
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed.attendance) || !Array.isArray(parsed.journals) || !Array.isArray(parsed.transactions)) throw new Error('Saved data could not be read. Export your browser or device storage before resetting.');
  return { ...initialData, ...parsed, settings: { ...initialData.settings, ...parsed.settings } };
}
export async function persistData(data: Data) {
  const raw = JSON.stringify(data);
  if (Platform.OS === 'web') {
    const db = await getIndexed();
    await new Promise<void>((resolve, reject) => { const tx = db.transaction('state', 'readwrite'); tx.objectStore('state').put(raw, 'data'); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
  } else {
    const db = await getSQLite();
    await db.runAsync('INSERT INTO app_state (id, payload) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload', raw);
  }
}
