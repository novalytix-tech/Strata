import { ArrowUpRight } from 'lucide-react';
import { SCHEME, SLA } from '../data/constants';
import { hrsLabel } from '../lib/utils';

const STUDIO = { name: 'Novalytix Technology Services', short: 'ConnectNTS', url: 'https://connectnts.in' };

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-foot">
      <div className="wrap foot-grid">
        <div className="foot-brand">
          <div className="mark">BS</div>
          <div>
            <div className="brand-name">{SCHEME.name}</div>
            <div className="muted small">Strata service desk · {SCHEME.address}</div>
          </div>
        </div>
        <div className="foot-col">
          <div className="foot-h">Emergencies</div>
          <div className="small">Life-threatening: <b>000</b></div>
          <div className="small">Storm or flood (SES): <b>132 500</b></div>
        </div>
        <div className="foot-col">
          <div className="foot-h">Response targets</div>
          <div className="small">Critical: within {hrsLabel(SLA.critRespH)}</div>
          <div className="small">Non-critical: within {hrsLabel(SLA.ncRespH)}</div>
        </div>
      </div>
      <div className="wrap foot-base">
        <span>© {year} {SCHEME.name} Owners Corporation. All rights reserved.</span>
        <a className="credit" href={STUDIO.url} target="_blank" rel="noopener noreferrer">
          Designed &amp; developed by <b>{STUDIO.name}</b> <span className="credit-tag">{STUDIO.short}</span> <ArrowUpRight size={14} />
        </a>
      </div>
    </footer>
  );
}