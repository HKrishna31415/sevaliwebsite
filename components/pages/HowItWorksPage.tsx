import React from 'react';
import {Directory,Proof} from '../Portfolio';
import ProcessPlayer from '../ProcessPlayer';

export default function HowItWorksPage(){
  return <>
    <section className="band tint"><h1>Vapor recovery</h1>
      <p>See how a condensation unit captures gasoline vapor during delivery and returns recovered fuel to storage.</p>
    </section>
    <ProcessPlayer standalone/>
    <Directory items={[
      ['System maintenance','Prepare equipment records and operating history for your service visit.','/maintenance'],
      ['Field projects','Review recovery data and testing from fuel sites.','/projects']
    ]}/>
    <Proof photo/>
  </>;
}
