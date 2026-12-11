import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useDesk } from '../context/DeskContext';
import { api } from '../services/api';
import { OPEN, SCHEME } from '../data/constants';
import { slaOf } from '../lib/utils';
import { Topbar } from '../components/ui';
import Overview from '../components/admin/Overview';
import RequestsTab from '../components/admin/RequestsTab';
import RequestDrawer from '../components/admin/RequestDrawer';
import AlertsTab from '../components/admin/AlertsTab';
import HouseholdsTab from '../components/admin/HouseholdsTab';
import Footer from '../components/Footer';

const TABS = [['overview', 'Overview'], ['requests', 'All requests'], ['alerts', 'WhatsApp alerts'], ['households', 'Households']];

export default function Admin() {
  const { db, session, reset, toast } = useDesk();
  const [tab, setTab] = useState('overview');
  const [drawer, setDrawer] = useState(null);
  useEffect(() => { const k = (e) => e.key === 'Escape' && setDrawer(null); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);

  if (session?.role !== 'admin') return (<><Topbar /><AdminGate /></>);

  const breaches = db.requests.filter((r) => OPEN.includes(r.status) && slaOf(r).state === 'breach').length;
  const queued = db.alerts.filter((a) => a.status === 'Queued').length;
  const r = drawer && db.requests.find((x) => x._id === drawer);

  return (
    <>
      <Topbar />
      <main className="wrap">
        <div className="hh-head" style={{ paddingTop: 32 }}>
          <div><div className="eyebrow">Strata admin console</div><h1 style={{ marginTop: 8 }}>{SCHEME.name} requests</h1></div>
          <button className="sm btn-ghost" onClick={async () => { await reset(); toast('Sample data restored'); }}><RotateCcw size={14} /> Reset demo data</button>
        </div>
        <div className="tabs" role="tablist">
          {TABS.map(([id, l]) => (
            <button key={id} role="tab" aria-selected={tab === id} className="tab" onClick={() => setTab(id)}>
              {l}{id === 'overview' && !!breaches && <span className="cnt">{breaches}</span>}{id === 'alerts' && !!queued && <span className="cnt">{queued}</span>}
              {tab === id && <motion.span layoutId="tab-ink" className="tab-ink" />}
            </button>))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={tab} role="tabpanel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
            {tab === 'overview' && <Overview db={db} onOpen={setDrawer} />}
            {tab === 'requests' && <div style={{ marginTop: 20 }}><RequestsTab db={db} onOpen={setDrawer} /></div>}
            {tab === 'alerts' && <AlertsTab db={db} />}
            {tab === 'households' && <HouseholdsTab db={db} />}
          </motion.div>
        </AnimatePresence>
      </main>
      <AnimatePresence>
        {r && <RequestDrawer key={r._id} r={r} household={db.households.find((h) => h._id === r.lot)} onClose={() => setDrawer(null)} />}
      </AnimatePresence>
    </>
  );
}

function AdminGate() {
  const { setSession } = useDesk();
  const [user, setUser] = useState('');
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  return (
    <main className="wrap gate">
      <motion.form className="panel lift" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        onSubmit={async (e) => { e.preventDefault(); try { setSession(await api.loginAdmin(user, pin)); } catch (x) { setErr(x.message); } }}>
        <div className="eyebrow">Strata team</div><h3 className="ph">Admin login</h3>
        <div className="stack">
          <label className="field"><span className="field-label">Username</span><input value={user} onChange={(e) => setUser(e.target.value)} placeholder="admin" autoFocus /></label>
          <label className="field"><span className="field-label">PIN</span><input type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="Admin PIN" /></label>
          <div className="err">{err}</div>
          <button className="btn-primary" type="submit">Open admin console</button>
          <p className="hint" style={{ margin: 0 }}>Demo: <span className="mono">admin</span> / <span className="mono">8383</span></p>
        </div>
      </motion.form>
    </main>
  );
}
