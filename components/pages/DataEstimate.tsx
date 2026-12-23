import React, { useRef, useState } from 'react';
import { FiChevronDown, FiRotateCcw } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { Market, markets, number, parseAmount, root, usd } from './brokerMarkets';

function example(market: Market) {
  return { quantity: number(market.quantity), minutes: false, offer: '', perUnit: false };
}

type Draft = ReturnType<typeof example>;

export function useEstimates() {
  const [drafts, setDrafts] = useState(() => markets.map(example));
  function update(index: number, changes: Partial<Draft>) {
    setDrafts(all => all.map((draft, i) => i === index ? { ...draft, ...changes } : draft));
  }
  return { drafts, update };
}

type Benchmark = {
  low: number; mid: number; high: number; rateUnit: string; plural: string;
};

export function Estimate({ market, count, offer, title, evidence, source }: {
  market: Benchmark; count: number; offer: number | null; title: string; evidence: string; source?: string;
}) {
  const { low, mid, high, rateUnit, plural } = market;
  const price = count * mid;
  const amount = count === 1 ? rateUnit : plural;
  const gap = offer === null ? 0 : (Math.round(offer * 100) - Math.round(price * 100)) / 100;
  const rows = [
    { label: 'Lower', value: low * count },
    { label: 'Median', value: price },
    { label: 'Upper', value: high * count },
  ];
  if (offer !== null) rows.push({ label: 'Your offer', value: offer });
  const ceiling = Math.max(count * high, offer ?? 0);

  return <>
    <h2>{title}</h2>
    <output className={price >= 1e8 ? 'db-large-amount' : undefined}>{usd(price)}</output>
    <p>{count === 1 ? 'Median per ' + rateUnit : count.toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' ' + amount + ' × ' + usd(mid) + ' per ' + rateUnit}</p>
    <figure>
      <figcaption>Price comparison (USD)</figcaption>
      {rows.map(({ label, value }) => <div className="db-bar" key={label}>
        <span>{label}</span>
        <div><i style={{ width: value / ceiling * 100 + '%' }}/></div>
        <b>{usd(value)}</b>
      </div>)}
    </figure>
    {offer !== null && <p className="db-difference">
      {gap === 0 ? 'Your offer matches the median.' : usd(Math.abs(gap)) + (gap < 0 ? ' below' : ' above') + ' the median.'}
      {count !== 1 && ' That works out to ' + usd(offer / count) + ' per ' + rateUnit + '.'}
    </p>}
    <p className="db-evidence">
      {evidence} The middle half ranged from {usd(low)} to {usd(high)} per {rateUnit}.
      {' '}This is not a purchase offer.
    </p>
    {source ? <a href={source} target="_blank" rel="noopener noreferrer">AIData.Broker benchmarks, 22 Dec 2026</a> :
      <Link to={root + '/rates'}>View benchmark data</Link>}
  </>;
}

