import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bug, Car, Circle, Droplets, FileText, FireExtinguisher, Flame, Home, Megaphone, Plus, ShieldCheck, Trash2, Trees, Zap } from 'lucide-react';

const Icons = { Bug, Car, Droplets, FileText, FireExtinguisher, Flame, Home, Megaphone, Plus, ShieldCheck, Trash2, Trees, Zap };
import { useDesk } from '../context/DeskContext';
import { SCHEME } from '../data/constants';
import { lotLabel } from '../lib/utils';

export const CatIcon = ({ name, size = 18 }) => {
  const I = Icons[name] || Circle;
  return <I size={size} strokeWidth={1.8} />;
};

export const PriTag = ({ p }) => (p === 'Critical' ? <span className="tag crit">Critical</span> : <span className="tag">Non-critical</span>);

export function StatusTag({ s }) {
  const cls = s === 'Resolved' || s === 'Closed' ? 'ok' : s === 'On hold' ? 'warn' : s === 'Submitted' ? 'brand' : '';
  return <span className={`tag ${cls}`}>{s}</span>;
}

export function Topbar({ dark = false }) {
  const { session, setSession, db } = useDesk();
  const hh = session?.role === 'household' && db?.households.find((h) => h._id === session.lot);
  return (
    <header className={`topbar ${dark ? 'topbar-dark' : ''}`}>
      <div className="topbar-in">
        <Link to="/" className="brand-link">
          <div className="mark">BS</div>
          <div>
            <div className="brand-name">{SCHEME.name}</div>
            <div className="brand-sub">Strata service desk · {SCHEME.address}</div>
          </div>
        </Link>
        <nav className="nav">
          <Link to="/">Resident portal</Link>
          <Link to="/admin">Admin console</Link>
        </nav>
        {session && (
          <div className="row">
            <span className="who">{session.role === 'admin' ? 'Strata team (admin)' : `${lotLabel(session.lot)} · ${hh?.name || ''}`}</span>
            <button className="sm" onClick={() => setSession(null)}>Log out</button>
          </div>
        )}
      </div>
    </header>
  );
}

export function Toast() {
  const { toastMsg } = useDesk();
  return <div className={`toast ${toastMsg ? 'show' : ''}`} role="status">{toastMsg}</div>;
}

/** Fade-and-rise on scroll — the one reusable entrance animation. */
export const Reveal = ({ children, delay = 0, className }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}>
    {children}
  </motion.div>
);

/** Number that counts up once when shown. */
export function CountUp({ value, duration = 900 }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (typeof value !== 'number') return;
    const start = performance.now();
    let raf;
    const step = (t) => { const k = Math.min(1, (t - start) / duration); setN(Math.round(value * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return typeof value === 'number' ? n : value;
}
