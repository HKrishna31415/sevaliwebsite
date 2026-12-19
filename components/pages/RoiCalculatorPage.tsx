import React, { useState } from 'react';
import { FiRotateCcw } from 'react-icons/fi';
import './roi.css';

const defaults = { volume: 10000, price: 3.5, cost: 70000 };
type Field = keyof typeof defaults;
const fields = Object.keys(defaults) as Field[];
const labels = { volume: 'Daily fuel volume', price: 'Fuel price', cost: 'Installed VRU cost' };
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const money = (v: number) => '$' + number.format(v);
const compact = new Intl.NumberFormat('en-US', { notation:'compact', maximumFractionDigits:1 });
const years = [1, 2, 3, 4, 5];
const litersPerGallon = 3.785411784;

function Projection({annual, cost}: {annual: number; cost: number}) {
  const scale = Math.max(annual * 5, cost, 1);
  return <figure className="projection">
    <figcaption>Cumulative fuel value</figcaption>
    <div className="roi-plot">
      {years.map(year => <div key={year}>
        <div className="roi-bar" style={{height: annual * year / scale * 100 + '%'}}>
          <span title={money(annual * year)}>{annual * year >= 100000 ? '$'+compact.format(annual * year) : money(annual * year)}</span>
        </div>
        <small>Yr {year}</small>
      </div>)}
      <div className="cost-line" style={{bottom: cost / scale * 100 + '%'}} />
    </div>
    <div className="cost-key">Installed cost {money(cost)}</div>
  </figure>;
}

export default function RoiCalculatorPage() {
  // Keep full precision in US gallons so changing display units never changes payback.
  const [values, setValues] = useState(defaults);
  const [metric, setMetric] = useState(false);
  const [drafts, setDrafts] = useState<Partial<Record<Field,string>>>({});
  const [touched, setTouched] = useState<Partial<Record<Field,boolean>>>({});
  const unit = metric ? 'L' : 'gal';
  const factor = metric ? litersPerGallon : 1;
  const factors = { volume: factor, price: 1 / factor, cost: 1 };
  const units = { volume: unit + '/day', price: 'USD/' + unit, cost: 'USD' };
  const limits = {
    volume: metric ? [500, 200000, 500] : [100, 50000, 100],
    price: metric ? [.01, 3, .01] : [.01, 10, .01],
    cost: [1000, 500000, 1000]
  };
  const recovered = values.volume * 0.0015 * 0.99 * 365;
  const annual = recovered * values.price;
  const months = values.cost * 12 / annual;
  const valid = fields.every(k => values[k] > 0 && Number.isFinite(values[k])) &&
    Number.isFinite(annual * 5) && Number.isFinite(months);

  function change(key: Field, raw: string) {
    setDrafts(prev => ({...prev, [key]: raw}));
    setValues(prev => ({...prev, [key]: Number(raw) / factors[key]}));
  }

  return <div className="roi">
    <h1>Vapor recovery calculator</h1>
    <p>Estimate the value of recovered fuel and how long it could take to cover your investment.</p>
    <div className="roi-layout">
      <form onSubmit={e=>e.preventDefault()} onReset={()=>{
        setValues(defaults); setMetric(false); setDrafts({}); setTouched({});
      }}>
        <div className="roi-row">
          <h2>Site inputs</h2>
          <button type="reset"><FiRotateCcw/> Reset</button>
        </div>
        <div className="roi-units" role="group" aria-label="Volume units">
          {['US gallons','Liters'].map((label,i)=><button key={label} type="button"
            aria-pressed={metric===Boolean(i)} onClick={()=>{
              if(metric===Boolean(i))return;
              setMetric(Boolean(i));
              setDrafts(prev=>({cost:prev.cost}));
            }}>{label}</button>)}
        </div>
        {fields.map(key=>{
          const [min,max,step] = limits[key];
          const amount = values[key] * factors[key];
          const display = drafts[key] ?? (amount ? Number(amount.toPrecision(7)).toString() : '');
          const error = touched[key] && !(amount>0);
          return <div key={key} className="roi-field">
            <div className="roi-row">
              <label htmlFor={key}>{labels[key]}</label>
              <div className="roi-number">
                <input id={key} type="number" step="any" inputMode="decimal" value={display}
                  aria-invalid={!!error} aria-describedby={key+'-unit'+(error?' '+key+'-error':'')}
                  onBlur={()=>setTouched(prev=>({...prev,[key]:true}))}
                  onChange={e=>change(key,e.target.value)}/>
                <span id={key+'-unit'}>{units[key]}</span>
              </div>
            </div>
            {error&&<p id={key+'-error'} role="alert">Enter a value greater than zero.</p>}
            <input type="range" aria-label={labels[key]+' in '+units[key]} min={min} max={max}
              step={step} value={Math.min(max,Math.max(min,amount))}
              onChange={e=>change(key,e.target.value)}/>
          </div>;
        })}
      </form>
      <section className="roi-result" aria-label="Recovery estimate">
        <div aria-live="polite" aria-atomic="true">
          <h2>Annual fuel value</h2>
          <strong>{valid ? money(annual) : '—'}</strong>
          <dl>
            <div><dt>Simple payback</dt><dd>{valid ? (months<.1?'<0.1':months.toFixed(1))+' months':'—'}</dd></div>
            <div><dt>Fuel recovered yearly</dt><dd>{valid ? number.format(recovered*factor)+' '+unit:'—'}</dd></div>
          </dl>
        </div>
        {valid?<Projection annual={annual} cost={values.cost}/>:<p role="status">Enter positive amounts in all three fields to see your estimate.</p>}
      </section>
    </div>
    <details>
      <summary>Calculation assumptions</summary>
      <p>Daily fuel volume × 0.15% assumed vapor loss × 99% assumed recovery × 365 days gives annual recovered volume. Fuel value uses the price you enter. Simple payback divides installed cost by monthly fuel value.</p>
      <p>The chart assumes constant throughput and price. These are gross estimates before operating, maintenance and financing costs.</p>
    </details>
  </div>;
}
