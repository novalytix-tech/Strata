import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../services/api';

const DeskCtx = createContext(null);
const SESSION_KEY = 'bathla-desk:session';

export function DeskProvider({ children }) {
  const [db, setDb] = useState(null);
  const [session, setSessionState] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || null; } catch { return null; }
  });
  const [toastMsg, setToastMsg] = useState('');
  const [, tick] = useState(0);

  useEffect(() => { api.bootstrap().then(setDb); }, []);
  // Re-render every minute so SLA countdowns stay live.
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 60e3); return () => clearInterval(t); }, []);

  const setSession = (s) => {
    setSessionState(s);
    try { if (s) sessionStorage.setItem(SESSION_KEY, JSON.stringify(s)); else sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
  };

  const toastTimer = useRef();
  const toast = useCallback((m) => { setToastMsg(m); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToastMsg(''), 2400); }, []);
  const refresh = async () => setDb(await api.bootstrap());

  const value = {
    db, session, setSession, toast, toastMsg,
    async createRequest(p) { const r = await api.createRequest(p); await refresh(); return r; },
    async updateRequest(id, patch, by) { const r = await api.updateRequest(id, patch, by); await refresh(); return r; },
    async updateAlert(id, s) { await api.updateAlert(id, s); await refresh(); },
    async updateHousehold(id, p) { await api.updateHousehold(id, p); await refresh(); },
    async reset() { setDb(await api.reset()); },
  };
  return <DeskCtx.Provider value={value}>{children}</DeskCtx.Provider>;
}

export const useDesk = () => useContext(DeskCtx);
