import { useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { OPEN, STATUSES, catOf } from '../../data/constants';
import { fmt, lotLabel, slaOf } from '../../lib/utils';
import { useDesk } from '../../context/DeskContext';
import { PriTag, StatusTag } from '../ui';
import { PhotoStrip } from '../Photos';

const waDigits = (n) => { let d = String(n || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '61' + d.slice(1); return d; };

export default function RequestDrawer({ r, household, onClose }) {
  const { updateRequest, toast } = useDesk();
  const [d, setD] = useState({ status: r.status, priority: r.priority, assignee: r.assignee || '', pub: '', internal: '' });
  const s = slaOf(r);
  const set = (k) => (e) => setD((x) => ({ ...x, [k]: e.target.value }));

  async function save(override = {}) {
    const p = { ...d, ...override };
    await updateRequest(r._id, { status: p.status, priority: p.priority, assignee: p.assignee.trim(), publicNote: p.pub.trim(), internalNote: p.internal.trim() });
    setD((x) => ({ ...x, ...override, pub: '', internal: '' }));
    toast('Request updated');
  }

  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.aside className="drawer" role="dialog" aria-label={`Request ${r.number}`}
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}><span className="mono">{r.number}</span>
          <button className="sm btn-ghost" onClick={onClose}>Close <X size={14} /></button></div>
        <h2 style={{ margin: '10px 0 6px' }}>{r.scenario}</h2>
        <div className="row"><PriTag p={r.priority} /><StatusTag s={r.status} /><span className={`tag ${s.cls}`}>{s.label}</span></div>
        <dl className="kv">
          <dt>Lot</dt><dd>{lotLabel(r.lot)} · {household?.unit}</dd>
          <dt>Resident</dt><dd>{r.residentName}{r.mobile ? ' · ' + r.mobile : ''}</dd>
          <dt>Category</dt><dd>{catOf(r.category).name}</dd><dt>Location</dt><dd>{r.location}</dd>
          <dt>Access</dt><dd>{r.access || '—'} · {r.enter ? 'May enter if not home' : 'Resident must be present'}</dd>
          <dt>Raised</dt><dd>{fmt(r.createdAt)}{r.suggested && r.suggested !== r.priority ? ' · suggested ' + r.suggested : ''}</dd>
          <dt>Respond by</dt><dd>{fmt(s.respDue)}{r.acknowledgedAt ? ' · acknowledged ' + fmt(r.acknowledgedAt) : ''}</dd>
          <dt>Fix by</dt><dd>{fmt(s.resDue)}</dd>
          <dt>Rating</dt><dd>{r.rating ? '★'.repeat(r.rating) : '—'}</dd>
        </dl>
        <p className="small desc">{r.description}</p>
        {r.photos?.length ? (<><div className="eyebrow" style={{ margin: '18px 0 8px' }}>Photos from resident ({r.photos.length})</div><PhotoStrip photos={r.photos} /></>)
          : <p className="muted small" style={{ marginTop: 10 }}>No photos attached.</p>}

        <div className="eyebrow" style={{ margin: '22px 0 10px' }}>Update this request</div>
        <div className="stack">
          <div className="grid2">
            <label className="field"><span className="field-label">Status</span><select value={d.status} onChange={set('status')}>{STATUSES.map((x) => <option key={x}>{x}</option>)}</select></label>
            <label className="field"><span className="field-label">Priority</span><select value={d.priority} onChange={set('priority')}><option>Critical</option><option>Non-critical</option></select></label>
          </div>
          <label className="field"><span className="field-label">Assigned contractor / person</span><input value={d.assignee} onChange={set('assignee')} placeholder="e.g. Woodcroft Plumbing" /></label>
          <label className="field"><span className="field-label">Update for the household (visible + WhatsApp)</span><textarea value={d.pub} onChange={set('pub')} placeholder="e.g. Plumber booked for Thursday 9–11am" /></label>
          <label className="field"><span className="field-label">Internal note (strata team only)</span><textarea style={{ minHeight: 60 }} value={d.internal} onChange={set('internal')} placeholder="Quotes, costs, committee approval…" /></label>
          <div className="row">
            <button className="btn-primary" onClick={() => save()}>Save update</button>
            {r.status === 'Submitted' && <button onClick={() => save({ status: 'Acknowledged' })}>Acknowledge</button>}
            {OPEN.includes(r.status) && <button onClick={() => save({ status: 'Resolved' })}>Mark resolved</button>}
            {r.mobile && <a className="btn btn-ghost" target="_blank" rel="noopener noreferrer"
              href={`https://wa.me/${waDigits(r.mobile)}?text=${encodeURIComponent(`Hi ${r.residentName}, about strata request ${r.number}: `)}`}>Message on WhatsApp</a>}
          </div>
        </div>

        <div className="eyebrow" style={{ margin: '26px 0 4px' }}>Timeline</div>
        <ul className="timeline">
          {[...r.events].sort((a, b) => a.at - b.at).map((e, i) => (
            <li key={i} className={e.internal ? 'internal' : e.by === 'Strata team' ? 'pub' : ''}>
              <div className="t">{fmt(e.at)} · {e.by}{e.internal && <b> · Internal</b>}</div><div className="small">{e.text}</div></li>))}
        </ul>
      </motion.aside>
    </motion.div>
  );
}
