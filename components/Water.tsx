import React,{useEffect,useRef} from 'react';

// Transparent caustics over the photos, so WebGL is never needed to see the hero.
const fragment = `
precision highp float;
uniform vec2 size, pointer;
uniform float time, pulse;
void main(){
  vec2 uv = gl_FragCoord.xy / size;
  vec2 p = uv * vec2(size.x/size.y,1.);
  float r = distance(p,pointer);
  float t = time*.55;
  vec2 q = p*8.;
  for(int i=1;i<5;i++){
    float n=float(i);
    q+=.65*vec2(sin(q.y*n*.68+t),cos(q.x*n*.55-t));
  }
  float light = pow(1.-abs(sin(q.x+q.y+t)),7.);
  float ring = pow(max(0.,cos(70.*r-7.*time)),5.)*exp(-4.*r)*pulse;
  float glow = light*.21*smoothstep(.1,.8,uv.x)*(1.-uv.y*.75)+ring*.65;
  gl_FragColor=vec4(mix(vec3(.43,1.,.91),vec3(1.,.85,.48),ring),glow);
}`;

export default function Water(){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current!;
    const host=canvas.parentElement!;
    const gl=canvas.getContext('webgl',{antialias:false,premultipliedAlpha:false});
    if(!gl)return;
    const program=gl.createProgram()!;
    function attach(type:number,source:string){
      const shader=gl!.createShader(type)!;
      gl!.shaderSource(shader,source);
      gl!.compileShader(shader);
      gl!.attachShader(program,shader);
      gl!.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,'attribute vec2 pos; void main(){gl_Position=vec4(pos,0.,1.);}');
    attach(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
    gl.useProgram(program);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,'pos');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    const [time,size,pointer,pulse]=['time','size','pointer','pulse'].map(k=>gl.getUniformLocation(program,k));
    const resize=new ResizeObserver(()=>{
      const scale=Math.min(1,1100/host.clientWidth);
      canvas.width=Math.round(host.clientWidth*scale);
      canvas.height=Math.round(host.clientHeight*scale);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(size,canvas.width,canvas.height);
    });
    resize.observe(host);
    let frame=0,last=-100,moved=-5000;
    function move(e:PointerEvent){
      const rect=host.getBoundingClientRect();
      gl!.uniform2f(pointer,(e.clientX-rect.left)/rect.height,(rect.bottom-e.clientY)/rect.height);
      moved=performance.now();
    }
    function draw(now:number){
      frame=requestAnimationFrame(draw);
      if(now-last<32)return;
      last=now;
      gl!.uniform1f(time,now/1000);
      gl!.uniform1f(pulse,Math.max(0,1-(now-moved)/1600));
      gl!.drawArrays(gl!.TRIANGLES,0,3);
    }
    const visible=new IntersectionObserver(([entry])=>{
      cancelAnimationFrame(frame);
      if(entry.isIntersecting)frame=requestAnimationFrame(draw);
    });
    visible.observe(host);
    host.addEventListener('pointermove',move);
    return ()=>{
      host.removeEventListener('pointermove',move);
      visible.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    }
  },[]);
  return <canvas ref={ref} aria-hidden="true"/>;
}
