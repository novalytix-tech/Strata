import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BellRing, Clock3, Hash, LayoutDashboard, Search } from 'lucide-react';
import { useDesk } from '../context/DeskContext';
import { api } from '../services/api';
import { OPEN, SCHEME, SLA, catOf } from '../data/constants';
import { dur, fmt, hrsLabel } from '../lib/utils';
import HeroAnimation from '../components/HeroAnimation';
import Footer from '../components/Footer';
import RaiseRequest from '../components/RaiseRequest';
import MyRequests from '../components/MyRequests';
import { CountUp, PriTag, Reveal, StatusTag, Topbar } from '../components/ui';

// Drop a Higgsfield clip URL here (or in .env as VITE_HERO_VIDEO) to play behind the illustration.
const HERO_VIDEO = import.meta.env.VITE_HERO_VIDEO || '';
// Scroll helper (plain #anchors would clash with HashRouter)
const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
const ease = [0.22, 1, 0.36, 1];
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

export default function Portal() {
  const { db, session } = useDesk();
  const hh = session?.role === 'household' && db.households.find((h) => h._id === session.lot);
  const [created, setCreated] = useState(null);

  // Public trust stats from the data
  const now = Date.now();
  const res30 = db.requests.filter((r) => r.resolvedAt && r.resolvedAt > now - 30 * 864e5).length;
  const critAck = db.requests.filter((r) => r.priority === 'Critical' && r.acknowledgedAt);
  const avgCrit = critAck.length ? critAck.reduce((s, r) => s + (r.acknowledgedAt - r.createdAt), 0) / critAck.length : 0;
  const rated = db.requests.filter((r) => r.rating);
  const avgRating = rated.length ? (rated.reduce((s, r) => s + r.rating, 0) / rated.length).toFixed(1) : '—';

  return (
    <>
      <section className="hero">
        <HeroLines />
        <Topbar dark />
        <div className="wrap hero-grid">
          <div className="hero-intro">
            <motion.div className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
              {hh ? `Lot ${hh.lot} · ${hh.unit}` : `${SCHEME.name} · Owners corporation`}
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }}>
              {hh ? <>{greeting()},<br /><em>{hh.name.split(' ')[0]}</em>.</> : <>Your residence,<br /><em>impeccably</em> looked after.</>}
            </motion.h1>
            <motion.div className="rule" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.4, duration: 0.9, ease }} />
            <motion.p className="lede" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.8, ease }}>
              {hh
                ? 'Everything at your residence, in one place. Raise a concern in under a minute and follow each step until it is resolved.'
                : `The private service desk for ${SCHEME.address}. Report a concern in under a minute, follow every step, and know the strata team is alerted the moment it matters.`}
            </motion.p>
          </div>

          <div className="hero-proof">
            <motion.div className="hero-stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.8 }}>
              <div><div className="v">{avgCrit ? dur(avgCrit) : '—'}</div><div className="l">Average critical response</div></div>
              <div><div className="v"><CountUp value={res30} /></div><div className="l">Resolved in 30 days</div></div>
              <div><div className="v">{avgRating}<span className="star-s">★</span></div><div className="l">Resident rating</div></div>
            </motion.div>
            <motion.div className="assure" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }}>
              <span><BellRing size={15} /> On-call alerted on WhatsApp</span>
              <span><Clock3 size={15} /> {hrsLabel(SLA.critRespH)} critical response</span>
              <span><Hash size={15} /> Every request numbered</span>
            </motion.div>
          </div>

          <motion.div className="hero-card" initial={{ opacity: 0, y: 30, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.15, duration: 0.9, ease }}>
            {hh ? <ResidenceCard hh={hh} /> : session?.role === 'admin' ? <AdminCard /> : <LoginCard />}
          </motion.div>
        </div>

        <div className="wrap">
          <motion.div className="notice" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
            <span className="pulse" />
            <span><b>In an emergency</b>, call <b>000</b> first if there is danger to life, fire or a crime in progress. Storm or flood: SES <b>132 500</b>. Smell gas: leave the area and call your gas distributor. Then log the issue here.</span>
          </motion.div>
        </div>
      </section>

      <main className="wrap">
        {hh ? (
          <>
            <RaiseRequest household={hh} onCreated={setCreated} />
            <MyRequests household={hh} />
          </>
        ) : (
          <>
            <section className="showcase">
              <Reveal>
                <div className="eyebrow">The desk, at work</div>
                <h2>From first report to final fix, <em>in full view</em>.</h2>
                <p className="muted" style={{ maxWidth: 480 }}>Each request moves through a clear path, and residents see every step as it happens.</p>
                <ol className="steps">
                  {[
                    ['Pick a category and the closest scenario, and add photos if they help. It takes under a minute.'],
                    ['Priority, suggested', 'Urgent safety and damage issues are flagged critical automatically.'],
                    ['A number to keep', `Every request gets a reference such as BSW-${new Date().getFullYear()}-0012.`],
                    ['Updates as they happen', 'The strata team is alerted on WhatsApp, and you can opt in too.'],
                  ].map(([t, d], i) => (
                    <motion.li key={t} initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, ease }}>
                      <span className="n">0{i + 1}</span><span><b>{t}</b><span className="muted small">{d}</span></span>
                    </motion.li>
                  ))}
                </ol>
              </Reveal>
              <Reveal delay={0.1}><HeroAnimation videoSrc={HERO_VIDEO} /></Reveal>
            </section>
            <TrackLookup />
          </>
        )}
      </main>

            <Footer />

      <AnimatePresence>{created && <CreatedModal r={created} onClose={() => setCreated(null)} />}</AnimatePresence>
    </>
  );
}

