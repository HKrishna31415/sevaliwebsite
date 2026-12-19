import React,{useEffect,useRef,useState} from 'react';
import {FiX,FiPause,FiPlay,FiRotateCcw} from 'react-icons/fi';
import './ecoline.css';

const chapters = [
  [0,'EcoLine B'],[13,'Assembly'],[53,'Commissioning'],[92,'Operation'],[115,'Spill control'],[145,'Maintenance']
] as const;
const cues: [number,string][] = [
  [0,'A coalescing oil-water separator in a cylindrical tank.'],
  [13,'The tank has openings for the inlet and outlet.'],
  [18,'Two oil-resistant gaskets seal the pipe openings.'],
  [24,'The HDPE inlet directs incoming water down into the tank.'],
  [30,'The coalescing assembly fits against the outlet.'],
  [40,'Four anchor bolts secure the assembly to the tank.'],
  [53,'A close look at the float mechanism inside the outlet chamber.'],
  [62,'The retaining pin holds the linkage in place.'],
  [72,'The float moves with the liquid level. Its linkage operates the outlet closure.'],
  [81,'Clean water fills the tank before operation.'],
  [92,'Rain and wash water carry oil from paved surfaces into the drain.'],
  [103,'Oil droplets combine in the cartridge and rise. Water leaves through the outlet chamber.'],
  [115,'During normal flow the float keeps the outlet open.'],
  [124,'A spill increases the thickness of the oil layer. The float descends as the oil-water boundary falls.'],
  [135,'The linkage closes the outlet to contain the spill.'],
  [145,'The cartridge can be removed from above for service.'],
  [155,'The cartridge is lifted clear of the housing.'],
  [159,'The removable media can be rinsed and reused.'],
  [167,'EcoLine B oil-water separation.']
];
const clock=(s:number)=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const active=(list:readonly (readonly [number,string])[],t:number)=>list.reduce((i,[at],j)=>at<=t?j:i,0);

