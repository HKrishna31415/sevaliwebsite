import React from 'react';
import {Link} from 'react-router-dom';
import {industryGroups} from '../data/siteContent';

export const pillars=[
  ['Environmental','Address soil contamination, odor and oily wastewater.','EBD Platform','/environmental-balance','station-environmental-balance'],
  ['Optimization','Recover vapor from fuel storage and transfer.','Vapor recovery','/how-it-works','vapor-recovery'],
  ['Efficiency','Reduce fuel losses and estimate their cost.','ROI calculator','/roi-calculator','fuel-economy-emissions']
];

export function Directory({title,items}:{title?:string;items:string[][]}){
  return <section className="band directory">
    {title&&<h2>{title}</h2>}
    {items.map(([name,summary,to,id])=><div key={name} id={id} className="pair">
      <h3>{to?<Link to={to}>{name}</Link>:name}</h3><p>{summary}</p>
    </div>)}
  </section>
}

export function Sectors(){
  return <Directory title="Where we work" items={industryGroups.filter(item=>item.title!=='Gas Stations').map(item=>[item.title,item.summary])}/>
}

export function Separation(){
  return <section id="oil-water-separation" className="band tint pair">
    <iframe title="EcoLine oil-water separation demonstration" className="aspect-video w-full" loading="lazy" allowFullScreen src="https://www.youtube.com/embed/TpI-Rg6qAXo"/>
    <div><h2>Oil-water separation</h2>
      <p>EcoLine separates oil from runoff in new or existing tanks. See the flow path and cartridge design in the demonstration.</p>
      <a href="https://www.youtube.com/watch?v=TpI-Rg6qAXo" className="cta">Watch EcoLine on YouTube</a>
    </div>
  </section>
}

export function Proof(){
  return <section className="band pair deep">
    <div><h2>10,248 liters recovered</h2>
    <p>A Saudi fuel site handled 1.3 million liters in June 2024. Its vapor recovery unit recovered an average of over 340 liters per day.</p>
    <Link to="/roi-calculator" className="cta">Estimate your recovery</Link></div>
    <iframe title="Sevali Energy vapor recovery video" className="aspect-video w-full" loading="lazy" allowFullScreen src="https://www.youtube.com/embed/560Ph0VHnw4"/>
  </section>
}
