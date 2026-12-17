import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { STORAGE_KEY, SCHEMA_VERSION, defaultState, defaultSettings, emptyEntry } from './schema';
import { dayKey } from '../lib/date';

const Ctx = createContext(null);

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...s,
      settings: { ...defaultSettings, ...(s.settings || {}) },
      version: SCHEMA_VERSION,
    };
  } catch {
    return defaultState();
  }
}

export function AppProvider({ children }) {
  const [state, setState] = useState(load);
  // 導覽狀態（不寫入 localStorage）
  const [nav, setNav] = useState({ tab: 'home', payload: null, nonce: 0 });
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('localStorage 寫入失敗', e);
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', state.settings.theme === 'dark');
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) =>
      m.setAttribute('content', state.settings.theme === 'dark' ? '#141413' : '#F6F3EC'),
    );
  }, [state.settings.theme]);

  const go = useCallback((tab, payload = null) => {
    setNav((n) => ({ tab, payload, nonce: n.nonce + 1 }));
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, []);

  const notify = useCallback((message, opts = {}) => {
    clearTimeout(toastTimer.current);
    setToast({ message, tone: opts.tone || 'default', id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), opts.duration || 2600);
  }, []);

  const updateSettings = useCallback((patch) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  }, []);

  const stateRef = useRef(state);
  stateRef.current = state;

  const toggleFavorite = useCallback((item) => {
    const exists = stateRef.current.favorites.some((f) => f.id === item.id);
    setState((s) => ({
      ...s,
      favorites: exists
        ? s.favorites.filter((f) => f.id !== item.id)
        : [{ ...item, savedAt: new Date().toISOString() }, ...s.favorites.filter((f) => f.id !== item.id)],
    }));
    return !exists;
  }, []);

  const saveEntry = useCallback((date, entry) => {
    setState((s) => ({
      ...s,
      entries: { ...s.entries, [date]: { ...entry, date, updatedAt: new Date().toISOString() } },
    }));
  }, []);

  const deleteEntry = useCallback((date) => {
    setState((s) => {
      const entries = { ...s.entries };
      delete entries[date];
      return { ...s, entries };
    });
  }, []);

  const logActivity = useCallback((patch, date = dayKey()) => {
    setState((s) => {
      const cur = s.activity[date] || { read: [], practice: false, sos: [] };
      const next = { ...cur, updatedAt: new Date().toISOString() };
      if (patch.read && !cur.read.includes(patch.read)) next.read = [...cur.read, patch.read];
      if (typeof patch.practice === 'boolean') next.practice = patch.practice;
      if (patch.sos) next.sos = [...cur.sos, patch.sos];
      return { ...s, activity: { ...s.activity, [date]: next } };
    });
  }, []);

  const importData = useCallback((data) => {
    if (!data || typeof data !== 'object' || !data.entries) throw new Error('格式不符');
    setState({
      ...defaultState(),
      ...data,
      settings: { ...defaultSettings, ...(data.settings || {}) },
      version: SCHEMA_VERSION,
    });
  }, []);

  const resetAll = useCallback(() => {
    const theme = state.settings.theme;
    const fresh = defaultState();
    fresh.settings.theme = theme;
    setState(fresh);
  }, [state.settings.theme]);

  const getEntry = useCallback((date) => state.entries[date] || emptyEntry(date), [state.entries]);

  const value = useMemo(
    () => ({
      state, nav, go, toast, notify,
      updateSettings, toggleFavorite, saveEntry, deleteEntry, getEntry, logActivity, importData, resetAll,
    }),
    [state, nav, go, toast, notify, updateSettings, toggleFavorite, saveEntry, deleteEntry, getEntry, logActivity, importData, resetAll],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useApp = () => useContext(Ctx);