/* Fine gold architectural lines behind the hero */
function HeroLines() {
  return (
    <svg className="hero-lines" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="gl" x1="0" x2="1"><stop offset="0" stopColor="#d9bf8c" stopOpacity="0" /><stop offset=".5" stopColor="#d9bf8c" stopOpacity=".35" /><stop offset="1" stopColor="#d9bf8c" stopOpacity="0" /></linearGradient>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <motion.path key={i} d={`M${700 + i * 60} 700 L${700 + i * 60} ${330 - i * 20} A ${250 - i * 30} ${250 - i * 30} 0 0 1 ${1200 - i * 0} ${330 - i * 20}`}
          fill="none" stroke="url(#gl)" strokeWidth="1"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.4, delay: 0.3 + i * 0.2, ease: 'easeInOut' }} />
      ))}
    </svg>
  );
}

function LoginCard() {
  const { db, setSession } = useDesk();
  const nav = useNavigate();
  const [tab, setTab] = useState('resident');
  const [lot, setLot] = useState(db.households[0]._id);
  const [pin, setPin] = useState('');
  const [user, setUser] = useState('');
  const [apin, setApin] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      if (tab === 'resident') setSession(await api.loginHousehold(lot, pin));
      else { setSession(await api.loginAdmin(user, apin)); nav('/admin'); }
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };

  return (
    <form className="glass" onSubmit={submit}>
      <div className="eyebrow">Members’ entrance</div>
      <h3>Sign in to the desk</h3>
      <p className="sub">Residents raise and track requests. The strata team manages them.</p>
      <div className="lc-tabs" role="tablist">
        {[['resident', 'Resident'], ['admin', 'Strata team']].map(([id, l]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => { setTab(id); setErr(''); }}>
            {tab === id && <motion.span layoutId="lc-ink" className="lc-ink" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}{l}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} className="stack" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
          {tab === 'resident' ? (
            <>
              <label className="field"><span className="field-label">Your residence</span>
                <select value={lot} onChange={(e) => setLot(e.target.value)}>{db.households.map((h) => <option key={h._id} value={h._id}>Lot {h.lot} · {h.unit}</option>)}</select></label>
              <label className="field"><span className="field-label">PIN</span>
                <input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="4-digit PIN" /></label>
            </>
          ) : (
            <>
              <label className="field"><span className="field-label">Username</span><input value={user} onChange={(e) => setUser(e.target.value)} placeholder="admin" autoComplete="username" /></label>
              <label className="field"><span className="field-label">PIN</span><input type="password" value={apin} onChange={(e) => setApin(e.target.value)} placeholder="Admin PIN" /></label>
            </>
          )}
          <div className="err" role="alert">{err}</div>
        </motion.div>
      </AnimatePresence>
      <button className="btn-primary btn-lg full" type="submit" disabled={busy}>
        {busy ? 'Signing in…' : tab === 'resident' ? 'Enter my residence' : 'Open admin console'} <ArrowRight size={16} />
      </button>
      <p className="hint" style={{ marginTop: 14, textAlign: 'center' }}>
        Demo: Lot 4 PIN <span className="mono">1004</span> · Admin <span className="mono">admin</span> / <span className="mono">8383</span>
      </p>
    </form>
  );
}

