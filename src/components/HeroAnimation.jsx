import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BellRing, CheckCircle2, MessageCircle, Wrench } from 'lucide-react';

/*
 * Looping story of one request's life:
 *   0 raise  → a unit lights up and a ticket comes out
 *   1 alert  → WhatsApp alert goes to the on-call team
 *   2 assign → contractor assigned, status moves along
 *   3 fixed  → resolved, the unit turns green
 *
 * Optional: pass `videoSrc` (e.g. a Higgsfield-generated clip) to play it as a
 * soft background behind the illustration.
 */
const STORIES = [
  { lot: 7, num: 'BSW-0019', issue: 'Main gate stuck open', pri: 'Critical', who: 'Glade Gates & Access' },
  { lot: 3, num: 'BSW-0020', issue: 'Burst pipe in courtyard', pri: 'Critical', who: 'Woodcroft Plumbing' },
  { lot: 9, num: 'BSW-0021', issue: 'Driveway light out', pri: 'Non-critical', who: 'Sparky Bros Electrical' },
];
const PHASE_MS = 2200;
const STATUS = ['Raised', 'Alerted', 'Underway', 'Resolved'];

// 10 lots: 5 upper, 5 lower windows
const WINDOWS = Array.from({ length: 10 }, (_, i) => ({
  lot: i + 1, x: 62 + (i % 5) * 72, y: i < 5 ? 112 : 196,
}));

