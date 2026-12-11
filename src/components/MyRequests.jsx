import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { OPEN, STEPS, catOf } from '../data/constants';
import { fmt, slaOf } from '../lib/utils';
import { useDesk } from '../context/DeskContext';
import { PriTag, StatusTag } from './ui';
import { PhotoStrip } from './Photos';

export default function MyRequests({ household }) {
  const { db, updateRequest, toast } = useDesk();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(() => new Set());
  const [drafts, setDrafts] = useState({});
  const by = `Lot ${household.lot}`;

  const list = db.requests
    .filter((r) => r.lot === household._id)
    .filter((r) => !q || (r.number + ' ' + r.scenario + ' ' + r.description).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.createdAt - a.createdAt);

  const toggle = (id) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <section className="section" id="track">
      <div className="sec-head">
        <div><div className="eyebrow">Track</div><h2>My requests</h2></div>
        <input style={{ maxWidth: 280 }} placeholder="Search by request number or issue" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="panel">
        {!list.length && <div className="empty">{q ? `No requests match “${q}”.` : 'No requests yet. Raise one above and it will appear here.'}</div>}
        {list.map((r) => {
          const evs = r.events.filter((e) => !e.internal);
          const last = [...evs].reverse().find((e) => e.type === 'comment' || e.type === 'status');
          const idx = STEPS.indexOf(r.status), s = slaOf(r), isOpen = OPEN.includes(r.status), exp = open.has(r._id);
          return (
            <motion.article key={r._id} layout className="req-card">
              <div className="row"><span className="mono">{r.number}</span><PriTag p={r.priority} /><StatusTag s={r.status} />
                {isOpen && <span className={`tag ${s.cls}`}>{s.label}</span>}</div>
              <h3>{r.scenario}</h3>
              <div className="muted small">{catOf(r.category).name} · {r.location} · Raised {fmt(r.createdAt)}{r.assignee ? ' · Assigned to ' + r.assignee : ''}</div>
              {(idx >= 0 || r.status === 'On hold') && (
                <div className="stepper">
                  {STEPS.map((st, i) => {
                    const cur = idx < 0 ? 3 : idx;
                    return <div key={st} className={`${i < cur ? 'done' : ''} ${i === idx ? 'cur' : ''}`}>
                      <motion.span className="sbar" initial={{ scaleX: 0 }} animate={{ scaleX: i <= cur ? 1 : 0 }} transition={{ delay: i * 0.08 }} />{st}</div>;
                  })}
                </div>
              )}
              {r.status === 'On hold' && <div className="callout info small">On hold – usually waiting for a quote, parts or committee approval.</div>}
              {last && <p className="small" style={{ marginTop: 6 }}><span className="muted">Latest ({fmt(last.at)}):</span> {last.text}</p>}

              {['Resolved', 'Closed'].includes(r.status) && (
                <div className="rate">
                  <span className="muted small">{r.rating ? 'You rated this fix' : 'How was the fix?'}</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} className="star" aria-label={`${n} stars`} disabled={!!r.rating}
                      onClick={async () => { await updateRequest(r._id, { rating: n }, by); toast('Thanks for the feedback'); }}>
                      <Star size={16} fill={(r.rating || 0) >= n ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
              )}

              <div className="row" style={{ marginTop: 10 }}>
                <button className="sm" onClick={() => toggle(r._id)}>{exp ? 'Hide details' : 'Timeline & reply'}</button>
              </div>
              <AnimatePresence>
                {exp && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
                    <div style={{ marginTop: 12 }}>
                      <p className="small muted">Your description</p><p className="small">{r.description}</p>
                      <PhotoStrip photos={r.photos} size="sm" />
                      <ul className="timeline">{evs.map((e, i) => (
                        <li key={i} className={e.by === 'Strata team' ? 'pub' : ''}><div className="t">{fmt(e.at)} · {e.by}</div><div className="small">{e.text}</div></li>))}
                      </ul>
                      {isOpen && (
                        <>
                          <label className="field" style={{ marginTop: 6 }}><span className="field-label">Add a reply or more detail</span>
                            <textarea value={drafts[r._id] || ''} onChange={(e) => setDrafts((d) => ({ ...d, [r._id]: e.target.value }))} placeholder="e.g. The leak has got worse since this morning" /></label>
                          <div className="row" style={{ marginTop: 10 }}>
                            <button className="sm btn-primary" onClick={async () => {
                              const t = (drafts[r._id] || '').trim(); if (!t) return;
                              await updateRequest(r._id, { publicNote: t }, by); setDrafts((d) => ({ ...d, [r._id]: '' })); toast('Reply sent to the strata team');
                            }}>Send reply</button>
                            {['Submitted', 'Acknowledged'].includes(r.status) && (
                              <button className="sm btn-ghost" onClick={async () => { await updateRequest(r._id, { status: 'Withdrawn' }, by); toast('Request withdrawn'); }}>Withdraw request</button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
