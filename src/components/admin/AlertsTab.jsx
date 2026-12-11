import { useState } from 'react';
import { fmt } from '../../lib/utils';
import { useDesk } from '../../context/DeskContext';

const waDigits = (n) => { let d = String(n || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '61' + d.slice(1); return d; };
const FILTERS = ['all', 'Queued', 'Sent', 'Failed', 'No number'];

export default function AlertsTab({ db }) {
  const { updateAlert } = useDesk();
  const [st, setSt] = useState('all');
  const all = [...db.alerts].sort((a, b) => b.at - a.at);
  const list = st === 'all' ? all : all.filter((a) => a.status === st);
  const cnt = (s) => (s === 'all' ? all.length : all.filter((a) => a.status === s).length);

  return (
    <section className="section">
      <div className="sec-head">
        <div><div className="eyebrow">Monitoring</div><h2>WhatsApp alert outbox</h2>
          <p className="muted small" style={{ marginTop: 6, maxWidth: 620 }}>In the MERN build, a Node worker sends these through the WhatsApp Business Cloud API. For now, use “Open in WhatsApp” to send by hand.</p></div>
        <div className="row">{FILTERS.map((v) => <button key={v} className={`sm ${st === v ? 'btn-primary' : ''}`} onClick={() => setSt(v)}>{v === 'all' ? 'All' : v} · {cnt(v)}</button>)}</div>
      </div>
      <div className="tbl-wrap">
        <table className="edit">
          <thead><tr><th>Time</th><th>Trigger</th><th>To</th><th>Message</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {list.map((a) => (
              <tr key={a._id} className="nohover">
                <td className="small">{fmt(a.at)}</td>
                <td><div className="small">{a.rule}</div><div className="mono muted">{a.reqNumber}</div></td>
                <td className="small">{a.toLabel}<div className="muted">{a.to || 'no number'}</div></td>
                <td><div className="msg">{a.message}</div></td>
                <td>{a.status === 'Sent' ? <span className="tag ok">Sent</span> : a.status === 'Queued' ? <span className="tag warn">Queued</span> : <span className="tag crit">{a.status}</span>}</td>
                <td><div className="stack" style={{ gap: 6 }}>
                  {a.to && <a className="btn sm" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${waDigits(a.to)}?text=${encodeURIComponent(a.message)}`}
                    onClick={() => a.status !== 'Sent' && updateAlert(a._id, 'Sent')}>Open in WhatsApp</a>}
                  {a.status !== 'Sent' && a.to && <button className="sm" onClick={() => updateAlert(a._id, 'Sent')}>Mark sent</button>}
                  {a.status === 'Queued' && <button className="sm btn-ghost" onClick={() => updateAlert(a._id, 'Failed')}>Mark failed</button>}
                </div></td>
              </tr>))}
            {!list.length && <tr><td colSpan={6} className="empty">No alerts.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
