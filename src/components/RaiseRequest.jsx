import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CATEGORIES, LOCATIONS, SLA, catOf } from '../data/constants';
import { hrsLabel } from '../lib/utils';
import { useDesk } from '../context/DeskContext';
import { CatIcon } from './ui';
import { PhotoPicker } from './Photos';

const EMPTY = { cat: null, scen: null, priority: null, location: '', desc: '', access: '', enter: false, wa: true, mobile: '', photos: [] };

export default function RaiseRequest({ household, onCreated }) {
  const { createRequest } = useDesk();
  const [f, setF] = useState({ ...EMPTY, mobile: household.mobile || '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const cat = f.cat ? catOf(f.cat) : null;
  const sc = cat && f.scen != null ? cat.scenarios[f.scen] : null;
  const sugg = sc ? (sc[1] === 'C' ? 'Critical' : 'Non-critical') : null;
  const pri = f.priority || sugg;
  const crit = pri === 'Critical';

  async function submit() {
    if (!f.location) return setErr('Please choose where the issue is.');
    if (f.desc.trim().length < 5) return setErr('Please add a short description so the strata team can act on it.');
    if (f.wa && !f.mobile.trim()) return setErr('Add a WhatsApp mobile, or untick WhatsApp updates.');
    setErr(''); setBusy(true);
    const r = await createRequest({
      lot: household._id, residentName: household.name, mobile: f.wa ? f.mobile.trim() : '', category: cat.id,
      scenario: sc[0], priority: pri, suggested: sugg, location: f.location, description: f.desc.trim(),
      access: f.access.trim(), enter: f.enter, waOptIn: f.wa && !!f.mobile.trim(), photos: f.photos,
    });
    setBusy(false); setF({ ...EMPTY, mobile: household.mobile || '' });
    onCreated(r);
  }

  return (
    <section className="panel section" id="raise">
      <div className="eyebrow">New service request</div>
      <h2 style={{ marginTop: 6 }}>What needs attention?</h2>

      <div className="step"><span className="step-n">1</span>Choose a category</div>
      <div className="cat-grid">
        {CATEGORIES.map((k, i) => (
          <motion.button key={k.id} type="button" className={`cat ${f.cat === k.id ? 'on' : ''}`}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.025 }}
            whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}
            onClick={() => setF((x) => ({ ...x, cat: k.id, scen: null, priority: null }))}>
            <span className="ic"><CatIcon name={k.icon} /></span>{k.name}
          </motion.button>
        ))}
      </div>

      <AnimatePresence initial={false}>
        {cat && (
          <motion.div key={cat.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
            <div className="step"><span className="step-n">2</span>Pick the closest scenario</div>
            <div className="scen-list">
              {cat.scenarios.map((s, i) => (
                <button key={s[0]} type="button" className={`scen ${f.scen === i ? 'on' : ''}`} onClick={() => setF((x) => ({ ...x, scen: i, priority: null }))}>
                  <span>{s[0]}</span>{s[1] === 'C' ? <span className="tag crit">Critical</span> : <span className="tag">Non-critical</span>}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {sc && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="step"><span className="step-n">3</span>Tell us the details</div>
            <div className="stack">
              <div className="row">
                <span className="field-label">Priority</span>
                <div className="seg">
                  <button type="button" className={crit ? 'on crit' : ''} onClick={() => set('priority', 'Critical')}>Critical</button>
                  <button type="button" className={!crit ? 'on' : ''} onClick={() => set('priority', 'Non-critical')}>Non-critical</button>
                </div>
                <span className="muted small">Suggested: <b>{sugg}</b> for this scenario{f.priority && f.priority !== sugg ? ' · you changed it' : ''}</span>
              </div>
              {crit ? (
                <div className="callout crit">Critical means risk to safety, security or serious damage. The on-call team is alerted on WhatsApp immediately and aims to respond within {hrsLabel(SLA.critRespH)}.
                  {f.cat === 'gas' && <b> Smell gas? Leave the area, don’t use switches, and call your gas distributor’s emergency line now.</b>} Danger to life: call <b>000</b>.</div>
              ) : (
                <div className="callout info">Non-critical requests are acknowledged within {hrsLabel(SLA.ncRespH)} and usually fixed within {hrsLabel(SLA.ncResolveH)}.</div>
              )}
              <div className="grid2">
                <label className="field"><span className="field-label">Where is it?</span>
                  <select value={f.location} onChange={(e) => set('location', e.target.value)}>
                    <option value="">Select a location</option>{LOCATIONS.map((l) => <option key={l}>{l}</option>)}
                  </select></label>
                <label className="field"><span className="field-label">Best time for access</span>
                  <input value={f.access} onChange={(e) => set('access', e.target.value)} placeholder="e.g. Weekdays after 4pm" /></label>
              </div>
              <label className="field"><span className="field-label">Describe the issue</span>
                <textarea value={f.desc} onChange={(e) => set('desc', e.target.value)} placeholder="What happened, when it started, anything already done (e.g. water turned off)" /></label>
              <PhotoPicker value={f.photos} onChange={(v) => set('photos', v)} />
              <label className="check"><input type="checkbox" checked={f.enter} onChange={(e) => set('enter', e.target.checked)} />
                <span>Contractors may enter my lot if I’m not home (only if the issue is inside the lot)</span></label>
              <div className="grid2" style={{ alignItems: 'end' }}>
                <label className="check"><input type="checkbox" checked={f.wa} onChange={(e) => set('wa', e.target.checked)} /><span>Send me WhatsApp updates on this request</span></label>
                <label className="field"><span className="field-label">WhatsApp mobile</span>
                  <input value={f.mobile} onChange={(e) => set('mobile', e.target.value)} placeholder="04xx xxx xxx" /></label>
              </div>
              <div className="err">{err}</div>
              <div className="row">
                <button className="btn-primary" type="button" onClick={submit} disabled={busy}>{busy ? 'Submitting…' : 'Submit request'}</button>
                <button className="btn-ghost" type="button" onClick={() => setF({ ...EMPTY, mobile: household.mobile || '' })}>Start again</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