function Scene({t}:{t:number}){
  const ramp=(a:number,b:number)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
  const ease=(a:number,b:number)=>{const x=ramp(a,b);return x*x*(3-2*x)};
  const span=(a:number,b:number)=>ease(a,a+1)*(1-ease(b-1,b));
  const intro=1-ease(10,13)+ease(166,169);
  const assembled=(at:number)=>intro+(1-intro)*ease(at,at+4);
  const close=span(53,81);
  const yard=span(92,113);
  const service=ease(145,150)*(1-ease(166,169));
  const lift=ease(150,156)*(1-ease(166,169));
  const wash=span(158,167);
  const filled=1-ease(12,14)+ease(81,89)*(1-service);
  const surface=480-254*filled;
  const spill=ease(123,137)*(1-ease(145,150));
  const oil=(ease(96,112)*14+spill*91)*(1-ease(145,150));
  const shut=ease(133,136)*(1-ease(145,150));
  const flow=span(94,136);
  const zoom=1+close*.95-yard*.39-lift*.32;
  const shiftX=500-zoom*(500+close*168+lift*64);
  const shiftY=280-zoom*(280-close*45-yard*144-lift*176);
  const pipe=assembled(24), unit=assembled(30), seals=assembled(18);
  const id=React.useId();
  const paint=(key:string)=>'url(#'+id+key+')';
  return <svg viewBox="0 0 1000 560" role="img" aria-label={cues[active(cues,t)][1]} fill="none">
    <defs>
      {[
        ['shell','#859b99','#e1eae7','#b4c5c2','#738c89'],
        ['tank','#334e50','#638283','#819e99','#3b585b'],
        ['steel','#476663','#f3f9f5','#91acaa','#3c5e61'],
        ['pipe','#0e3437','#466865','#204544','#082f30'],
        ['blue','#167e90','#57cbda','#268fa5','#11586e']
      ].map(([key,...colors])=><linearGradient key={key} id={id+key}>
        {colors.map((c,i)=><stop key={i} offset={i/3} stopColor={c}/>)}
      </linearGradient>)}
      <pattern id={id+'mesh'} width="9" height="10" patternUnits="userSpaceOnUse">
        <path d="M0 0L9 5 0 10M9 0L0 5 9 10" stroke="#e8ffff" strokeWidth=".9"/>
      </pattern>
      <clipPath id={id+'body'}><path d="M248 126H752V452A252 50 0 0 1 248 452Z"/></clipPath>
    </defs>
    <g opacity={yard}>
      <path d="M25 178H975L914 236H80Z" fill="#dbe5df"/>
      <path d="M78 178V95H253V178M302 178V59H437V178M564 178V65H877V178" fill="#b9cdc7" stroke="#698782" strokeWidth="3"/>
      {[105,183,321,380,586,749].map(x=><path key={x} d={'M'+x+' 176v-67h41v67'} fill="#315955"/>)}
      {[550,738].map(x=><g key={x} transform={'translate('+x+' 130)'}>
        <path d="M0 25L23 21 42 0H91L114 21 132 26V43H0Z" fill="#e6a632"/>
        <path d="M33 20L48 5H86L104 20Z" fill="#164642"/>
        {[26,108].map(a=><circle key={a} cx={a} cy="44" r="12" fill="#183638"/>)}
      </g>)}
      {Array.from({length:80},(_,i)=><path key={i} d={'M'+(60+i*113%900)+' '+((t*136+i*43)%179)+'l-6 13'} stroke="#299ab1" strokeWidth="2"/>)}
      <path d="M840 192H259V326H343" stroke="#456966" strokeWidth="18"/>
      <path d="M840 192H259V326H343" stroke="#ffce64" strokeWidth="7" strokeDasharray="13 18" strokeDashoffset={-t*90}/>
      <text x="720" y="46">Vehicle wash</text>
    </g>
    <g transform={'translate('+shiftX+' '+shiftY+') scale('+zoom+')'}>
      <ellipse cx="500" cy="493" rx="304" ry="33" fill="#14342f" opacity=".08"/>
      <path d="M220 128H780V459A280 64 0 0 1 220 459Z" fill={paint('shell')}/>
      <ellipse cx="500" cy="128" rx="280" ry="64" fill="#dce6e1" stroke="#92aaa5"/>
      <ellipse cx="500" cy="128" rx="252" ry="50" fill={paint('tank')}/>
      <g clipPath={paint('body')}>
        <rect x="248" y="125" width="504" height="396" fill={paint('tank')}/>
        <g opacity={filled}>
          <rect x="248" y={surface} width="504" height="320" fill={paint('blue')}/>
          <ellipse cx="500" cy={surface} rx="252" ry="36" fill="#83dfe4" opacity=".75"/>
          <g opacity={Math.min(1,oil/6)}>
            <rect x="248" y={surface} width="504" height={oil} fill="#ecad37" opacity=".92"/>
            <ellipse cx="500" cy={surface} rx="252" ry="35" fill="#ffce67"/>
            <ellipse cx="500" cy={surface+oil} rx="252" ry="32" fill="#f4b645" opacity=".74"/>
          </g>
        </g>
      </g>
      {[233,767].map((x,i)=><g key={x}>
        <ellipse cx={x} cy="211" rx="13" ry="26" fill="#23403e"/>
        <ellipse cx={x+(i?1:-1)*90*(1-seals)} cy="211" rx="14" ry="30" stroke="#112927" strokeWidth="9" opacity={ease(17,18)+intro}/>
      </g>)}
      <g opacity={assembled(23)} transform={'translate('+(-118*(1-pipe))+' 0)'}>
        <path d="M105 211H305Q324 211 324 230V310" stroke="#143837" strokeWidth="44"/>
        <path d="M105 203H306Q332 203 332 229V310" stroke="#527673" strokeWidth="9"/>
        <ellipse cx="105" cy="211" rx="9" ry="22" fill="#0c2524" stroke="#61827c" strokeWidth="3"/>
      </g>
      <g opacity={assembled(29)} transform={'translate(0 '+(-348*(1-unit))+')'}>
        <rect x="665" y="191" width="223" height="40" fill={paint('pipe')}/>
        <path d="M552 148H727V434H552Z" fill="#173d3e" fillOpacity=".73" stroke="#d1e5db" strokeWidth="4"/>
        {[555,718].map(x=><rect key={x} x={x} y="141" width="12" height="302" fill={paint('steel')}/>)}
        {[144,430].map(y=><rect key={y} x="546" y={y} width="191" height="13" rx="3" fill={paint('steel')}/>)}
        {[558,724].map(x=>[150,436].map(y=><circle key={x+'-'+y} cx={x+(x<600?-90:90)*(1-assembled(40))} cy={y} r="6" fill="#d9e7de" stroke="#365550" strokeWidth="2" opacity={assembled(39)}/>))}
        <path d="M667 165V380" stroke="#afcdc6" strokeWidth="3"/>
        <path d={'M630 151H706L680 '+(238+oil)+'V'+(284+oil)} stroke="#dcefe9" strokeWidth="3"/>
        <g transform={'translate(0 '+(oil+42*(1-filled)*(1-close))+')'}>
          <rect x="648" y="197" width="39" height="73" rx="15" fill={paint('pipe')} stroke="#a5bcb9" strokeWidth="2"/>
          <path d="M648 236H687" stroke="#ffe098" strokeWidth="3"/>
        </g>
        <path d="M706 189V233" stroke="#ffd05e" strokeWidth="9" transform={'rotate('+(65*(1-shut))+' 706 189)'}/>
        <g transform={'translate('+(-62*(1-ease(62,68)))+' 0)'} opacity={1-span(54,62)}>
          <path d="M615 151H657" stroke="#ffce67" strokeWidth="6"/><circle cx="614" cy="151" r="5" stroke="#ffc455" strokeWidth="3"/>
        </g>
        <g transform={'translate('+(-110*lift)+' '+(-346*lift)+')'}>
          <rect x="566" y="162" width="63" height="261" rx="3" fill={paint('blue')} stroke="#bde8ec" strokeWidth="4"/>
          <rect x="568" y="166" width="59" height="253" fill={paint('mesh')}/>
          {[162,245,330,418].map(y=><rect key={y} x="563" y={y} width="68" height="8" fill={paint('steel')}/>)}
          <path d="M567 164V126H629V164" stroke="#799d97" strokeWidth="6"/>
        </g>
      </g>
      <g opacity={flow}>
        <path d="M114 211H302Q324 211 324 230V353Q324 379 369 379H693V210H889" stroke="#93fff5" strokeWidth="6" strokeDasharray="13 19" strokeDashoffset={-t*92}/>
        {Array.from({length:32},(_,i)=>{
          const p=(t*.19+i/32)%1;
          return <circle key={i} cx={322+240*p} cy={315+72*Math.sin(Math.PI*p)+i%4*8} r={2+i%3} fill="#ffd367"/>
        })}
        {Array.from({length:12},(_,i)=>{
          const p=(t*.34+i/12)%1;
          return <circle key={i} cx={548-60*p+i%3*10} cy={371-(140-oil)*p} r={5+p*4} fill="#ffcb52"/>
        })}
      </g>
      <g opacity={span(81,90)}><path d="M105 211H305Q324 211 324 230V470" stroke="#88e8f5" strokeWidth="15" strokeDasharray="17 7" strokeDashoffset={-t*150}/></g>
      <g opacity={wash}>
        <path d="M10 83Q197 89 194 -98L270 -92" stroke="#1e715a" strokeWidth="19"/>
        <path d="M237 -95L300 -91" stroke="#405e62" strokeWidth="29"/>
        {Array.from({length:16},(_,i)=><path key={i} d={'M300 -91L461 '+(-144+i*13)} stroke="#27b8d4" strokeWidth="3" strokeDasharray="10 19" strokeDashoffset={-t*255}/>)}
      </g>
      <g opacity={span(14,50)}>
        <text x="172" y="157">Inlet</text><text x="837" y="157">Outlet</text>
      </g>
      <g opacity={close} stroke="white" strokeWidth="4" paintOrder="stroke"><text x="573" y="122">Cartridge</text><text x="710" y="122">Float</text></g>
      <text x="842" y="263" opacity={shut}>Closed</text>
      <text x="500" y="43" opacity={intro}>EcoLine B</text>
    </g>
  </svg>
}