export default function DataEstimate({ kind, choose, estimates }: {
  kind: number;
  choose: (index: number) => void;
  estimates: ReturnType<typeof useEstimates>;
}) {
  const market = markets[kind];
  const draft = estimates.drafts[kind];
  const { quantity, minutes, offer, perUnit } = draft;
  const change = (patch: Partial<Draft>) => estimates.update(kind, patch);
  const [seen, setSeen] = useState({ quantity: false, offer: false });
  const duration = market.plural === 'hours';
  const value = parseAmount(quantity);
  const count = minutes ? value / 60 : value;
  const valid = count <= 1e9 && (duration ? count >= 1 / 3600 : count > 0 && Number.isInteger(count));
  const hasOffer = offer.trim() !== '';
  const bid = parseAmount(offer);
  const validBid = !hasOffer || (bid >= 0 && (perUnit && valid ? bid * count : bid) <= 1e12);
  const quote = hasOffer && validBid ? bid * (perUnit ? count : 1) : null;
  const quantityError = seen.quantity && !valid;
  const offerError = seen.offer && !validBid;
  const { rateUnit } = market;
  const unit = minutes ? 'minutes' : market.plural;
  const result = useRef<HTMLElement>(null);

  function showEstimate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSeen({ quantity:true, offer:true });
    if (!valid || !validBid) {
      e.currentTarget.querySelector<HTMLInputElement>(valid ? '#offer' : '#quantity')?.focus();
      return;
    }
    result.current?.focus({ preventScroll: true });
    result.current?.scrollIntoView({ block: 'nearest' });
  }

  return <div className="db-tool">
    <form noValidate onSubmit={showEstimate}
      onReset={e => {
        e.preventDefault();
        change(example(market));
        setSeen({ quantity:false, offer:false });
      }}>
      <div className="db-heading">
        <h2>Your dataset</h2>
        <button type="reset" title="Restore the example for this data type"><FiRotateCcw/> Reset example</button>
      </div>
      <fieldset className="db-types">
        <legend>What kind of data do you have?</legend>
        <div>
          {markets.map(({ name, icon: Icon }, i) => <button key={name} type="button"
            onClick={() => choose(i)} aria-pressed={i === kind}><Icon aria-hidden="true"/>{name}</button>)}
        </div>
      </fieldset>
      <label htmlFor="quantity">{market.label}</label>
      <div className="db-entry">
        <input id="quantity" inputMode={duration ? 'decimal' : 'numeric'} value={quantity}
          aria-invalid={quantityError} aria-describedby="quantity-help quantity-error"
          onFocus={e => {
            if (!minutes && value === market.quantity) e.currentTarget.select();
          }}
          onBlur={() => {
            setSeen(s => ({ ...s, quantity:true }));
            if (valid && Number.isInteger(value)) change({quantity:number(value)});
          }}
          onChange={e => change({ quantity:e.target.value })}/>
        {duration ? <select value={unit} aria-label="Duration unit"
          onChange={e => {
            const next = e.target.value === 'minutes';
            change({minutes:next, quantity:valid ? number(next ? count * 60 : count) : quantity});
          }}>
          <option value="hours">Hours</option><option value="minutes">Minutes</option>
        </select> : <span>{value === 1 ? rateUnit : unit}</span>}
      </div>
      <div id="quantity-error" role="alert">{quantityError &&
        (count > 1e9 ? 'Enter no more than 1,000,000,000 ' + market.plural + '.' :
        duration ? 'Enter at least one second of runtime in ' + unit + '.' :
        'Enter a whole number greater than zero, such as ' + number(market.quantity) + '.')}</div>
      <p id="quantity-help">{market.hint}</p>
      <label htmlFor="offer">Buyer’s offer <span>(optional)</span></label>
      <div className="db-entry">
        <span>USD</span>
        <input id="offer" inputMode="decimal" value={offer}
          placeholder={'e.g. ' + (valid && !perUnit ? number(count * market.mid) : number(market.mid))}
          aria-invalid={offerError} aria-describedby="offer-help offer-error"
          onBlur={() => setSeen(s => ({ ...s, offer:true }))}
          onChange={e => change({ offer:e.target.value })}/>
        <select aria-label="Offer basis" value={perUnit ? 'unit' : 'total'}
          onChange={e => {
            const next = e.target.value === 'unit';
            change({ perUnit: next, offer: valid && quote !== null ? number(next ? quote / count : quote) : offer });
          }}>
          <option value="total">Total</option><option value="unit">Per {rateUnit}</option>
        </select>
      </div>
      <div id="offer-error" role="alert">{offerError && 'Enter a non-negative USD amount with a total of up to $1 trillion.'}</div>
      <p id="offer-help">{perUnit ? 'Enter the price for one ' + rateUnit + '. We multiply it by the dataset size.' :
        'Enter the price for the entire collection, or leave it blank for a market estimate.'}</p>
      <div className="db-summary">
        <button type="submit" className="db-jump">
          View estimate
          <span>{valid && usd(count * market.mid)}<FiChevronDown aria-hidden="true"/></span>
        </button>
      </div>
    </form>
    <section className="db-result" ref={result} tabIndex={-1} aria-label="Valuation" aria-live="polite">
      {valid ? <Estimate market={market} count={count} offer={quote}
        title={market.basis === 'creator payments' ? 'Creator payment comparison' : 'Market benchmark'}
        evidence={'Based on ' + market.count + ' published ' + market.basis + '.'}/> :
        <><h2>Market benchmark</h2><p>Enter the {duration ? 'duration in ' : 'number of '}{unit} to see a price range.</p></>}
    </section>
  </div>;
}