function ResidenceCard({ hh }) {
  const { db } = useDesk();
  const mine = db.requests.filter((r) => r.lot === hh._id).sort((a, b) => b.createdAt - a.createdAt);
  const open = mine.filter((r) => OPEN.includes(r.status));
  const done = mine.filter((r) => ['Resolved', 'Closed'].includes(r.status)).length;
  const latest = open[0];
  return (
    <div className="glass">
      <div className="eyebrow">Your residence</div>
      <h3>Lot {hh.lot}</h3>
      <p className="sub">{hh.unit} · {hh.type}</p>
      <div className="res-stats">
        <div><div className="v"><CountUp value={open.length} /></div><div className="muted small">Open requests</div></div>
        <div><div className="v"><CountUp value={done} /></div><div className="muted small">Completed</div></div>
      </div>
      {latest && (
        <div className="res-latest">
          <div className="row" style={{ gap: 8 }}><span className="mono">{latest.number}</span><StatusTag s={latest.status} /></div>
          <div style={{ marginTop: 6 }}>{latest.scenario}</div>
        </div>
      )}
      <div className="stack" style={{ gap: 10 }}>
        <button className="btn-primary btn-lg full" onClick={() => scrollTo('raise')}>Raise a request <ArrowRight size={16} /></button>
        <button className="btn-lg full" onClick={() => scrollTo('track')}>View my requests</button>
      </div>
    </div>
  );
}

function AdminCard() {
  const nav = useNavigate();
  return (
    <div className="glass">
      <div className="eyebrow">Strata team</div>
      <h3>You’re signed in</h3>
      <p className="sub">Head to the console to triage requests, assign contractors and send alerts.</p>
      <button className="btn-primary btn-lg full" onClick={() => nav('/admin')}><LayoutDashboard size={16} /> Open admin console</button>
    </div>
  );
}

function TrackLookup() {
  const { db } = useDesk();
  const [q, setQ] = useState('');
  const hit = q.trim().length >= 4 ? db.requests.find((r) => r.number.toLowerCase().endsWith(q.trim().toLowerCase())) : null;
  return (
    <Reveal className="section panel lookup">
      <div className="sec-head" style={{ marginBottom: 16 }}>
        <div><div className="eyebrow">Quick status</div><h2>Have a request number?</h2></div>
      </div>
      <div className="search-in"><Search size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. BSW-2026-0002, or just 0002" /></div>
      <AnimatePresence mode="wait">
        {hit ? (
          <motion.div key={hit._id} className="lookup-hit" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="row"><span className="mono">{hit.number}</span><PriTag p={hit.priority} /><StatusTag s={hit.status} /></div>
            <div style={{ marginTop: 8, fontWeight: 500 }}>{hit.scenario}</div>
            <div className="muted small">{catOf(hit.category).name} · raised {fmt(hit.createdAt)} · sign in to see the full timeline</div>
          </motion.div>
        ) : q.trim().length >= 4 ? <motion.p key="none" className="muted small" style={{ marginTop: 14 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>No request with that number.</motion.p> : null}
      </AnimatePresence>
    </Reveal>
  );
}

function CreatedModal({ r, onClose }) {
  const crit = r.priority === 'Critical';
  return (
    <motion.div className="overlay center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div className="modal" initial={{ scale: 0.94, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, opacity: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 22 }}>
        <div className="eyebrow">Request logged</div>
        <motion.div className="bignum" initial={{ letterSpacing: '0.3em', opacity: 0 }} animate={{ letterSpacing: '0.02em', opacity: 1 }} transition={{ duration: 0.7, ease }}>{r.number}</motion.div>
        <p className="muted">Keep this reference to track your request. It also appears under My requests.</p>
        <dl className="kv">
          <dt>Issue</dt><dd>{r.scenario}</dd><dt>Priority</dt><dd><PriTag p={r.priority} /></dd>
          <dt>Response target</dt><dd>Within {hrsLabel(crit ? SLA.critRespH : SLA.ncRespH)}</dd>
          <dt>Strata team</dt><dd>{crit ? 'Alerted on WhatsApp now (on-call, manager and committee)' : 'Notified on WhatsApp'}</dd>
          <dt>Your updates</dt><dd>{r.waOptIn ? 'WhatsApp to ' + r.mobile : 'In this portal'}</dd>
        </dl>
        <button className="btn-primary" onClick={onClose}>Done</button>
      </motion.div>
    </motion.div>
  );
}