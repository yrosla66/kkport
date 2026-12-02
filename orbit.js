(()=>{
  'use strict';
  const canvas=document.getElementById('orbit');if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:true}),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width=0,height=0,dpr=1,frame=0,shown=true,started=performance.now();
  const nodes=[{a:0,r:1.08,s:.43,size:4},{a:2.1,r:.85,s:-.34,size:3},{a:4.3,r:1.26,s:.24,size:3.5},{a:5.1,r:.6,s:-.51,size:2.5}];
  function resize(){const r=canvas.getBoundingClientRect();width=r.width;height=r.height;dpr=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
  function rotate(p,y,x){const cy=Math.cos(y),sy=Math.sin(y),cx=Math.cos(x),sx=Math.sin(x),X=p[0]*cy-p[2]*sy,Z=p[0]*sy+p[2]*cy;return[X,p[1]*cx-Z*sx,Z*cx+p[1]*sx]}
  function project(p,scale){const d=3/(3-p[2]);return[width*.5+p[0]*scale*d,height*.5+p[1]*scale*d,d]}
  function drawRing(radius,tilt,rotation,scale){ctx.beginPath();for(let i=0;i<=80;i++){const a=i/80*Math.PI*2,p=project(rotate([Math.cos(a)*radius,0,Math.sin(a)*radius],rotation,tilt),scale);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])}ctx.stroke()}
  function draw(now){if(!shown){frame=0;return}const t=reduce?0:(now-started)/1000,scale=Math.min(width,height)*.3;ctx.clearRect(0,0,width,height);const glow=ctx.createRadialGradient(width*.5,height*.5,0,width*.5,height*.5,Math.min(width,height)*.43);glow.addColorStop(0,'rgba(151,204,220,.12)');glow.addColorStop(1,'transparent');ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);ctx.strokeStyle='rgba(201,230,238,.18)';ctx.lineWidth=.7;drawRing(1.12,.43,t*.2,scale);ctx.strokeStyle='rgba(201,230,238,.15)';drawRing(.78,1.1,-t*.18,scale);ctx.strokeStyle='rgba(201,230,238,.1)';drawRing(1.36,.75,t*.12,scale);
    const projected=[];for(const n of nodes){const a=n.a+t*n.s,p=rotate([Math.cos(a)*n.r,Math.sin(a*.7)*.18,Math.sin(a)*n.r],t*.2,.56),screen=project(p,scale);projected.push(screen)}projected.sort((a,b)=>a[2]-b[2]);for(const p of projected){ctx.fillStyle=`rgba(221,239,244,${.35+p[2]*.24})`;ctx.beginPath();ctx.arc(p[0],p[1],3.4*p[2],0,Math.PI*2);ctx.fill()}ctx.fillStyle='#e0f0f4';ctx.beginPath();ctx.arc(width*.5,height*.5,6,0,Math.PI*2);ctx.fill();if(!reduce)frame=requestAnimationFrame(draw)}
  const observer=new IntersectionObserver(entries=>{shown=entries[0].isIntersecting;if(shown&&!frame)frame=requestAnimationFrame(draw)},{threshold:.05});observer.observe(canvas);new ResizeObserver(resize).observe(canvas);resize();frame=requestAnimationFrame(draw);
})();
