import React, {useState} from 'react';
import {Link, NavLink, useLocation, useSearchParams} from 'react-router-dom';
import {FiChevronDown, FiRotateCcw} from 'react-icons/fi';
import {contactInfo} from '../../data/siteContent';
import './dataBroker.css';

const root = '/ai-data-brokering';
const pages = { '': 'Calculator', sell: 'License your data', buy: 'Source data', rates: 'Market rates', rights: 'Rights checklist' };
// Public holder offers, except audio (completed sales). USD quartiles, 22 Dec 2026.
const markets = [
  {name:'Inspection images', unit:'image', quantity:10000, low:.13, mid:.47, high:1.5, count:9},
  {name:'Video footage', unit:'video hour', quantity:100, low:60, mid:95, high:134, count:13},
  {name:'Company records', unit:'whole company', quantity:1, low:131000, mid:300000, high:548000, count:110},
  {name:'Source code', unit:'repository', quantity:5, low:1478, mid:2121, high:18000, count:11},
  {name:'Speech recordings', unit:'audio hour', quantity:50, low:45, mid:73, high:1523, count:10, sales:true},
];
const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2}).format;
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

function Calculator({kind,onKind}:{kind:number;onKind:(n:number)=>void}){
  const market=markets[kind];
  const [quantity,setQuantity]=useState(String(market.quantity));
  const [offer,setOffer]=useState('');
  const [touched,setTouched]=useState(false);
  const count=Number(quantity);
  const valid=count>0 && count<=1e9 && (market.unit.endsWith('hour') || Number.isInteger(count));
  const low=count*market.low, mid=count*market.mid, high=count*market.high;
  const position=(amount:number)=>Math.min(100,Math.max(0,100*(amount-low)/(high-low)));
  return <div className="broker-tool">
    <form onSubmit={e=>e.preventDefault()} onReset={e=>{
      e.preventDefault();
      if(kind!==0){onKind(0);return;}
      setQuantity(String(market.quantity));
      setOffer('');
      setTouched(false);
    }}>
      <div className="flex justify-between items-center gap-3">
        <h2>Dataset details</h2>
        <button type="reset" className="flex items-center gap-2 min-h-11"><FiRotateCcw/> Reset</button>
      </div>
      <label htmlFor="market">Data type</label>
      <div className="relative">
        <select id="market" value={kind} onChange={e=>onKind(Number(e.target.value))}>
          {markets.map((m,i)=><option key={m.name} value={i}>{m.name}</option>)}
        </select>
        <FiChevronDown className="absolute end-4 top-4 pointer-events-none" aria-hidden="true"/>
      </div>
      <label htmlFor="quantity">Quantity ({market.unit === 'whole company'?'companies':market.unit==='repository'?'repositories':market.unit+'s'})</label>
      <input id="quantity" type="number" step={market.unit.endsWith('hour')?'any':1} value={quantity}
        aria-invalid={touched&&!valid} onBlur={()=>setTouched(true)} onChange={e=>setQuantity(e.target.value)}/>
      {touched&&!valid&&<div role="alert">Enter a positive {market.unit.endsWith('hour')?'quantity':'whole number'} up to 1 billion.</div>}
      <label htmlFor="offer">Total offer in USD (optional)</label>
      <input id="offer" type="number" min="0" step=".01" placeholder="Compare an offer" value={offer} onChange={e=>setOffer(e.target.value)}/>
    </form>
    <section className="broker-output" aria-live="polite">
      <h2>Indicative license value</h2>
      {valid ? <>
        <strong>{usd(mid)}</strong>
        <p>{count.toLocaleString('en-US')} × {usd(market.mid)} per {market.unit}</p>
        <div className="broker-scale" aria-hidden="true"><i style={{left:position(mid)+'%'}}/></div>
        <div className="flex justify-between gap-3">
          <div>Lower quartile<br/><b>{usd(low)}</b></div>
          <div className="text-right">Upper quartile<br/><b>{usd(high)}</b></div>
        </div>
        {offer!==''&&<p className="mt-4">{Number(offer)<0?'Enter a non-negative offer.':
          'Your offer is '+(Number(offer)<low?'below':Number(offer)>high?'above':'within')+' the middle 50% of reference prices ('+usd(Number(offer)/count)+' per '+market.unit+').'}</p>}
      </>:<p>Enter a valid quantity to see the estimate.</p>}
      <p className="broker-note">Based on {market.count} {market.sales?'recorded sales':'offers to data holders'} for {kind===0?'images':market.name.toLowerCase()}. This is a benchmark, not a purchase offer.</p>
    </section>
  </div>;
}

export default function DataBrokerPage(){
  const {pathname}=useLocation();
  const page=pathname.replace(/\/$/,'').split('/').pop()!;
  const guide=page==='sell'||page==='buy'||page==='rights'?page:null;
  const [params,setParams]=useSearchParams();
  const index=Math.max(0,markets.findIndex(m=>m.unit===params.get('unit')));
  const mail='mailto:'+contactInfo.email+'?subject='+encodeURIComponent(page==='buy'?'AI dataset sourcing brief':'AI data licensing inquiry');
  return <div className="broker">
    <h1>AI data brokering</h1>
    <p>Explore what an industrial dataset could be worth, or outline the data you need to train and evaluate an AI model.</p>
    <nav aria-label="AI data brokering">
      {Object.entries(pages).map(([key,title])=><NavLink key={key} end to={key?root+'/'+key:root}>{title}</NavLink>)}
    </nav>
    {guide ? <>
      <h2>{pages[guide]}</h2>
      {guides[guide].map(([title,text])=><section key={title} className="broker-row"><h3>{title}</h3><p>{text}</p></section>)}
      <p>For a first conversation, share a description only. Leave out raw records, personal details and confidential files.</p>
      <a className="cta mt-5" href={mail}>{guide==='buy'?'Email a sourcing brief':'Discuss licensing with Sevali'}</a>
    </> : <>
      {page==='rates'?<>
        <h2>Market rates in USD</h2>
        {markets.map(m=><section key={m.name} className="broker-row">
          <h3><Link to={root+'?unit='+encodeURIComponent(m.unit)}>{m.name}</Link></h3>
          <p>{usd(m.mid)} per {m.unit} (median)<br/>Middle 50%: {usd(m.low)} to {usd(m.high)}<br/>{m.count} {m.sales?'sales':'offers to holders'}</p>
        </section>)}
      </>:<Calculator key={index} kind={index} onKind={i=>setParams({unit:markets[i].unit},{replace:true})}/>}
      <p className="broker-source">Source: <a href="https://aidata.broker/rates">AIData.Broker market rates</a>, 22 December 2026. The calculator multiplies the published quartiles and median by quantity. It does not adjust for exclusivity, label quality or usage rights. Company figures cover entire archives, not individual records.</p>
      <Link to={root+'/sell'} className="cta mt-5">Prepare a dataset for licensing</Link>
    </>}
  </div>;
}
