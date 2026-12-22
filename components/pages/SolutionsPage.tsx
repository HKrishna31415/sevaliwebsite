import React from 'react';
import {Link} from 'react-router-dom';
import {Directory,pillars} from '../Portfolio';
import ProcessPlayer from '../ProcessPlayer';

export default function SolutionsPage(){
  return <>
    <section className="solutions-intro band">
      <div>
        <h1>Solutions</h1>
        <p>Protect soil and water, recover lost fuel and improve efficiency across your site.</p>
        <Link to="/environmental-balance" className="cta">Explore EBD</Link>
      </div>
      <a href="#oil-water-separation" className="floating-lens" aria-label="Explore oil-water separation">
        <img src="/river.png" alt=""/>
      </a>
    </section>
    <ProcessPlayer/>
    <Directory items={[
      ['AI data brokering','Explore licensing opportunities for industrial records, inspection images and field footage.','/ai-data-brokering'],
      ...pillars.map(([name,description,,to,id])=>[name,description,to,id==='vapor-recovery'?'optimization':id]),
      ['Fire safety','Protect industrial cable systems with Stabiterm.','/fire-safety','fire-safety'],
      ['Environmental consulting','Assess emissions, carbon management and opportunities to improve fuel economy.','/contact','consulting']
    ]}/>
  </>;
}
