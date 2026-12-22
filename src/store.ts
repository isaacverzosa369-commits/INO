import { create } from 'zustand';
import { Data, initialData } from './domain';
import { loadData, persistData } from './persistence';
type Store = { data: Data; ready: boolean; saving: boolean; error: string; initialize: () => Promise<void>; update: (fn: (data: Data) => Data) => Promise<void> };
let queue = Promise.resolve();
export const useStore = create<Store>((set, get) => ({
  data: initialData, ready: false, saving: false, error: '',
  initialize: async () => { try { set({ data: await loadData(), ready: true, error: '' }); } catch (e) { set({ error: String(e) }); } },
  update: (fn) => {
    const task = queue.catch(() => {}).then(async () => {
      set({ saving: true, error: '' });
      try { const next = fn(get().data); await persistData(next); set({ data: next, saving: false }); }
      catch (e) { set({ error: e instanceof Error ? e.message : String(e), saving: false }); throw e; }
    });
    queue = task;
    return task;
  },
}));
