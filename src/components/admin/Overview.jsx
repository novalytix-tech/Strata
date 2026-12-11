import { motion } from 'framer-motion';
import { AlertTriangle, Repeat, Star, Timer, TrendingUp, Users } from 'lucide-react';
import { CATEGORIES, OPEN, catOf } from '../../data/constants';
import { dur, lotLabel, slaOf } from '../../lib/utils';
import { CountUp, PriTag, StatusTag } from '../ui';

const Info = ({ text }) => <span className="info" tabIndex={0}>i<span className="tip">{text}</span></span>;

export default function Overview({ db, onOpen }) {
  const all = db.requests, now = Date.now();
  const open = all.filter((r) => OPEN.includes(r.status));
  const crit = open.filter((r) => r.priority === 'Critical');
  const breach = open.filter((r) => slaOf(r).state === 'breach');
  const acked = all.filter((r) => r.acknowledgedAt && r.createdAt > now - 30 * 864e5);
  const avgAck = acked.length ? acked.reduce((s, r) => s + (r.acknowledgedAt - r.createdAt), 0) / acked.length : null;
  const res30 = all.filter((r) => r.resolvedAt && r.resolvedAt > now - 30 * 864e5).length;
  const queued = db.alerts.filter((a) => a.status === 'Queued').length;
  const nonum = db.alerts.filter((a) => a.status === 'No number').length;

  const attn = open.filter((r) => r.priority === 'Critical' || slaOf(r).state !== 'ok')
    .sort((a, b) => (b.priority === 'Critical') - (a.priority === 'Critical') || slaOf(a).resDue - slaOf(b).resDue);
  const byCat = CATEGORIES.map((k) => ({ k, c: open.filter((r) => r.category === k.id && r.priority === 'Critical').length, n: open.filter((r) => r.category === k.id && r.priority !== 'Critical').length }))
    .filter((x) => x.c + x.n).sort((a, b) => b.c + b.n - (a.c + a.n));
  const max = Math.max(1, ...byCat.map((x) => x.c + x.n));

  const kpis = [
    ['Open', open.length, 'Not yet resolved', 'Requests in Submitted, Acknowledged, Assigned, In progress or On hold.'],
    ['Critical open', crit.length, 'Safety, security or damage', 'Open requests marked Critical.', crit.length && 'crit'],
    ['SLA breached', breach.length, 'Response or fix overdue', 'Open requests past the response or fix target.', breach.length && 'crit'],
    ['Avg response', avgAck == null ? '—' : dur(avgAck), 'Raised → acknowledged, 30 days', 'Average time to first move out of Submitted, last 30 days.'],
    ['Resolved', res30, 'Last 30 days', 'Requests marked Resolved or Closed in the last 30 days.'],
    ['Alerts queued', queued, nonum ? `${nonum} missing a number` : 'WhatsApp outbox', 'WhatsApp alerts waiting to be sent.', nonum && 'crit'],
  ];

  return (
    <>
      <div className="kpis">
        {kpis.map(([l, v, s, tip, cls], i) => (
          <motion.div key={l} className="kpi" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <div className="eyebrow">{l}<Info text={tip} /></div>
            <div className={`v ${cls || ''}`}><CountUp value={v} /></div><div className="s">{s}</div>
          </motion.div>
        ))}
      </div>

      <Findings db={db} />

      <div className="two-col">
        <section>
          <div className="sec-head"><div><div className="eyebrow">Act now</div><h2>Needs attention</h2></div></div>
          {attn.length ? (
            <ul className="attn">
              {attn.map((r, i) => { const s = slaOf(r); return (
                <motion.li key={r._id} onClick={() => onOpen(r._id)} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                  <div>
                    <div className="row"><span className="mono">{r.number}</span><PriTag p={r.priority} /><StatusTag s={r.status} /></div>
                    <div style={{ marginTop: 4 }}>{r.scenario}</div>
                    <div className="muted small">{lotLabel(r.lot)} · {r.location} · {r.assignee || 'Unassigned'}</div>
                  </div>
                  <div><span className={`tag ${s.cls}`}>{s.label}</span></div>
                </motion.li>); })}
            </ul>
          ) : <div className="empty">Nothing critical or overdue. 👍</div>}
        </section>

        <section>
          <div className="sec-head"><div><div className="eyebrow">Open requests</div><h2>By category</h2></div>
            <div className="row small"><span className="tag crit">Critical</span><span className="tag"><i className="dot-b" />Non-critical</span></div></div>
          <div className="bars">
            {byCat.map((x, i) => (
              <div key={x.k.id} className="bar-row"><span>{x.k.name}</span>
                <div className="track">
                  {!!x.c && <motion.div className="seg-c" initial={{ width: 0 }} animate={{ width: `${(x.c / max) * 100}%` }} transition={{ delay: 0.1 + i * 0.06, duration: 0.6 }} />}
                  {!!x.n && <motion.div className="seg-n" initial={{ width: 0 }} animate={{ width: `${(x.n / max) * 100}%` }} transition={{ delay: 0.1 + i * 0.06, duration: 0.6 }} />}
                </div><span className="n">{x.c + x.n}</span></div>
            ))}
            {!byCat.length && <div className="empty">No open requests.</div>}
          </div>
          <div className="eyebrow" style={{ marginTop: 28 }}>Status pipeline</div>
          <div className="pipeline">{OPEN.map((s) => <div key={s} className="pipe"><div className="v">{open.filter((r) => r.status === s).length}</div><div className="muted small">{s}</div></div>)}</div>
        </section>
      </div>

      <div className="two-col">
        <Trend db={db} />
        <Contractors db={db} />
      </div>
    </>
  );
}

