import { DONE, SLA } from '../data/constants';

export const fmt = (t) => (t ? new Date(t).toLocaleString('en-AU', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—');

export function dur(ms) {
  ms = Math.abs(ms);
  const m = Math.round(ms / 60e3);
  if (m < 60) return m + 'm';
  const h = Math.floor(m / 60);
  if (h < 48) return h + 'h' + (m % 60 ? ' ' + (m % 60) + 'm' : '');
  return Math.floor(h / 24) + 'd ' + (h % 24) + 'h';
}

export const hrsLabel = (h) => (h % 24 === 0 && h >= 24 ? h / 24 + (h === 24 ? ' day' : ' days') : h + ' hours');

export const lotLabel = (id) => 'Lot ' + Number(String(id).replace(/\D/g, ''));

/** SLA state for a request: ok | soon | breach | met | late | na */
export function slaOf(r, sla = SLA, now = Date.now()) {
  const crit = r.priority === 'Critical';
  const respDue = r.createdAt + (crit ? sla.critRespH : sla.ncRespH) * 3600e3;
  const resDue = r.createdAt + (crit ? sla.critResolveH : sla.ncResolveH) * 3600e3;
  if (DONE.includes(r.status)) {
    if (r.status === 'Withdrawn' || r.status === 'Not strata responsibility') return { state: 'na', label: '—', cls: '', respDue, resDue };
    const late = r.resolvedAt && r.resolvedAt > resDue;
    return { state: late ? 'late' : 'met', label: late ? 'Fixed late' : 'Met target', cls: late ? 'warn' : 'ok', respDue, resDue };
  }
  if (!r.acknowledgedAt && now > respDue) return { state: 'breach', label: 'Response overdue ' + dur(now - respDue), cls: 'crit', respDue, resDue };
  if (now > resDue) return { state: 'breach', label: 'Fix overdue ' + dur(now - resDue), cls: 'crit', respDue, resDue };
  if (!r.acknowledgedAt) {
    const left = respDue - now, soon = left < (respDue - r.createdAt) * 0.3;
    return { state: soon ? 'soon' : 'ok', label: 'Respond in ' + dur(left), cls: soon ? 'warn' : '', respDue, resDue };
  }
  const left = resDue - now, soon = left < (resDue - r.createdAt) * 0.25;
  return { state: soon ? 'soon' : 'ok', label: 'Fix due in ' + dur(left), cls: soon ? 'warn' : '', respDue, resDue };
}
