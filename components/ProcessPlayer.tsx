import React,{useEffect,useRef,useState} from 'react';
import {useMotionValue,useReducedMotion} from 'framer-motion';
import {FiPause,FiPlay,FiRotateCcw,FiZoomIn,FiZoomOut} from 'react-icons/fi';
import {Link} from 'react-router-dom';
import SeparatorDiagram from './SeparatorDiagram';
import StageThreeDiagram from './StageThreeDiagram';
import './process.css';

const descriptions=[
  ['Runoff enters','Water carries small oil droplets into the separator.'],
  ['Droplets merge','The cartridge brings small droplets together so they form larger drops.'],
  ['Oil rises','The larger drops float to the surface, where an optional skimmer collects the oil.'],
  ['Water leaves','Water flows under the baffle and out through the submerged intake.']
];
const recovery=[
  ['Fuel delivery','A tanker fills the underground storage tank.'],
  ['Vapor capture','Incoming gasoline displaces vapor into the recovery unit.'],
  ['Cooling and separation','Cooling condenses hydrocarbons. Liquid collects in the receiver as gas exits the separator.'],
  ['Fuel return','Recovered gasoline flows back into storage.']
];

export default function ProcessPlayer({standalone=false,inline}:{standalone?:boolean;inline?:'ows'|'vru'}){
  const reduced=useReducedMotion();
  const [vru,setVru]=useState(inline ? inline==='vru' : standalone||location.hash==='#vapor-recovery');
  const [playing,setPlaying]=useState(!reduced);
  const [zoom,setZoom]=useState(false);
  const viewport=useRef<HTMLDivElement>(null);
  const [visible,setVisible]=useState(false);
  const [stage,setStage]=useState(0);
  const progress=useMotionValue(.14);
  const root=useRef<HTMLElement>(null);
  const slider=useRef<HTMLInputElement>(null);
  const running=playing&&visible;
  useEffect(()=>{
    const observer=new IntersectionObserver(([e])=>setVisible(e.isIntersecting));
    observer.observe(root.current!);
    return ()=>observer.disconnect();
  },[]);
  useEffect(()=>progress.on('change',p=>{
    if(slider.current)slider.current.value=String(Math.round(p*1000));
    setStage(p<.27?0:p<.47?1:p<.8?2:3);
  }),[progress]);
  useEffect(()=>{
    if(!running)return;
    let frame=0,last=performance.now();
    function tick(t:number){
      progress.set((progress.get()+Math.min(64,t-last)/18000)%1);
      last=t;
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[running,progress]);
  function switchTo(next:boolean){
    setZoom(false);
    setVru(next);
    progress.set(.14);
  }
  useEffect(()=>{
    if(standalone||inline)return;
    const hash=()=>switchTo(location.hash==='#vapor-recovery');
    window.addEventListener('hashchange',hash);
    return ()=>window.removeEventListener('hashchange',hash);
  },[standalone,inline]);
  const [title,description]=(vru?recovery:descriptions)[stage];
  return <section ref={root} aria-label={vru?'Vapor recovery animation':'Oil-water separation animation'} className={inline?'process-inline':'process band'} id={inline?undefined:standalone?'recovery':'oil-water-separation'}>
    {!inline&&!standalone&&<div id="vapor-recovery" className="process-tabs">
      <button aria-pressed={!vru} onClick={()=>switchTo(false)}>Oil-water separation</button>
      <button aria-pressed={vru} onClick={()=>switchTo(true)}>Vapor recovery</button>
    </div>}
    <div className={inline?'':'process-layout'}>
      <div className="process-view">
        <div ref={viewport} className={zoom?'diagram zoom':'diagram'} tabIndex={zoom?0:-1}>
        {vru?<StageThreeDiagram progress={progress} playing={running} deliveryFocus reducedMotion={false} narrow={false} phase={stage?'operating':'delivery'}/>:<SeparatorDiagram progress={progress}/>}
        </div>
        <div className="transport">
          <button title={playing?'Pause':'Play'} onClick={()=>setPlaying(!playing)}>{playing?<FiPause/>:<FiPlay/>}</button>
          <input type="range" min="0" max="1000" defaultValue="140" ref={slider} aria-label="Process position" onChange={e=>{setPlaying(false);progress.set(Number(e.target.value)/1000)}}/>
          <button title="Restart" onClick={()=>{progress.set(0);setPlaying(true)}}><FiRotateCcw/></button>
          <button title={zoom?'Zoom out':'Zoom in'} onClick={()=>{
            setZoom(!zoom);
            requestAnimationFrame(()=>{
              const el=viewport.current!;
              el.scrollLeft=(el.scrollWidth-el.clientWidth)*(vru?(stage===0?.1:.97):.45);
              el.scrollTop=(el.scrollHeight-el.clientHeight)*(vru&&stage===2?0:.55);
            });
          }}>{zoom?<FiZoomOut/>:<FiZoomIn/>}</button>
        </div>
      </div>
      {!inline&&<div>
        <div className="process-step">
          <h2>{title}</h2><p>{description}</p>
        </div>
        {vru?<Link className="cta" to={standalone?'/roi-calculator':'/how-it-works'}>{standalone?'Estimate recovery':'Explore VRU'}</Link>:
          <a className="cta" href="https://www.youtube.com/watch?v=TpI-Rg6qAXo">Watch EcoLine video</a>}
      </div>}
    </div>
  </section>
}
