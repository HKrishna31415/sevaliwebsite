import React,{useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {FiPause,FiPlay} from 'react-icons/fi';
import Water from './Water';
import LiquidLens from './LiquidLens';

const scenes=['/river.png','/sevaliOEMfactory.jpeg','/miami-ebd-ground-placement.jpg'];
export default function Hero({industries=false}){
  const [index,setIndex]=useState(0);
  const [paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>setPaused(media.matches);
    media.addEventListener('change',change);
    return ()=>media.removeEventListener('change',change);
  },[]);
  useEffect(()=>{
    if(paused)return;
    const timer=setInterval(()=>setIndex(i=>(i+1)%scenes.length),10000);
    return ()=>clearInterval(timer);
  },[paused]);
  return <section className={industries?'landscape band':'landscape band home-glass'}>
    {scenes.map((src,i)=><img key={src} src={src} fetchPriority={i?'low':'high'} alt="" style={{opacity:i===index?1:0}}/>)}
    {industries&&!paused&&<Water/>}
    <div className={industries?'':'lens-copy'}>
      {!industries&&<LiquidLens paused={paused} index={index}/>}
      {industries?<><h1>Industries</h1><p>From irrigation channels to refinery drains, water quality depends on what happens upstream.</p></>:
      <><h1>Environmental technology<br/>for <em>cleaner operations.</em></h1>
      <p>Sevali Energy helps farms, utilities and industrial operators treat soil and water, reduce emissions and recover fuel.</p></>}
      <Link to="/environmental-balance" className="cta">{industries?'Explore EBD applications':'Explore EBD'}</Link>
      <Link to="/solutions" className="underline underline-offset-4">All solutions</Link>
    </div>
    <button onClick={()=>setPaused(!paused)} aria-label={paused?'Play background':'Pause background'}>{paused?<FiPlay/>:<FiPause/>}</button>
  </section>
}