export default function EcoLineFilm(){
  const dialog=useRef<HTMLDialogElement>(null);
  const [time,setTime]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [open,setOpen]=useState(false);
  const chapter=active(chapters,time);
  useEffect(()=>{
    if(!playing)return;
    let last=performance.now(), frame=0;
    function draw(now:number){
      if(now-last>=32){
        const delta=Math.min(.15,(now-last)/1000);
        last=now;
        setTime(t=>Math.min(170,t+delta));
      }
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
    return ()=>cancelAnimationFrame(frame);
  },[playing]);
  useEffect(()=>{if(time>=170)setPlaying(false)},[time]);
  return <>
    <button className="cta" onClick={()=>{
      setTime(0);setOpen(true);
      setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches);
      dialog.current?.showModal();
    }}>Watch EcoLine B (2:50)</button>
    <dialog className="eco-film" ref={dialog} aria-label="EcoLine B animation" onClose={()=>{setPlaying(false);setOpen(false)}}>
      {open&&<>
        <div className="eco-head"><strong>EcoLine B</strong><button title="Close" onClick={()=>dialog.current?.close()}><FiX/></button></div>
        <div className="eco-body">
          <Scene t={time}/>
          <div className="eco-caption"><h3>{chapter?chapters[chapter][1]:'Oil-water separation'}</h3>
            <p>{cues[active(cues,time)][1]}</p>
          </div>
        </div>
        <div className="transport">
          <button title={playing?'Pause film':'Play film'} onClick={()=>{if(time>=170)setTime(0);setPlaying(!playing)}}>{playing?<FiPause/>:<FiPlay/>}</button>
          <input aria-label="EcoLine playback position" type="range" min="0" max="170" step="0.1" aria-valuetext={clock(time)} value={time} onChange={e=>setTime(Number(e.target.value))}/>
          <time>{clock(time)} / 2:50</time>
          <button title="Replay film" onClick={()=>{setTime(0);setPlaying(true)}}><FiRotateCcw/></button>
        </div>
        <div className="eco-scenes">
          {chapters.map(([at,label],i)=><button key={at} aria-current={i===chapter?'step':undefined} onClick={()=>setTime(at)}>{label}</button>)}
        </div>
      </>}
    </dialog>
  </>
}
