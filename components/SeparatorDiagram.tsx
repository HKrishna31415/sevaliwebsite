import React, {useEffect,useId,useRef} from 'react';
import {MotionValue} from 'framer-motion';

const inlet='M12 196 H201 Q230 196 230 228 V358 Q230 388 268 388 H500';
const outlet='M508 388 H937 Q979 388 979 350 V231 Q979 214 1001 214 H1198';
const oil='M513 385 C599 369 599 243 667 219 Q694 208 741 208';
const skim='M744 208 H800 V97 H1084 V140';

function Stream({route,color,count,duration,radius=5}:{route:string;color:string;count:number;duration:number;radius?:number}){
  return <g fill={color}>{Array.from({length:count},(_,i)=>
    <circle key={i} r={radius*(i%3===0?1:.72)}>
      <animateMotion path={route} dur={duration+'s'} begin={-duration*i/count+'s'} repeatCount="indefinite"/>
    </circle>)}</g>;
}

export default function SeparatorDiagram({progress}:{progress:MotionValue<number>}){
  const id=useId();
  const ref=useRef<SVGSVGElement>(null);
  useEffect(()=>{
    const svg=ref.current!;
    svg.pauseAnimations();
    const seek=(p:number)=>svg.setCurrentTime(p*18);
    seek(progress.get());
    return progress.on('change',seek);
  },[progress]);
  return <svg ref={ref} viewBox="0 0 1210 640" role="img" aria-label="Oil-water separator cutaway. Oily runoff passes through a coalescing cartridge. Oil rises to the skimmer while water leaves through the submerged outlet." fill="none">
    <defs>
      <linearGradient id={id+'water'} x2="0" y2="1">
        <stop stopColor="#228d93"/><stop offset="1" stopColor="#09424e"/>
      </linearGradient>
      <linearGradient id={id+'steel'}>
        <stop stopColor="#456f70"/><stop offset=".34" stopColor="#d4e8df"/><stop offset="1" stopColor="#54827f"/>
      </linearGradient>
      <pattern id={id+'mesh'} width="16" height="22" patternUnits="userSpaceOnUse">
        <path d="M0 0L16 11 0 22M16 0L0 11 16 22" stroke="#cdf3e7" strokeWidth="2"/>
      </pattern>
    </defs>
    <rect x="130" y="146" width="939" height="399" rx="68" fill="#123c38" stroke="#afc7bf" strokeWidth="6"/>
    <rect x="145" y="207" width="909" height="322" rx="51" fill={'url(#'+id+'water)'}/>
    <path d="M190 206H1005" stroke="#7de5ea" strokeWidth="4"/>
    <path d="M490 206Q615 194 742 203T909 203V230H490Z" fill="#ffca58" opacity=".9"/>
    <path d="M347 154V325M907 154V328" stroke="#bbe1d8" strokeWidth="9"/>
    {['M12 196 H201 Q230 196 230 228 V300','M979 317 V231 Q979 214 1001 214 H1198',skim].map((d,i)=>
      <g key={i}><path d={d} stroke="#9ec3bb" strokeWidth={i===2?22:44}/><path d={d} stroke="#103937" strokeWidth={i===2?15:34}/></g>)}
    <path d="M711 188H763L750 224H724Z" fill="#ead49a" stroke="#fff0cc" strokeWidth="3"/>
    <rect x="1038" y="116" width="96" height="60" rx="10" fill="#123c38" stroke="#ccdfd5" strokeWidth="3"/>
    <rect x="1044" y="146" width="84" height="24" rx="6" fill="#e5ab45"/>
    <rect x="397" y="179" width="110" height="334" rx="10" fill="#194c4d" stroke="#d3f5eb" strokeWidth="3"/>
    <rect x="403" y="192" width="98" height="308" fill={'url(#'+id+'mesh)'}/>
    {[163,498].map(y=><rect key={y} x="383" y={y} width="139" height="22" rx="5" fill={'url(#'+id+'steel)'}/>)}
    <path d="M365 142H540M417 141V116H488V141" stroke="#acccc5" strokeWidth="9"/>
    <Stream route={inlet} color="#ffda70" count={19} duration={6}/>
    <Stream route={oil} color="#ffda70" count={7} duration={6} radius={10}/>
    <Stream route={skim} color="#ffda70" count={9} duration={6}/>
    <Stream route={outlet} color="#80f9ef" count={22} duration={6} radius={7}/>
    <g fill="#103833" fontSize="27" textAnchor="middle">
      <text x="112" y="109">Oily runoff</text>
      <text x="452" y="87">Cartridge</text>
      <text x="925" y="60" fill="#895600">Optional oil skimmer</text>
      <text x="453" y="597">Coalescence</text>
      <text x="738" y="300" fill="#fff1c3">Oil rises</text>
      <text x="976" y="597" fill="#076d65">Water outlet</text>
    </g>
  </svg>
}
