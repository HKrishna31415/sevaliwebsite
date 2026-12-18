import React, { useEffect, useId, useRef } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';
const labels:Record<string,string> = {
  diagramTitle:'Vapor recovery during delivery', diagramDescription:'A tanker fills the storage tank. Displaced vapor moves through the cooler and separator. Condensed fuel returns to storage.',
  storedFuel:'Stored fuel', tank:'Underground tank', gasoline:'Gasoline', tanker:'Delivery tanker',
  standby:'Standby', operating:'Recovering', cooling:'Cooling', separation:'Separation',
  condensate:'Condensate', unit:'Sevali VRU', vapor:'Vapor', gas:'Vent', liquid:'Recovered fuel'
};

const DELIVERY = 'M 132 313 V 340 Q 132 360 153 360 H 303 Q 325 360 325 383 V 530';
const VAPOR = 'M 600 435 V 174 Q 600 150 624 150 H 840';
const COOLING = 'M 840 150 H 882 V 134 H 907 V 161 H 932 V 134 H 957 V 161 H 982 V 134 H 1007 V 161 H 1040 V 200';
const RECYCLE = 'M 1011 229 H 994 V 184 H 881 V 150';
const GAS = 'M 1068 222 H 1102 Q 1120 222 1120 204 V 58';
const RETURN = 'M 1000 334 H 1120 Q 1140 334 1140 354 V 383 Q 1140 403 1120 403 H 775 Q 755 403 755 423 V 525';
// Leave room for the labels above the cabinet and below the tank.
const overviewFrame = [-20, -16, 1240, 656];
const tankFrame = [92, 112, 890, 528];
const recoveryFrame = [34, -10, 1178, 650];
const DROP = 'M 952 176 V 292';
const deliveryAmber = '#ffda70';
const vaporTeal = '#73f2d1';
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const smooth = (p: number, a: number, b: number) => { const v = ramp(p, a, b); return v * v * (3 - 2 * v); };

interface FlowProps {
  path: string;
  color: string;
  opacity: MotionValue<number>;
  count?: number;
  duration?: number;
  droplets?: boolean;
  continuous?: boolean;
}

/** Native SVG motion follows the actual pipe geometry and pauses with the scene. */
const Flow: React.FC<FlowProps> = ({ path, color, opacity, count = 7, duration = 2.4, droplets = false, continuous = false }) => (
  <motion.g style={{ opacity }} className="recovery-flow">
    <path d={path} stroke={color} strokeWidth={droplets ? 0 : 2} strokeOpacity="0.3" />
    {continuous ? (
      <path d={path} stroke={color} strokeWidth="3" strokeDasharray="32 40" strokeLinecap="round">
        <animate attributeName="stroke-dashoffset" from="72" to="0" dur={duration + 's'} repeatCount="indefinite" />
      </path>
    ) : Array.from({ length: count }, (_, i) => (
      <g key={i}>
        {droplets ? <path d="M 0 -7 C -2 -3 -4 0 -4 2 A 4 4 0 0 0 4 2 C 4 0 2 -3 0 -7 Z" fill={color} /> : <circle r={i % 3 === 0 ? 4 : 3} fill={color} />}
        <animateMotion path={path} dur={duration + 's'} begin={(-i * duration / count) + 's'} repeatCount="indefinite" calcMode="paced" />
      </g>
    ))}
  </motion.g>
);

const Wheel: React.FC<{ x: number; rotation: MotionValue<number> }> = ({ x, rotation }) => (
  <g transform={'translate(' + x + ' 336)'}>
    <circle r="27" fill="#0b1420" stroke="#61717d" strokeWidth="2" />
    <circle r="18" fill="#5e727c" stroke="#a1b3b9" />
    <motion.g style={{ rotate: rotation }}>
      <path d="M 0 -15 V 15 M -15 0 H 15 M -11 -11 11 11 M -11 11 11 -11" stroke="#273b49" strokeWidth="5" />
    </motion.g>
    <circle r="7" fill="#a9b9bb" stroke="#3e515e" strokeWidth="2" />
  </g>
);

