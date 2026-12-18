import React from 'react';
import PageHero from '../PageHero';
import {Directory,pillars,Separation} from '../Portfolio';

export default function SolutionsPage(){
  return <>
    <PageHero title="Solutions" subtitle="Find the right technology for the conditions at your site."/>
    <Directory items={pillars.map(([name,description,,to,id])=>[name,description,to,id])}/>
    <Separation/>
    <Directory items={[
      ['Fire safety','Protect industrial cable systems with Stabiterm.','/fire-safety','fire-safety'],
      ['Environmental consulting','Assess emissions, carbon management and opportunities to improve fuel economy.','/contact']
    ]}/>
  </>;
}
