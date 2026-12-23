import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { setBrief } from '@/lib/brief';

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const fields = [
  { key: 'spend', label: 'Monthly ad spend', min: 5000, max: 300000, step: 5000, show: inr },
  { key: 'cpl', label: 'Cost of one lead', min: 20, max: 1000, step: 10, show: inr },
  { key: 'close', label: 'Leads who buy', min: 1, max: 40, step: 1, show: (n: number) => `${n}%` },
  { key: 'sale', label: 'Average sale', min: 200, max: 50000, step: 100, show: inr },
] as const;
type Key = (typeof fields)[number]['key'];

/** Break-even arithmetic on the visitor's own numbers. It makes no forecast. */
export function Budget({ id }: { id?: string }) {
  const [n, setN] = useState<Record<Key, number>>({ spend: 30000, cpl: 120, close: 8, sale: 2500 });
  const leads = Math.floor(n.spend / n.cpl);
  const buyers = Math.floor((leads * n.close) / 100);
  const sales = buyers * n.sale;
  const need = Math.ceil(n.spend / n.sale);
  const maxCpl = (n.sale * n.close) / 100;
  const ok = sales >= n.spend;
  const peak = Math.max(sales, n.spend);

  return (
    <section id={id} className="budget">
      <div className="wrap">
        <div className="split-head">
          <h2>Do the maths before you spend.</h2>
          <p>Put in your own numbers. If they don't work here, a prettier ad won't save them, and we'd fix the offer first.</p>
        </div>
        <div className="budget-grid">
          <div className="sliders">
            {fields.map((f) => (
              <label key={f.key}><span>{f.label}<output>{f.show(n[f.key])}</output></span>
                <input type="range" min={f.min} max={f.max} step={f.step} value={n[f.key]} aria-valuetext={f.show(n[f.key])}
                  style={{ '--at': `${((n[f.key] - f.min) / (f.max - f.min)) * 100}%` } as CSSProperties}
                  onChange={(e) => setN({ ...n, [f.key]: Number(e.target.value) })} />
              </label>
            ))}
          </div>
          <div className="sum">
            <dl>
              <div><dt>Leads</dt><dd>{leads.toLocaleString('en-IN')}</dd></div>
              <div><dt>Customers</dt><dd>{buyers.toLocaleString('en-IN')}</dd></div>
              <div><dt>Sales</dt><dd>{inr(sales)}</dd></div>
            </dl>
            <div className="bars" aria-hidden="true">
              <p><span>Ad spend</span><i style={{ width: `${(n.spend / peak) * 100}%` }} /></p>
              <p><span>Sales</span><i className={ok ? 'is-up' : 'is-down'} style={{ width: `${(sales / peak) * 100}%` }} /></p>
            </div>
            <p className="sum-line" aria-live="polite">
              {ok ? `Sales cover the ad spend. You need ${need} ${need === 1 ? 'customer' : 'customers'} to break even.`
                : `Sales fall short of the ad spend. To cover it, a lead has to cost ${inr(maxCpl)} or less.`}
            </p>
            <p className="note">This is arithmetic on your numbers, not a promise. It leaves out product cost, production and our fee.</p>
            <Link className="link" to="/#contact" onClick={() => setBrief({ kind: 'Meta ads', text: `My numbers: ${inr(n.spend)} a month on ads, about ${inr(n.cpl)} a lead, ${n.close}% of leads buy, average sale ${inr(n.sale)}.\n\nWhat we sell: ` })}>Send these numbers to us</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
