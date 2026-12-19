import React, { useEffect, useRef } from 'react';

const fragment = `
precision highp float;
uniform sampler2D scene;
uniform vec2 size, cursor;
uniform float time;
void main(){
  vec2 uv=gl_FragCoord.xy/size;
  vec2 p=uv*2.-1.;
  p-=vec2(.018*sin(time),.025*cos(time*.87))+.025*cursor;
  float a=atan(p.y,p.x);
  float edge=.912+.028*sin(3.*a+time)+.016*cos(4.*a-time*.83)+.01*sin(6.*a+time*.77);
  float d=edge-length(p);
  if(d<0.)discard;
  vec2 n=normalize(p+vec2(.0001));
  float rim=exp(-d*21.);
  float lens=sin(3.14*pow(rim,.55));
  vec2 sampleAt=uv-n*(.07*lens+.02)+.017*cursor;
  vec3 c=texture2D(scene,sampleAt).rgb;
  c.r=texture2D(scene,sampleAt+.005*lens*n).r;
  c.b=texture2D(scene,sampleAt-.005*lens*n).b;
  float shine=dot(n,normalize(vec2(-.75,.9)+.56*cursor));
  vec3 tint=mix(vec3(.21,.93,.78),vec3(1.,.82,.37),smoothstep(-.35,.65,shine));
  vec3 glass=mix(vec3(.008,.15,.13),c,.21+.55*lens);
  glass+=tint*(.055+.34*rim+.28*lens*pow(abs(shine),4.));
  glass+=vec3(.94,.99,1.)*(.68*exp(-d*195.)+.48*pow(abs(shine),16.)*lens);
  glass+=tint*.17*exp(-85.*abs(d-.047))*max(0.,shine);
  gl_FragColor=vec4(glass,smoothstep(0.,3./size.x,d));
}`;

export default function LiquidLens({paused,index}:{paused:boolean;index:number}){
  const ref=useRef<HTMLCanvasElement>(null);
  const state=useRef({paused,index});
  useEffect(()=>{state.current={paused,index}},[paused,index]);
  useEffect(()=>{
    const canvas=ref.current!;
    const host=canvas.closest('section')!;
    const images=host.querySelectorAll('img');
    const gl=canvas.getContext('webgl',{antialias:false,premultipliedAlpha:false});
    if(!gl)return;
    const program=gl.createProgram()!;
    for(const [type,source] of [
      [gl.VERTEX_SHADER,'attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}'],
      [gl.FRAGMENT_SHADER,fragment]
    ] as const){
      const shader=gl.createShader(type)!;
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
    gl.useProgram(program);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,'pos');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    const [size,time,cursor]=['size','time','cursor'].map(name=>gl.getUniformLocation(program,name));
    const texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    const crop=document.createElement('canvas');
    const ctx=crop.getContext('2d')!;
    let current=-1, frame=0, last=0, elapsed=0, x=0,y=0,tx=0,ty=0;
    // Reproduce the hero's object-fit: cover crop only on resize or slide change.
    function upload(image:HTMLImageElement){
      const w=host.clientWidth,h=host.clientHeight;
      const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight);
      const iw=image.naturalWidth*scale,ih=image.naturalHeight*scale;
      const box=canvas.parentElement!;
      const ratio=Math.min(devicePixelRatio,1.6);
      canvas.width=crop.width=Math.round(box.clientWidth*ratio);
      canvas.height=crop.height=Math.round(box.clientHeight*ratio);
      ctx.scale(ratio,ratio);
      const alignment=matchMedia('(max-width:960px)').matches ? .65 : .5;
      ctx.drawImage(image,(w-iw)*alignment-box.offsetLeft,(h-ih)/2-box.offsetTop,iw,ih);
      gl!.texImage2D(gl!.TEXTURE_2D,0,gl!.RGBA,gl!.RGBA,gl!.UNSIGNED_BYTE,crop);
      gl!.viewport(0,0,canvas.width,canvas.height);
      gl!.uniform2f(size,canvas.width,canvas.height);
    }
    function draw(now:number){
      if(gl!.isContextLost())return;
      frame=requestAnimationFrame(draw);
      const {paused,index}=state.current;
      if((paused&&current===index)||now-last<32)return;
      if(current!==index){
        if(!images[index].naturalWidth)return;
        upload(images[index]);
        current=index;
      }
      if(!paused)elapsed+=Math.min(now-last,60)*.00083;
      last=now;
      x+=(tx-x)*.13;y+=(ty-y)*.13;
      gl!.uniform2f(cursor,x,y);
      gl!.uniform1f(time,elapsed);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.drawArrays(gl!.TRIANGLES,0,3);
      canvas.dataset.ready='true';
    }
    function move(e:PointerEvent){
      const box=canvas.getBoundingClientRect();
      tx=Math.max(-1,Math.min(1,2*(e.clientX-box.left)/box.width-1));
      ty=1-2*(e.clientY-box.top)/box.height;
    }
    function reset(){tx=ty=0}
    function lost(){delete canvas.dataset.ready}
    const resize=new ResizeObserver(()=>{current=-1});
    resize.observe(host);
    resize.observe(canvas.parentElement!);
    const visible=new IntersectionObserver(([entry])=>{
      cancelAnimationFrame(frame);
      if(entry.isIntersecting)frame=requestAnimationFrame(draw);
    });
    visible.observe(host);
    host.addEventListener('pointermove',move);
    host.addEventListener('pointerleave',reset);
    canvas.addEventListener('webglcontextlost',lost);
    return ()=>{
      visible.disconnect();resize.disconnect();cancelAnimationFrame(frame);
      host.removeEventListener('pointermove',move);
      host.removeEventListener('pointerleave',reset);
      canvas.removeEventListener('webglcontextlost',lost);
      gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);
    };
  },[]);
  return <canvas ref={ref} aria-hidden="true"/>;
}