export default function HeroAnimation({ videoSrc }) {
  const reduce = useReducedMotion();
  const [story, setStory] = useState(0);
  const [phase, setPhase] = useState(reduce ? 3 : 0);

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => {
      setPhase((p) => {
        if (p >= 3) { setStory((s) => (s + 1) % STORIES.length); return 0; }
        return p + 1;
      });
    }, PHASE_MS);
    return () => clearInterval(t);
  }, [reduce]);

  const s = STORIES[story];
  const active = WINDOWS.find((w) => w.lot === s.lot);
  const glow = phase >= 3 ? '#6fcf9f' : s.pri === 'Critical' ? '#e2735f' : '#e8c57f';

  return (
    <div className="hero-anim" aria-hidden="true">
      {videoSrc && <video className="hero-video" src={videoSrc} autoPlay muted loop playsInline />}

      <svg viewBox="0 0 440 300" className="hero-svg">
        <defs>
          <linearGradient id="bld" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b382e" /><stop offset="1" stopColor="#11251e" />
          </linearGradient>
          <radialGradient id="halo"><stop offset="0" stopColor={glow} stopOpacity=".55" /><stop offset="1" stopColor={glow} stopOpacity="0" /></radialGradient>
        </defs>

        {/* moon + stars */}
        <circle cx="44" cy="30" r="12" fill="#f3ead6" opacity=".9" />
        <circle cx="49" cy="27" r="10.5" fill="#0f211b" />
        {[[40, 30], [120, 18], [210, 40], [300, 22], [70, 64], [250, 70], [340, 80]].map(([x, y], i) => (
          <motion.circle key={i} cx={x} cy={y} r="1.3" fill="#e9dcc0"
            animate={reduce ? {} : { opacity: [0.2, 1, 0.2] }} transition={{ duration: 3 + i * 0.4, repeat: Infinity }} />
        ))}

        {/* building */}
        <path d="M30 96 L220 62 L410 96 Z" fill="#20413a" />
        <line x1="30" y1="96" x2="410" y2="96" stroke="#d9bf8c" strokeOpacity=".45" />
        <rect x="40" y="96" width="360" height="176" rx="4" fill="url(#bld)" stroke="#2c4b40" />
        <rect x="40" y="176" width="360" height="2" fill="#d9bf8c" opacity=".35" />
        <rect x="196" y="236" width="48" height="36" rx="3" fill="#0b1a15" stroke="#d9bf8c" strokeOpacity=".5" />
        <rect x="0" y="272" width="440" height="28" fill="#0a1612" />
        {/* gate */}
        <g stroke="#8a7a58" strokeWidth="2" strokeOpacity=".6">
          {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={10 + i * 4} y1="240" x2={10 + i * 4} y2="272" />)}
          <line x1="8" y1="242" x2="32" y2="242" />
        </g>

        {/* halo behind active window */}
        {active && (
          <motion.circle cx={active.x + 18} cy={active.y + 20} fill="url(#halo)"
            animate={{ r: reduce ? 42 : [30, 48, 30] }} transition={{ duration: 2, repeat: Infinity }} />
        )}

        {/* windows */}
        {WINDOWS.map((w) => {
          const on = w.lot === s.lot;
          return (
            <g key={w.lot}>
              <motion.rect x={w.x} y={w.y} width="36" height="40" rx="3"
                animate={{ fill: on ? glow : '#ecdcb6', opacity: on ? 1 : (w.lot % 3 === 0 ? 0.25 : 0.55) }}
                transition={{ duration: 0.5 }} />
              <line x1={w.x + 18} y1={w.y} x2={w.x + 18} y2={w.y + 40} stroke="#11251e" strokeWidth="2" />
              <text x={w.x + 18} y={w.y + 54} textAnchor="middle" fontSize="8" fill="#8fa198" fontFamily="Inter, sans-serif" letterSpacing="1">LOT {w.lot}</text>
            </g>
          );
        })}

        {/* signal ripple from active window during alert phase */}
        {active && phase === 1 && !reduce && [0, 0.4, 0.8].map((d) => (
          <motion.circle key={d} cx={active.x + 18} cy={active.y + 20} fill="none" stroke={glow} strokeWidth="1.5"
            initial={{ r: 10, opacity: 0.9 }} animate={{ r: 70, opacity: 0 }} transition={{ duration: 1.4, delay: d, ease: 'easeOut' }} />
        ))}
      </svg>

      {/* ticket card */}
      <AnimatePresence mode="wait">
        <motion.div key={story} className="ticket"
          initial={reduce ? false : { opacity: 0, y: 30, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 160, damping: 18 }}>
          <div className="ticket-top">
            <span className="mono">{s.num}</span>
            <span className={`pill ${s.pri === 'Critical' ? 'pill-crit' : ''}`}>{s.pri}</span>
          </div>
          <div className="ticket-title">{s.issue}</div>
          <div className="ticket-sub">Lot {s.lot} · raised just now</div>
          <div className="ticket-steps">
            {STATUS.map((st, i) => (
              <div key={st} className={`tstep ${i <= phase ? 'on' : ''} ${i === phase ? 'cur' : ''}`}>
                <motion.span className="tbar" animate={{ scaleX: i <= phase ? 1 : 0 }} transition={{ duration: 0.5 }} />
                <span>{st}</span>
              </div>
            ))}
          </div>
          <AnimatePresence>
            {phase >= 2 && (
              <motion.div className="ticket-assign" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0 }}>
                <Wrench size={13} /> {s.who}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      {/* WhatsApp toast */}
      <AnimatePresence>
        {(phase === 1 || phase === 2) && (
          <motion.div key={'wa' + story} className="wa-bubble"
            initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
            <span className="wa-ic"><MessageCircle size={14} /></span>
            <div><b>WhatsApp · on-call alerted</b><div>{s.pri === 'Critical' ? '🚨 Respond within 4 hours' : '🛠 Respond within 48 hours'}</div></div>
          </motion.div>
        )}
        {phase === 3 && (
          <motion.div key={'ok' + story} className="wa-bubble ok"
            initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}>
            <span className="wa-ic ok"><CheckCircle2 size={14} /></span>
            <div><b>Fixed · household notified</b><div>Lot {s.lot} rated the fix ★★★★★</div></div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="hero-bell"><BellRing size={14} /> Live desk</div>
    </div>
  );
}