/** Auto-generated findings from the data. */
function Findings({ db }) {
  const all = db.requests;
  const closed = all.filter((r) => ['Resolved', 'Closed'].includes(r.status));
  const met = closed.filter((r) => slaOf(r).state === 'met').length;
  const compliance = closed.length ? Math.round((met / closed.length) * 100) : 0;
  const catCount = {}; all.forEach((r) => (catCount[r.category] = (catCount[r.category] || 0) + 1));
  const topCat = Object.entries(catCount).sort((a, b) => b[1] - a[1])[0];
  const lotCount = {}; all.forEach((r) => (lotCount[r.lot] = (lotCount[r.lot] || 0) + 1));
  const topLot = Object.entries(lotCount).sort((a, b) => b[1] - a[1])[0];
  const rated = all.filter((r) => r.rating);
  const avgRating = rated.length ? (rated.reduce((s, r) => s + r.rating, 0) / rated.length).toFixed(1) : '—';
  const crit = all.filter((r) => r.priority === 'Critical').length;
  const unassigned = all.filter((r) => OPEN.includes(r.status) && !r.assignee).length;

  const cards = [
    [Timer, `${compliance}%`, 'SLA compliance', `${met} of ${closed.length} completed requests were fixed within target.`],
    [TrendingUp, catOf(topCat?.[0]).name, 'Most reported category', `${topCat?.[1] || 0} requests overall — worth a preventive maintenance check.`],
    [Repeat, topLot ? lotLabel(topLot[0]) : '—', 'Most active lot', `${topLot?.[1] || 0} requests raised. Check for a recurring root cause.`],
    [Star, avgRating, 'Resident satisfaction', `Average of ${rated.length} ratings on resolved requests.`],
    [AlertTriangle, `${Math.round((crit / Math.max(1, all.length)) * 100)}%`, 'Critical share', `${crit} of ${all.length} requests were flagged critical.`],
    [Users, unassigned, 'Open & unassigned', 'Requests with no contractor yet — assign to keep the fix clock moving.'],
  ];
  return (
    <section className="section">
      <div className="sec-head"><div><div className="eyebrow">Insights</div><h2>Findings</h2></div><span className="muted small">Calculated live from all requests</span></div>
      <div className="findings">
        {cards.map(([Ic, v, l, d], i) => (
          <motion.div key={l} className="finding" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -3 }}>
            <div className="f-ic"><Ic size={16} /></div>
            <div className="f-v">{v}</div><div className="f-l">{l}</div><div className="muted small">{d}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/** Raised vs resolved over the last 4 weeks. */
function Trend({ db }) {
  const now = Date.now(), W = 7 * 864e5;
  const weeks = [3, 2, 1, 0].map((k) => {
    const from = now - (k + 1) * W, to = now - k * W;
    return {
      label: k === 0 ? 'This wk' : `${k}w ago`,
      raised: db.requests.filter((r) => r.createdAt >= from && r.createdAt < to).length,
      resolved: db.requests.filter((r) => r.resolvedAt && r.resolvedAt >= from && r.resolvedAt < to).length,
    };
  });
  const max = Math.max(1, ...weeks.flatMap((w) => [w.raised, w.resolved]));
  return (
    <section className="section">
      <div className="sec-head"><div><div className="eyebrow">Last 4 weeks</div><h2>Raised vs resolved</h2></div>
        <div className="row small"><span className="tag"><i className="dot-b" />Raised</span><span className="tag"><i className="dot-g" />Resolved</span></div></div>
      <div className="trend">
        {weeks.map((w, i) => (
          <div key={w.label} className="tcol">
            <div className="tbars">
              <motion.div className="tb raised" initial={{ height: 0 }} animate={{ height: `${(w.raised / max) * 100}%` }} transition={{ delay: i * 0.08, duration: 0.6 }}><span>{w.raised}</span></motion.div>
              <motion.div className="tb resolved" initial={{ height: 0 }} animate={{ height: `${(w.resolved / max) * 100}%` }} transition={{ delay: i * 0.08 + 0.05, duration: 0.6 }}><span>{w.resolved}</span></motion.div>
            </div>
            <div className="muted small">{w.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Contractors({ db }) {
  const map = {};
  db.requests.filter((r) => r.assignee).forEach((r) => {
    const m = (map[r.assignee] ||= { name: r.assignee, jobs: 0, open: 0, done: 0, fixMs: 0, fixN: 0, ratings: [] });
    m.jobs++; if (OPEN.includes(r.status)) m.open++; else m.done++;
    if (r.resolvedAt) { m.fixMs += r.resolvedAt - r.createdAt; m.fixN++; }
    if (r.rating) m.ratings.push(r.rating);
  });
  const rows = Object.values(map).sort((a, b) => b.jobs - a.jobs);
  return (
    <section className="section">
      <div className="sec-head"><div><div className="eyebrow">Performance</div><h2>Contractors</h2></div></div>
      <div className="tbl-wrap"><table><thead><tr><th>Contractor</th><th>Jobs</th><th>Open</th><th>Avg fix</th><th>Rating</th></tr></thead>
        <tbody>{rows.map((c) => (
          <tr key={c.name} className="nohover"><td>{c.name}</td><td>{c.jobs}</td><td>{c.open}</td>
            <td>{c.fixN ? dur(c.fixMs / c.fixN) : '—'}</td>
            <td>{c.ratings.length ? (c.ratings.reduce((a, b) => a + b, 0) / c.ratings.length).toFixed(1) + ' ★' : '—'}</td></tr>))}
        </tbody></table></div>
    </section>
  );
}
