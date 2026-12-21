import React from 'react';
import Hero from '../Hero';
import CompanyDirectory, {CompanyLogos} from '../CompanyDirectory';
import {Link} from 'react-router-dom';
import {pillars,Proof,Sectors,Separation} from '../Portfolio';

export default function HomePage(){
  return <>
    <Hero/>
    <CompanyLogos/>
    <section className="band pillars">
      {pillars.map(([title,summary,label,to])=><div key={title}>
        <h3>{title}</h3><p>{summary}</p><Link to={to}>{label}</Link>
      </div>)}
    </section>
    <section className="band pair tint">
      <div><h2>Environmental Balance Devices</h2>
      <p>EBD brings soil, water and odor management into one field program. Explore potential uses from farm irrigation to industrial wastewater.</p>
      <Link className="cta" to="/environmental-balance">Explore the EBD platform</Link></div>
      <figure><img width="600" height="420" loading="lazy" src="/miami-ebd-soil-placement.jpg" alt="Technician placing a device into soil"/><figcaption>Miami / EBD soil placement</figcaption></figure>
    </section>
    <Sectors/><Separation/><Proof/>
    <CompanyDirectory/>
  </>;
}
