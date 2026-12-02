(()=>{
  'use strict';
  const body=document.body,canvas=document.getElementById('intro-canvas');
  if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:false}),counter=document.querySelector('.intro-readout b');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width=0,height=0,dpr=1,frame=0,started=performance.now();
  const vertices=[[0,-1,0],[1,0,0],[0,0,1],[-1,0,0],[0,0,-1],[0,1,0]];
  const edges=[[0,1],[0,2],[0,3],[0,4],[5,1],[5,2],[5,3],[5,4],[1,2],[2,3],[3,4],[4,1]];
  function facePoint(){const faces=[[0,1,2],[0,2,3],[0,3,4],[0,4,1],[5,1,2],[5,2,3],[5,3,4],[5,4,1]],f=faces[(Math.random()*faces.length)|0];let a=Math.random(),b=Math.random();if(a+b>1){a=1-a;b=1-b}const A=vertices[f[0]],B=vertices[f[1]],C=vertices[f[2]];return[A[0]+a*(B[0]-A[0])+b*(C[0]-A[0]),A[1]+a*(B[1]-A[1])+b*(C[1]-A[1]),A[2]+a*(B[2]-A[2])+b*(C[2]-A[2])]}
  const particles=Array.from({length:180},()=>{const target=facePoint(),angle=Math.random()*Math.PI*2,phi=Math.acos(Math.random()*2-1),r=1.2+Math.random()*1.6;return{target,start:[Math.sin(phi)*Math.cos(angle)*r,Math.cos(phi)*r,Math.sin(phi)*Math.sin(angle)*r],delay:Math.random()*.56,size:.5+Math.random()*1.2}});
  function resize(){width=innerWidth;height=innerHeight;dpr=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
  function rotate(p,y,x){const cy=Math.cos(y),sy=Math.sin(y),cx=Math.cos(x),sx=Math.sin(x),X=p[0]*cy-p[2]*sy,Z=p[0]*sy+p[2]*cy;return[X,p[1]*cx-Z*sx,Z*cx+p[1]*sx]}
  function project(p,scale){const depth=3/(3-p[2]);return[width*.5+p[0]*scale*depth,height*.49+p[1]*scale*depth,depth]}
  function finish(){cancelAnimationFrame(frame);body.classList.remove('loading');body.classList.add('intro-complete');document.querySelectorAll('.section-reveal').forEach(el=>observer.observe(el));}
  function draw(now){
    const seconds=(now-started)/1000,total=reduce?.08:2.35,phase=Math.min(1,seconds/total),ease=1-Math.pow(1-phase,3),scale=Math.min(width,height)*.16,rotation=seconds*.45;
    ctx.fillStyle='#060708';ctx.fillRect(0,0,width,height);
    const aura=ctx.createRadialGradient(width*.5,height*.5,0,width*.5,height*.5,Math.min(width,height)*.34);aura.addColorStop(0,'rgba(120,168,183,.14)');aura.addColorStop(1,'rgba(6,7,8,0)');ctx.fillStyle=aura;ctx.fillRect(0,0,width,height);
    if(counter)counter.textContent=String(Math.min(100,Math.round(phase*100))).padStart(2,'0');
    const points=particles.map(p=>{const k=Math.max(0,Math.min(1,(phase-p.delay)/.44)),q=[p.start[0]+(p.target[0]-p.start[0])*k,p.start[1]+(p.target[1]-p.start[1])*k,p.start[2]+(p.target[2]-p.start[2])*k],r=rotate(q,rotation,.47);return{p:project(r,scale),z:r[2],k,size:p.size}}).sort((a,b)=>a.z-b.z);
    if(phase>.66){for(const edge of edges){const a=project(rotate(vertices[edge[0]],rotation,.47),scale),b=project(rotate(vertices[edge[1]],rotation,.47),scale);ctx.strokeStyle='rgba(204,231,239,.23)';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}}
    for(const point of points){ctx.fillStyle=`rgba(224,240,245,${(.22+point.p[2]*.35)*point.k})`;ctx.beginPath();ctx.arc(point.p[0],point.p[1],point.size*point.p[2],0,Math.PI*2);ctx.fill()}
    if(phase<1)frame=requestAnimationFrame(draw);else setTimeout(finish,130);
  }
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)entry.target.classList.add('in-view')}),{threshold:.12});
  addEventListener('resize',resize,{passive:true});resize();frame=requestAnimationFrame(draw);
  document.querySelectorAll('a[href$=".html"]').forEach(link=>link.addEventListener('click',event=>{if(event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();body.classList.add('is-leaving');setTimeout(()=>location.assign(link.href),430)}));
})();
