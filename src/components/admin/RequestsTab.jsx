import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Download } from 'lucide-react';
import { CATEGORIES, OPEN, STATUSES, catOf } from '../../data/constants';
import { fmt, lotLabel, slaOf } from '../../lib/utils';
import { PriTag, StatusTag } from '../ui';

const COLS = [['number', 'Request'], ['lot', 'Lot'], ['category', 'Issue'], ['priority', 'Priority'], ['status', 'Status'], ['sla', 'SLA'], ['assignee', 'Assigned to'], ['createdAt', 'Raised']];

export default function RequestsTab({ db, onOpen }) {
  const [f, setF] = useState({ q: '', status: 'open', priority: 'all', cat: 'all', lot: 'all' });
  const [sort, setSort] = useState({ key: 'createdAt', dir: -1 });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  const list = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    const l = db.requests.filter((r) =>
      (f.status === 'all' || (f.status === 'open' ? OPEN.includes(r.status) : f.status === 'breach' ? OPEN.includes(r.status) && slaOf(r).state === 'breach' : r.status === f.status)) &&
      (f.priority === 'all' || r.priority === f.priority) && (f.cat === 'all' || r.category === f.cat) && (f.lot === 'all' || r.lot === f.lot) &&
      (!q || [r.number, r.scenario, r.description, r.assignee, lotLabel(r.lot), r.residentName].join(' ').toLowerCase().includes(q)));
    const k = sort.key;
    const val = (r) => k === 'sla' ? slaOf(r).resDue : k === 'priority' ? (r.priority === 'Critical' ? 0 : 1) : k === 'status' ? STATUSES.indexOf(r.status) : k === 'category' ? catOf(r.category).name : r[k] ?? '';
    return l.sort((a, b) => { const x = val(a), y = val(b); return (x > y ? 1 : x < y ? -1 : 0) * sort.dir; });
  }, [db, f, sort]);

  const exportCsv = () => {
    const head = ['Number', 'Lot', 'Resident', 'Category', 'Scenario', 'Priority', 'Status', 'Assignee', 'Raised', 'Acknowledged', 'Resolved', 'Rating'];
    const rows = list.map((r) => [r.number, lotLabel(r.lot), r.residentName, catOf(r.category).name, r.scenario, r.priority, r.status, r.assignee,
      new Date(r.createdAt).toISOString(), r.acknowledgedAt ? new Date(r.acknowledgedAt).toISOString() : '', r.resolvedAt ? new Date(r.resolvedAt).toISOString() : '', r.rating || '']);
    const csv = [head, ...rows].map((row) => row.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'bathla-requests.csv'; a.click();
  };

  return (
    <>
      <div className="filters">
        <input placeholder="Search number, issue, lot, contractor…" value={f.q} onChange={set('q')} />
        <select value={f.status} onChange={set('status')}><option value="open">All open</option><option value="breach">SLA breached</option><option value="all">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select value={f.priority} onChange={set('priority')}><option value="all">All priorities</option><option>Critical</option><option>Non-critical</option></select>
        <select value={f.cat} onChange={set('cat')}><option value="all">All categories</option>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select value={f.lot} onChange={set('lot')}><option value="all">All lots</option>{db.households.map((h) => <option key={h._id} value={h._id}>Lot {h.lot}</option>)}</select>
      </div>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
        <p className="muted small">{list.length} request{list.length === 1 ? '' : 's'} · click a row to update it</p>
        <button className="sm" onClick={exportCsv}><Download size={14} /> Export CSV</button>
      </div>
      <div className="tbl-wrap">
        <table>
          <thead><tr>{COLS.map(([k, l]) => (
            <th key={k} onClick={() => setSort((s) => (s.key === k ? { key: k, dir: -s.dir } : { key: k, dir: k === 'createdAt' ? -1 : 1 }))}>
              {l}{sort.key === k ? (sort.dir > 0 ? ' ↑' : ' ↓') : ''}</th>))}</tr></thead>
          <tbody>
            {list.map((r, i) => { const s = slaOf(r); return (
              <motion.tr key={r._id} onClick={() => onOpen(r._id)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i, 12) * 0.02 }}>
                <td className="mono">{r.number}</td><td>{lotLabel(r.lot)}</td>
                <td><div>{r.scenario}{!!r.photos?.length && <span className="ph-ind" title={`${r.photos.length} photo(s)`}><Camera size={12} /> {r.photos.length}</span>}</div><div className="muted small">{catOf(r.category).name} · {r.location}</div></td>
                <td><PriTag p={r.priority} /></td><td><StatusTag s={r.status} /></td><td><span className={`tag ${s.cls}`}>{s.label}</span></td>
                <td>{r.assignee || <span className="muted">—</span>}</td><td className="small">{fmt(r.createdAt)}</td>
              </motion.tr>); })}
            {!list.length && <tr><td colSpan={8} className="empty">No requests match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
