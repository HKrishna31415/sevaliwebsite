import React, { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { contactInfo } from '../../data/siteContent';
import DataEstimate, { useEstimates } from './DataEstimate';
import GuidedValuation, { useValuation } from './GuidedValuation';
import { markets, marketLink, root, usd } from './brokerMarkets';
import './dataBroker.css';

const pages = {
  '': 'Guided valuation', quick: 'Quick estimate', rates: 'Market rates', sell: 'License data', buy: 'Source data', rights: 'Rights checklist',
};

const guides = {
  sell: [
    ['Define the collection','Start with one use case. A pipeline inspection archive, for example, could help train a model to identify corrosion. Count distinct images and record which defects have been confirmed by inspectors.'],
    ['Describe quality and coverage','List capture dates, locations by region, equipment types, resolution and label quality. Note duplicates, missing periods and any records that cannot be shared.'],
    ['Compare licensing terms','Separate a limited evaluation from a training license. Compare duration, exclusivity, permitted models, redistribution and future updates before comparing prices.'],
  ],
  buy: [
    ['Specify the model task','Describe the decision the model needs to make. For a water treatment model, specify sensor types, sampling intervals and which events need verified labels.'],
    ['Set acceptance criteria','Quantify required coverage, error tolerance, languages and file formats. Define a small evaluation sample and separate training records from test cases.'],
    ['Outline the license','Identify who will access the data, where it will be stored, the intended use, retention period and whether you need recurring deliveries. Include a budget and target date.'],
  ],
  rights: [
    ['Ownership and permission','Identify who collected each part of the dataset. Check contracts with employees, customers and contractors for restrictions on licensing or AI training.'],
    ['Privacy and confidentiality','Flag personal information, identifiable voices, faces, sensitive site details and commercial secrets. Have a qualified reviewer assess permissions and any redaction needs.'],
    ['Access and retention','Document approved recipients, security controls, storage locations, deletion requirements and how access will be revoked. Resolve outstanding questions before sharing samples.'],
  ],
};


const briefs = {
  sell: ['Data type and size', 'Time period and quality', 'Available usage rights', 'Preferred license terms'],
  buy: ['Model task', 'Data format and volume', 'Quality criteria', 'Intended use', 'Budget and delivery date'],
  rights: ['Dataset description', 'Ownership and permissions', 'Restrictions and open questions'],
};

function RateTable() {
  return <>
    <h2>Rates per unit in USD</h2>
    <p>Check who received the payment. Asking prices and offers are not sales. Creator payments cover production work, not a license.</p>
    <div className="db-rates">
      {markets.map(m => <section className="db-rate" key={m.unit}>
        <div><h3>{m.name === 'Records' ? 'Company records' : m.name}</h3>
          <p>Per {m.rateUnit} ({m.count} {m.basis})</p></div>
        <div><span>Median</span><b>{usd(m.mid)}</b></div>
        <div><span>Middle 50%</span><b>{usd(m.low)} to {usd(m.high)}</b></div>
        <Link to={marketLink(m)} aria-label={'Estimate value for ' + m.name}>Use rate</Link>
      </section>)}
    </div>
  </>;
}

function Guide({ page, checked, toggle }: {
  page: keyof typeof guides; checked: string[]; toggle: (id: string) => void;
}) {
  const items = guides[page];
  const email = page === 'buy' ? 'AI dataset sourcing brief' : 'AI data licensing inquiry';
  const body = briefs[page].map(prompt => prompt + ': ').join('\n\n');
  const mail = 'mailto:' + contactInfo.email + '?subject=' + encodeURIComponent(email) + '&body=' + encodeURIComponent(body);
  return <div className="db-guide">
    <section>
      <h2>{page === 'buy' ? 'Prepare a sourcing brief' : page === 'sell' ? 'Prepare a dataset for licensing' : 'Review sharing permissions'}</h2>
      {items.map(([title, text]) => <label key={title}>
        <input type="checkbox" checked={checked.includes(title)} onChange={() => toggle(title)}/>
        <span><b>{title}</b>{text}</span>
      </label>)}
    </section>
    <aside>
      <h3>{items.filter(([title]) => checked.includes(title)).length} of {items.length} reviewed</h3>
      <p>Start with a description of the data. Leave out raw files, personal information and confidential details.</p>
      <a className="cta" href={mail}>{page === 'buy' ? 'Draft a sourcing brief' : 'Draft an inquiry'}</a>
      <p>{contactInfo.email}</p>
    </aside>
  </div>;
}

export default function DataBrokerPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const page = pathname.replace(/\/$/, '').slice(root.length + 1);
  const guide = page === 'sell' || page === 'buy' || page === 'rights' ? page : null;
  const [params, setParams] = useSearchParams();
  const [lastKind, setLastKind] = useState(0);
  const [checked, setChecked] = useState<string[]>([]);
  const estimates = useEstimates();
  const valuation = useValuation();
  const calculator = page === 'quick';
  const kind = Math.max(0, markets.findIndex(m => m.unit === params.get('unit')));
  useEffect(() => {
    if (calculator) setLastKind(kind);
  }, [calculator, kind]);

  if (!page && params.has('unit')) return <Navigate replace to={marketLink(markets[kind])}/>;
  const destination = (key: string) => key === 'quick' ? marketLink(markets[calculator ? kind : lastKind]) :
    key ? root + '/' + key : root;
  const description = guide ? {
    sell: 'Describe your collection, its quality and the rights you can offer a buyer.',
    buy: 'Define what you need for model training or testing before requesting a dataset.',
    rights: 'Identify open questions about ownership, privacy and access before sharing files.',
  }[guide] : page === 'rates' ? 'Explore the price benchmarks behind the calculator.' :
    calculator ? 'Compare a buyer’s offer with published rates for your data type.' :
    'Explore what your data could be worth for AI training and what you need to license it.';

  return <div className="broker">
    <header>
      <h1>AI data brokering</h1>
      <p>{description}</p>
    </header>
    <nav aria-label="AI data brokering">
      {Object.entries(pages).map(([key,title]) =>
        <NavLink key={key} end to={destination(key)}>{title}</NavLink>)}
      <select aria-label="AI data brokering section" value={page}
        onChange={e => navigate(destination(e.target.value))}>
        {Object.entries(pages).map(([key,title]) => <option key={key} value={key}>{title}</option>)}
      </select>
    </nav>
    {guide ? <Guide page={guide} checked={checked} toggle={title => setChecked(list =>
      list.includes(title) ? list.filter(t => t !== title) : [...list, title])}/> : <>
      {!page ? <GuidedValuation state={valuation}/> : page === 'rates' ? <RateTable/> :
        <DataEstimate key={kind} kind={kind} estimates={estimates}
          choose={i => setParams({unit:markets[i].unit}, {replace:true})}/>}
      <details>
        <summary>How the estimates are calculated</summary>
        <p>Quick estimates multiply the quantity by the lower quartile, median and upper quartile of the published rates. The middle half of the observations falls between the quartiles. Actual deals can fall outside this range.</p>
        <p>Guided valuations use your usable quantity. For a whole business archive, peak team size selects a group of comparable valuations instead of general offers. Individual engineering collections require a separate review.</p>
        <p>Ownership, privacy and suitability checks can put a comparison on hold. Quality, geography and license terms inform the review, without automatic price premiums. These are Sevali comparisons, not appraisals or guaranteed sales.</p>
        <p>Sources: AIData.Broker <a href="https://aidata.broker/rates">market rates</a> and <a href="https://aidata.broker/valuation-findings">company valuations</a>, 22 December 2026. Answers stay in this page until you reload or leave.</p>
      </details>
      <div className="db-next">
        <Link className="cta" to={root+'/sell'}>Prepare to license data</Link>
        <Link to={root+'/buy'}>Looking to buy data?</Link>
      </div>
    </>}
  </div>;
}
