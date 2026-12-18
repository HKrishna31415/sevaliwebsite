import React from 'react';
import PageHero from '../PageHero';
import {Directory,Separation} from '../Portfolio';
import {resources} from '../../data/siteContent';

export default function ResourcesPage(){
  return <>
    <PageHero title="Technical resources" subtitle="Plan a project, estimate recovery or prepare for service."/>
    <Directory items={resources.map(r=>[r.title,r.description,r.to])}/>
    <Separation/>
  </>;
}
