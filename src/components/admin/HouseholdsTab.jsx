import { OPEN } from '../../data/constants';
import { useDesk } from '../../context/DeskContext';

export default function HouseholdsTab({ db }) {
  const { updateHousehold, toast } = useDesk();
  const save = (h, k) => async (e) => {
    const v = e.target.value.trim();
    if (v === String(h[k])) return;
    if (k === 'pin' && !/^\d{4,8}$/.test(v)) { toast('PIN must be 4–8 digits'); e.target.value = h.pin; return; }
    await updateHousehold(h._id, { [k]: v }); toast('Saved');
  };
  return (
    <section className="section">
      <div className="sec-head"><div><div className="eyebrow">Directory</div><h2>Households & logins</h2></div></div>
      <div className="tbl-wrap">
        <table className="edit">
          <thead><tr><th>Lot</th><th>Unit / address</th><th>Resident name</th><th>Type</th><th>WhatsApp mobile</th><th>PIN</th><th>Open</th><th>Total</th></tr></thead>
          <tbody>{db.households.map((h) => {
            const mine = db.requests.filter((r) => r.lot === h._id);
            return (
              <tr key={JSON.stringify(h)} className="nohover">
                <td className="mono">Lot {h.lot}</td>
                <td><input defaultValue={h.unit} onBlur={save(h, 'unit')} /></td>
                <td><input defaultValue={h.name} onBlur={save(h, 'name')} /></td>
                <td><select defaultValue={h.type} onChange={save(h, 'type')}>{['Owner', 'Tenant', 'Owner-occupier'].map((t) => <option key={t}>{t}</option>)}</select></td>
                <td><input defaultValue={h.mobile} placeholder="04xx xxx xxx" onBlur={save(h, 'mobile')} /></td>
                <td><input defaultValue={h.pin} style={{ width: 90 }} onBlur={save(h, 'pin')} /></td>
                <td>{mine.filter((r) => OPEN.includes(r.status)).length}</td><td>{mine.length}</td>
              </tr>);
          })}</tbody>
        </table>
      </div>
      <p className="muted small" style={{ marginTop: 10 }}>Changes save when you leave a field. Share each lot’s PIN privately with that household.</p>
    </section>
  );
}