interface Props {
  progress: MotionValue<number>;
  reducedMotion: boolean;
  narrow: boolean;
  playing: boolean;
  phase: string;
  deliveryFocus?: boolean;
}

const StageThreeDiagram: React.FC<Props> = ({ progress, reducedMotion, narrow, playing, phase, deliveryFocus = false }) => {
  const language = 'en';
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement>(null);
  const label = (key: string) => labels[key];
  const state = (p: number) => reducedMotion ? 1 : p;
  const truckX = useTransform(progress, p => -280 * (1 - smooth(state(p), 0, 0.11)));
  const wheelRotation = useTransform(truckX, x => x * 2.1);
  const deliveryOpacity = useTransform(progress, p => reducedMotion && deliveryFocus ? 1 : ramp(state(p), 0.12, 0.16) * (1 - ramp(state(p), deliveryFocus ? 0.41 : 0.35, deliveryFocus ? 0.46 : 0.39)));
  const hoseOpacity = useTransform(progress, p => reducedMotion && deliveryFocus ? 1 : ramp(state(p), 0.095, 0.13) * (1 - ramp(state(p), deliveryFocus ? 0.42 : 0.36, deliveryFocus ? 0.47 : 0.39)));
  const hoseDraw = useTransform(progress, p => ramp(state(p), 0.095, 0.14));
  const truckLevel = useTransform(progress, p => 221 + 63 * smooth(state(p), 0.14, deliveryFocus ? 0.42 : 0.35));
  const truckSurface = useTransform(truckLevel, y => 'M 85 ' + y + ' H 425');
  const initialTankLevel = deliveryFocus ? 523 : 542;
  const tankLevel = useTransform(progress, p =>
    initialTankLevel - (initialTankLevel - 490) * smooth(state(p), 0.14, deliveryFocus ? 0.43 : 0.37)
      - 3 * smooth(state(p), 0.83, 0.98));
  const tankSurface = useTransform(tankLevel, y => 'M 268 ' + y + ' Q 375 ' + (y - 4) + ' 490 ' + y + ' T 837 ' + y + ' V 584 H 268 Z');
  const headspaceHeight = useTransform(tankLevel, level => level - 427);
  const vaporOpacity = useTransform(progress, p => deliveryFocus ? ramp(state(p), 0.215, 0.34) : ramp(state(p), 0.265, 0.32));
  const coreOpacity = useTransform(progress, p => ramp(state(p), 0.43, 0.52));
  const doorOpacity = useTransform(progress, p => 1 - ramp(state(p), 0.47, 0.55));
  const doorX = useTransform(progress, p => -42 * smooth(state(p), 0.47, 0.55));
  const receiverLevel = useTransform(progress, p => 329 - 28 * smooth(state(p), 0.54, 0.72) + 23 * smooth(state(p), 0.80, 0.94));
  const returnOpacity = useTransform(progress, p => ramp(state(p), 0.79, 0.85));
  const gasOpacity = useTransform(progress, p => ramp(state(p), 0.56, 0.64));
  const recoveryHighlight = useTransform(progress, p => ramp(state(p), 0.91, 0.98));
  const zoom = (p: number) => smooth(p, 0.44, 0.54) * (1 - smooth(p, 0.75, 0.86));
  const cameraTransform = useTransform(progress, value => {
    const p = state(value);
    if (deliveryFocus) return 'none';
    if (narrow) {
      if (reducedMotion) return 'translate(5px, 85px) scale(0.6)';
      const focus = smooth(p, 0.28, 0.51);
      const wide = smooth(p, 0.77, 0.92);
      const scale = (0.97 + focus * 0.35) * (1 - wide) + 0.6 * wide;
      const x = (-15 - focus * 880) * (1 - wide) + 5 * wide;
      const y = (12 - focus * 8) * (1 - wide) + 85 * wide;
      return 'translate(' + x + 'px, ' + y + 'px) scale(' + scale + ')';
    }
    const z = reducedMotion ? 0 : zoom(p);
    return 'translate(' + (-750 * z) + 'px, ' + (8 * z) + 'px) scale(' + (1 + 0.65 * z) + ')';
  });
  const cameraBox = useTransform(progress, p => {
    if (!deliveryFocus) return narrow ? '0 0 730 610' : '-10 -12 1220 646';
    if (reducedMotion) return overviewFrame.join(' ');
    const revealTank = narrow ? 1 - smooth(p, 0, .015) : 0;
    const focusRecovery = smooth(p, .42, .58) * (1 - smooth(p, .72, .86));
    return overviewFrame.map((value, axis) => value
      + (tankFrame[axis] - value) * revealTank
      + (recoveryFrame[axis] - value) * focusRecovery).join(' ');
  });
  const vaporCloudTransform = useTransform(progress, p => 'translateY(' + (-14 * smooth(state(p), 0.14, 0.37)) + 'px)');
  const insideLabelsOpacity = useTransform(progress, p => reducedMotion ? 1 : ramp(p, 0.50, 0.57));
  const truckLabelOpacity = useTransform(progress, p =>
    deliveryFocus && !reducedMotion ? ramp(p, .055, .085) : 1);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (deliveryFocus) {
      svg.pauseAnimations();
      const seek = (value: number) => svg.setCurrentTime(value * 19);
      seek(reducedMotion ? 1 : progress.get());
      return reducedMotion ? undefined : progress.on('change', seek);
    }
    if (playing) svg.unpauseAnimations();
    else svg.pauseAnimations();
  }, [playing, deliveryFocus, progress, reducedMotion]);

  return (
    <motion.svg ref={svgRef} className="recovery-diagram" viewBox={cameraBox} fill="none" role="img" aria-labelledby={uid + '-title'} aria-describedby={uid + '-desc'} lang={language} data-camera={phase}>
      <title id={uid + '-title'}>{label('diagramTitle')}</title>
      <desc id={uid + '-desc'}>{label('diagramDescription')}</desc>
      <defs>
        <linearGradient id={uid + '-truck'} x1="0" y1="202" x2="0" y2="316" gradientUnits="userSpaceOnUse"><stop stopColor="#d5e2e3" /><stop offset=".3" stopColor="#8ba5ad" /><stop offset=".74" stopColor="#486673" /><stop offset="1" stopColor="#243e4b" /></linearGradient>
        <linearGradient id={uid + '-cabinet'} x1="840" y1="50" x2="1090" y2="360" gradientUnits="userSpaceOnUse"><stop stopColor="#597982" /><stop offset=".45" stopColor="#276359" /><stop offset="1" stopColor="#103833" /></linearGradient>
        <linearGradient id={uid + '-tanker-fuel'} x1="0" y1="210" x2="0" y2="310" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffda70" /><stop offset="1" stopColor="#885019" />
        </linearGradient>
        <linearGradient id={uid + '-fuel'} x1="0" y1="475" x2="0" y2="584" gradientUnits="userSpaceOnUse"><stop stopColor="#996729" /><stop offset="1" stopColor="#503817" /></linearGradient>
        <linearGradient id={uid + '-cold'} x1="860" y1="123" x2="1065" y2="168" gradientUnits="userSpaceOnUse"><stop stopColor="#063442" /><stop offset=".5" stopColor="#237a89" /><stop offset="1" stopColor="#183a48" /></linearGradient>
        <linearGradient id={uid + '-ground'} x1="0" y1="369" x2="0" y2="610" gradientUnits="userSpaceOnUse">
          <stop stopColor="#e1ede8" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <clipPath id={uid + '-tanker'}><rect x="86" y="207" width="339" height="100" rx="50" /></clipPath>
        <clipPath id={uid + '-tank'}><rect x="267" y="427" width="570" height="151" rx="75" /></clipPath>
        {deliveryFocus && <clipPath id={uid + '-headspace'}><motion.rect x="267" y="427" width="570" height={headspaceHeight} /></clipPath>}
        <clipPath id={uid + '-receiver'}><rect x="919" y="295" width="91" height="35" rx="3" /></clipPath>
      </defs>

      <motion.g className="recovery-diagram__camera" style={{ transform: cameraTransform, transformOrigin: '0px 0px' }}>
        {/* Section through the forecourt: delivery above, storage below. */}
        <g className="recovery-diagram__grade">
        <path d="M -1200 369 H 2500 V 610 H -1200 Z" fill={deliveryFocus ? 'url(#' + uid + '-ground)' : '#082f2b'} />
        <path d="M -1200 365 H 2500" stroke="#8399a3" strokeWidth="2" />
        <path d="M -1200 371 H 2500" stroke="#233944" strokeWidth="4" />
        <g stroke="#263c49" strokeWidth="2"><path d="M 52 420 h 26 M 127 536 h 13 M 190 465 h 15 M 904 490 h 18 M 972 559 h 12 M 1110 467 h 20 M 1006 416 h 15" /></g>
        </g>

        <rect x="260" y="420" width="584" height="165" rx="82.5" fill="#0c3933" stroke="#8ea5ad" strokeWidth="2.5" />
        <rect x="267" y="427" width="570" height="151" rx="75" stroke="#3c6071" strokeWidth="1.5"
          data-particle-tank={deliveryFocus ? true : undefined} />
        <g clipPath={'url(#' + uid + '-tank)'}>
          {deliveryFocus && <motion.rect x="267" y="427" width="570" height={headspaceHeight} fill="#3c94aa" fillOpacity=".26" data-particle-headspace />}
          <motion.path className="recovery-diagram__tank-fill" d={tankSurface} fill={'url(#' + uid + '-fuel)'} stroke="#eab66a" strokeWidth="2" />
          {deliveryFocus && <g clipPath={'url(#' + uid + '-headspace)'}>
            <motion.g className="recovery-diagram__vapor-dots" style={{ transform: vaporCloudTransform }} fill={vaporTeal}>
              {Array.from({ length: 46 }, (_, i) => (
                <circle key={i} cx={288 + (i * 79) % 532} cy={437 + (i * 29) % 90}
                  r={i % 6 === 0 ? 2.6 : i % 3 === 0 ? 1.9 : 1.35} opacity={.28 + (i % 5) * .105} />
              ))}
            </motion.g>
          </g>}
          {!deliveryFocus && <motion.g style={{ transform: vaporCloudTransform }} opacity="0.75">
            {Array.from({ length: 17 }, (_, i) => <g key={i}>
              <circle cx={320 + (i * 29) % 453} cy={447 + (i % 3) * 10} r={i % 3 === 0 ? 3.3 : 2.4} fill={vaporTeal} />
              <animateTransform attributeName="transform" type="translate" values="0 0;4 -5;0 0" dur={(2.5 + i % 4) + 's'} begin={(-i * .3) + 's'} repeatCount="indefinite" />
            </g>)}
          </motion.g>}
          <motion.path d="M 720 487 H 817" stroke="#f2bc66" strokeWidth="4" strokeLinecap="round" style={{ opacity: recoveryHighlight }} />
        </g>
        <g>
          {deliveryFocus && <text x="450" y="465" className="recovery-diagram__stored-label">{{
            en: 'Vapor space', 'zh-CN': '储罐油气空间', ar: 'حيز البخار',
          }[language]}</text>}
          <text x="495" y="559" className="recovery-diagram__label recovery-diagram__stored-label" fill="#fff0d7">{label('storedFuel')}</text>
          <text x="551" y="607" className="recovery-diagram__label">{label('tank')}</text>
        </g>
        <path d="M 311 420 v -33 h 28 v 33 M 586 420 v -33 h 28 v 33 M 741 420 v -33 h 28 v 33" fill="#1b3543" stroke="#79939e" strokeWidth="2" />
        <path d="M 304 383 h 42 M 579 383 h 42 M 734 383 h 42" stroke="#abc1c8" strokeWidth="3" />

        {/* Base pipework and independent streams. */}
        <g className="recovery-diagram__infrastructure">
        <path d="M 325 369 V 530" stroke="#66503a" strokeWidth="9" />
        <path d={VAPOR} stroke="#285568" strokeWidth="10" strokeLinecap="round"
          data-particle-vapor-line={deliveryFocus ? true : undefined} />
        <path d={VAPOR} stroke="#507b87" strokeWidth="2" strokeDasharray={deliveryFocus ? undefined : '3 9'} />
        <path d={RETURN} stroke="#59503e" strokeWidth="10" strokeLinecap="round" />
        <path d={RETURN} stroke="#a18a63" strokeWidth="2" />
        <path d={GAS} stroke="#465d6b" strokeWidth="7" strokeLinecap="round" />
        <path d="M 1108 55 h 24 M 1114 50 h 12" stroke="#a8c0c9" strokeWidth="3" strokeLinecap="round" />
        <motion.g style={{ opacity: hoseOpacity }}>
          <motion.path d={DELIVERY} stroke="#111e27" strokeWidth="15" strokeLinecap="round" style={{ pathLength: hoseDraw }} />
          <motion.path d={DELIVERY} stroke="#8e6d49" strokeWidth="7" strokeLinecap="round" style={{ pathLength: hoseDraw }} />
        </motion.g>
        <Flow path={DELIVERY} continuous={deliveryFocus} color={deliveryAmber} opacity={deliveryOpacity} count={9} duration={1.8} />
        <Flow path={VAPOR} color={vaporTeal} opacity={vaporOpacity} count={deliveryFocus ? 25 : 11} duration={2.6} />
        <Flow path={RETURN} continuous={deliveryFocus} color="#ffd085" opacity={returnOpacity} count={10} duration={2.7} />
        <Flow path={GAS} continuous={deliveryFocus} color="#b7cbd4" opacity={gasOpacity} count={4} duration={2} />
        <motion.g style={{ opacity: vaporOpacity }}><path d="m 591 264 9 -12 9 12 M 725 141 l 12 9 -12 9" stroke={vaporTeal} strokeWidth="2.5" strokeLinejoin="round" /></motion.g>
        <motion.g style={{ opacity: returnOpacity }}><path d="m 891 394 -12 9 12 9 M 746 496 l 9 12 9 -12" stroke="#ffe1a7" strokeWidth="2.5" strokeLinejoin="round" /></motion.g>

        </g>
        {/* Detailed side elevation of the tanker, with a visible unloading cutaway. */}
        <motion.g className="recovery-diagram__truck" style={{ x: truckX }}>
          <ellipse cx="304" cy="365" rx="232" ry="8" fill="#000712" opacity=".7" />
          <rect x="75" y="199" width="357" height="117" rx="58.5" fill={'url(#' + uid + '-truck)'} stroke="#a7bec3" strokeWidth="2" />
          <g clipPath={'url(#' + uid + '-tanker)'}>
            <rect x="86" y="207" width="339" height="100" fill="#193e46" />
            <motion.rect className="recovery-diagram__truck-fill" x="86" y={truckLevel} width="339" height="106" fill={'url(#' + uid + '-tanker-fuel)'} />
            <motion.path d={truckSurface} stroke="#ffc877" strokeWidth="2" />
            <path d="M 151 205 V 308 M 357 205 V 308" stroke="#a0bbc0" strokeOpacity=".6" strokeWidth="6" />
            <motion.text x="252" y="265" textAnchor="middle" fill="#fff3dc" fontSize="19" fontWeight="500"
              style={{ opacity: truckLabelOpacity }}>{label('gasoline')}</motion.text>
          </g>
          <path d="M 132 201 h 240" stroke="#e4ecec" strokeWidth="2" />
          <path d="M 181 196 v -7 h 37 v 7 M 306 196 v -7 h 37 v 7" fill="#718e97" stroke="#b1c5ca" />
          <path d="M 90 316 H 452 V 330 H 90 Z" fill="#344b57" stroke="#8aa0a9" />
          <path d="M 432 249 H 487 L 535 285 V 331 H 432 Z" fill="#678e9b" stroke="#b8cbd0" strokeWidth="2" />
          <path d="M 443 260 H 481 L 516 286 H 443 Z" fill="#0e3344" stroke="#a0c0c9" />
          <path d="M 481 260 V 286 M 443 295 H 479 V 319 H 443 Z" stroke="#8fadb9" />
          <path d="M 509 312 H 535 V 321 H 509 Z" fill="#e7d8a9" />
          <path d="M 455 300 h 12 M 536 333 h -15" stroke="#d2e0e0" strokeWidth="3" />
          <path d="M 89 300 h 10 v 12 h -10 Z" fill="#c08069" />
          <Wheel x={141} rotation={wheelRotation} /><Wheel x={361} rotation={wheelRotation} /><Wheel x={480} rotation={wheelRotation} />
          <path d="M 126 306 v 11 h 12 v -11" fill="#acc1bf" stroke="#324f59" />
          <motion.text x="258" y="173" className="recovery-diagram__label"
            style={{ opacity: truckLabelOpacity }}>{label('tanker')}</motion.text>
        </motion.g>

        {/* Station unit. Its front panel moves aside to reveal the working process. */}
        <g className="recovery-diagram__infrastructure">
        <path d="M 840 49 854 39 H 1101 L 1090 49 Z" fill="#8aa0a6" stroke="#bacacd" />
        <path d="M 1090 49 1101 39 V 348 L 1090 357 Z" fill="#294553" stroke="#7a97a0" />
        <rect x="840" y="49" width="250" height="307" rx="3" fill={'url(#' + uid + '-cabinet)'} stroke="#a8bec4" strokeWidth="2" />
        <path d="M 851 356 v 8 h 25 v -8 M 1055 356 v 8 h 25 v -8" fill="#7d959e" />
        <rect x="853" y="62" width="111" height="34" rx="2" fill="#081e2b" stroke="#799da7" />
        <rect x="860" y="69" width="97" height="20" rx="1" fill={phase === 'delivery' ? '#244a54' : '#1c716d'} />
        <text x="908" y="83" fill="#d1f4e2" fontSize="9" textAnchor="middle">{label(phase === 'delivery' ? 'standby' : 'operating')}</text>
        <circle cx="978" cy="79" r="4" fill={phase === 'delivery' ? '#89979a' : '#74e5ae'} />
        <circle cx="993" cy="79" r="4" fill="#d3b37b" /><circle cx="1008" cy="79" r="4" fill="#a67a70" />
        <path d="M 1036 66 h 37 M 1036 74 h 37 M 1036 82 h 37 M 1036 90 h 37" stroke="#9db2b9" strokeWidth="2" />
        <rect x="851" y="108" width="228" height="236" rx="2" fill="#062d29" stroke="#5d8190" />

        <rect x="862" y="125" width="192" height="47" rx="5" fill={'url(#' + uid + '-cold)'} stroke="#648f9c" />
        <path d={COOLING} stroke="#5f939f" strokeWidth="5" strokeLinejoin="round" />
        <rect x="1011" y="200" width="57" height="51" rx="4" fill="#193e50" stroke="#86a6b4" strokeWidth="1.5" />
        <path d="M 1022 206 v 39 M 1031 206 v 39 M 1040 206 v 39 M 1049 206 v 39 M 1058 206 v 39" stroke="#85aebe" strokeWidth="2" />
        <path d={RECYCLE} stroke="#a5986c" strokeWidth="2" strokeDasharray="4 4" />
        <path d="M 1068 222 H 1090 M 952 172 V 293 M 965 331 V 334 H 1090" stroke="#5c7986" strokeWidth="4" />
        <circle cx="890" cy="230" r="24" fill="#102c3b" stroke="#608597" strokeWidth="2" />
        <motion.g style={{ opacity: coreOpacity }}>
          <g>
            <path d="M 890 230 C 870 225 874 211 881 212 C 892 213 887 223 890 230 M 890 230 C 907 215 917 226 912 232 C 903 240 898 230 890 230 M 890 230 C 895 250 881 253 878 247 C 873 237 885 236 890 230" fill="#a0ccd4" />
            <animateTransform attributeName="transform" type="rotate" from="0 890 230" to="360 890 230" dur="1.3s" repeatCount="indefinite" />
          </g>
          <circle cx="890" cy="230" r="5" fill="#c6dde1" />
          <rect x="862" y="125" width="192" height="47" rx="5" fill="#48daed" fillOpacity=".1" stroke="#79d7e3" />
        </motion.g>
        <path d="M 879 260 h 22 M 879 265 h 22" stroke="#517a8d" strokeWidth="2" />
        <rect x="914" y="290" width="101" height="45" rx="4" fill="#142e38" stroke="#b7a078" strokeWidth="1.5" />
        <g clipPath={'url(#' + uid + '-receiver)'}><motion.rect className="recovery-diagram__receiver-fill" x="919" width="91" y={receiverLevel} height="44" fill="#e8b665" fillOpacity=".9" /></g>
        <path d="M 1025 299 v 29 M 1021 299 h 8 M 1021 306 h 8 M 1021 313 h 8 M 1021 320 h 8 M 1021 328 h 8" stroke="#9cb2b5" strokeWidth="1.5" />
        <Flow path={COOLING} continuous={deliveryFocus} color="#83eeff" opacity={coreOpacity} count={7} duration={2.3} />
        <Flow path={RECYCLE} continuous={deliveryFocus} color="#d4bd78" opacity={gasOpacity} count={4} duration={2.4} />
        <Flow path={DROP} continuous={deliveryFocus} color="#ffd383" opacity={coreOpacity} count={4} duration={1.6} droplets />
        <Flow path="M 1015 314 H 1050 V 334 H 1090" continuous={deliveryFocus} color="#ffd383" opacity={returnOpacity} count={3} duration={1.3} />
        <motion.g style={{ opacity: insideLabelsOpacity }}>
          <text x="958" y="119" className="recovery-diagram__inside-label">{label('cooling')}</text>
          <text x="1038" y="194" className="recovery-diagram__inside-label">{label('separation')}</text>
          <text x="964" y="280" className="recovery-diagram__inside-label recovery-diagram__fuel-label">{label('condensate')}</text>
        </motion.g>
        <motion.g className="recovery-diagram__door" style={{ opacity: doorOpacity, x: doorX }}>
          <rect x="852" y="109" width="225" height="234" rx="2" fill={'url(#' + uid + '-cabinet)'} stroke="#8aa5af" strokeWidth="1.5" />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={'M 871 ' + (133 + i * 16) + ' h 175'} stroke="#96acb4" strokeWidth="2" />)}
          <path d="M 1061 210 v 33" stroke="#d3dfe1" strokeWidth="4" strokeLinecap="round" />
          <text x="962" y="329" textAnchor="middle" fontSize="10" fill="#d3e0e4">Sevali Energy</text>
        </motion.g>
        <g fill="#c1d0d3"><circle cx="846" cy="57" r="2" /><circle cx="1084" cy="57" r="2" /><circle cx="846" cy="348" r="2" /><circle cx="1084" cy="348" r="2" /></g>
        <text x="965" y="24" className="recovery-diagram__unit-label">{label('unit')}</text>
        <text x="718" y="128" className="recovery-diagram__label recovery-diagram__vapor-label">{label('vapor')}</text>
        <text x="1140" y="35" className="recovery-diagram__small">{label('gas')}</text>
        <motion.text x="969" y="437" className="recovery-diagram__label recovery-diagram__fuel-label"
          style={deliveryFocus ? { opacity: returnOpacity } : undefined}>{label('liquid')}</motion.text>
        </g>
      </motion.g>
    </motion.svg>
  );
};
export default StageThreeDiagram;
