/*
 * Mock API layer.
 * ----------------------------------------------------------------------------
 * Every function here is async and returns the same shape your Express routes
 * should return, so moving to MERN is a matter of replacing the body of each
 * function with a fetch/axios call. Suggested routes are noted on each one.
 * Data persists in localStorage so the demo survives a refresh.
 */
import { HOUSEHOLDS, buildSampleRequests, buildSampleAlerts } from '../data/sampleData';
import { ADMIN, SCHEME, SLA } from '../data/constants';

const KEY = 'bathla-desk:v1';
const wait = (ms = 220) => new Promise((r) => setTimeout(r, ms)); // simulate network
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  const requests = buildSampleRequests();
  const db = { households: HOUSEHOLDS, requests, alerts: buildSampleAlerts(requests), seq: requests.length, sla: SLA };
  save(db);
  return db;
}
function save(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* ignore */ } }

let db = load();
const commit = () => { save(db); return structuredClone(db); };

export const api = {
  /** GET /api/bootstrap — everything the UI needs on load (admin only in production). */
  async bootstrap() { await wait(120); return structuredClone(db); },

  /** POST /api/auth/household { lot, pin } → { token, household } */
  async loginHousehold(lot, pin) {
    await wait();
    const h = db.households.find((x) => x._id === lot);
    if (!h || String(h.pin) !== String(pin).trim()) throw new Error('That PIN doesn’t match this lot.');
    return { role: 'household', lot: h._id };
  },

  /** POST /api/auth/admin { user, pin } → { token } */
  async loginAdmin(user, pin) {
    await wait();
    if (user.trim() !== ADMIN.user || pin.trim() !== ADMIN.pin) throw new Error('Username or PIN is incorrect.');
    return { role: 'admin' };
  },

  /** POST /api/requests */
  async createRequest(payload) {
    await wait(380);
    db.seq += 1;
    const now = Date.now();
    const number = `${SCHEME.prefix}-${new Date().getFullYear()}-${String(db.seq).padStart(4, '0')}`;
    const r = {
      _id: 'req-' + uid(), number, status: 'Submitted', assignee: '', createdAt: now,
      acknowledgedAt: null, resolvedAt: null, rating: null, ...payload,
      events: [{ type: 'created', by: `Lot ${+payload.lot.slice(1)}`, text: `Request raised: ${payload.scenario}`, at: now, internal: false }],
    };
    db.requests.unshift(r);
    const crit = r.priority === 'Critical';
    db.alerts.unshift({ _id: 'a-' + uid(), at: now, rule: crit ? 'Critical raised' : 'New request', requestId: r._id,
      reqNumber: number, priority: r.priority, to: '0400 111 222', toLabel: crit ? 'After-hours on-call' : 'Strata manager',
      message: `${crit ? '🚨 CRITICAL' : '🛠 New'} strata request – ${SCHEME.name}\n${number} · Lot ${+r.lot.slice(1)}\n${r.scenario}`, status: 'Queued' });
    commit();
    return structuredClone(r);
  },

  /** PATCH /api/requests/:id  { status?, priority?, assignee?, publicNote?, internalNote? } */
  async updateRequest(id, patch, by = 'Strata team') {
    await wait();
    const r = db.requests.find((x) => x._id === id);
    if (!r) throw new Error('Request not found');
    const now = Date.now();
    const ev = (type, text, internal = false) => r.events.push({ type, by, text, at: now, internal });
    if (patch.status && patch.status !== r.status) {
      if (r.status === 'Submitted' && !r.acknowledgedAt) r.acknowledgedAt = now;
      if (['Resolved', 'Closed'].includes(patch.status) && !r.resolvedAt) r.resolvedAt = now;
      r.status = patch.status; ev('status', `Status changed to ${patch.status}`);
    }
    if (patch.priority && patch.priority !== r.priority) { r.priority = patch.priority; ev('priority', `Priority changed to ${patch.priority}`); }
    if (patch.assignee !== undefined && patch.assignee !== r.assignee) {
      r.assignee = patch.assignee; ev('assign', patch.assignee ? `Assigned to ${patch.assignee}` : 'Unassigned');
      if (!r.acknowledgedAt) r.acknowledgedAt = now;
    }
    if (patch.publicNote) ev('comment', patch.publicNote);
    if (patch.internalNote) ev('note', patch.internalNote, true);
    if (patch.rating) r.rating = patch.rating;
    commit();
    return structuredClone(r);
  },

  /** PATCH /api/alerts/:id { status } */
  async updateAlert(id, status) {
    const a = db.alerts.find((x) => x._id === id);
    if (a) { a.status = status; if (status === 'Sent') a.sentAt = Date.now(); }
    commit();
    return structuredClone(a);
  },

  /** PATCH /api/households/:id */
  async updateHousehold(id, patch) {
    const h = db.households.find((x) => x._id === id);
    Object.assign(h, patch);
    commit();
    return structuredClone(h);
  },

  /** Demo only — wipe local changes and reload the sample data. */
  async reset() { localStorage.removeItem(KEY); db = load(); return structuredClone(db); },
};
