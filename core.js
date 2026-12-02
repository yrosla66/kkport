(()=>{
  'use strict';
  const canvas=document.getElementById('core');if(!canvas)return;
  const stage=canvas.parentElement,ctx=canvas.getContext('2d',{alpha:true}),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vertices=[[0,-1,0],[1,0,0],[0,0,1],[-1,0,0],[0,0,-1],[0,1,0]],edges=[[0,1],[0,2],[0,3],[0,4],[5,1],[5,2],[5,3],[5,4],[1,2],[2,3],[3,4],[4,1]];
  let width=0,height=0,dpr=1,points=[],started=performance.now(),frame=0,shown=true,targetX=0,targetY=0,dragX=0,dragY=0;
  function facePoint(){const faces=[[0,1,2],[0,2,3],[0,3,4],[0,4,1],[5,1,2],[5,2,3],[5,3,4],[5,4,1]],f=faces[(Math.random()*faces.length)|0];let a=Math.random(),b=Math.random();if(a+b>1){a=1-a;b=1-b}const A=vertices[f[0]],B=vertices[f[1]],C=vertices[f[2]];return[A[0]+a*(B[0]-A[0])+b*(C[0]-A[0]),A[1]+a*(B[1]-A[1])+b*(C[1]-A[1]),A[2]+a*(B[2]-A[2])+b*(C[2]-A[2])]}
  function resize(){const rect=canvas.getBoundingClientRect();width=rect.width;height=rect.height;dpr=Math.min(devicePixelRatio||1,1.65);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);const amount=Math.max(370,Math.min(820,Math.round(width*height/500)));points=[];for(let i=0;i<amount;i++){const target=facePoint(),theta=Math.random()*Math.PI*2,phi=Math.acos(Math.random()*2-1),radius=1.55+Math.random()*1.15;points.push({to:target,from:[Math.sin(phi)*Math.cos(theta)*radius,Math.cos(phi)*radius,Math.sin(phi)*Math.sin(theta)*radius],delay:Math.random()*.63,size:.45+Math.random()*1.18})}}
  function rotate(p,y,x){const cy=Math.cos(y),sy=Math.sin(y),cx=Math.cos(x),sx=Math.sin(x),X=p[0]*cy-p[2]*sy,Z=p[0]*sy+p[2]*cy;return[X,p[1]*cx-Z*sx,Z*cx+p[1]*sx]}
  function project(p,scale){const depth=3.1/(3.1-p[2]);return[width*.52+p[0]*scale*depth,height*.48+p[1]*scale*depth,depth]}
  function ring(angle,xTilt,yTilt,scale){const curve=[];for(let i=0;i<=80;i++){const a=i/80*Math.PI*2,q=rotate([Math.cos(a)*1.35,0,Math.sin(a)*1.35],yTilt+angle,xTilt);curve.push(project(q,scale))}return curve}
  function draw(now){
    if(!shown){frame=0;return}ctx.clearRect(0,0,width,height);const t=(now-started)/1000,build=reduce?1:Math.min(1,t/2.8),spin=reduce?.52:.52+Math.max(0,t-2.8)*.22+dragX,tilt=.4+dragY+Math.sin(t*.26)*.045,scale=Math.min(width,height)*.296;
    dragX+=(targetX-dragX)*.045;dragY+=(targetY-dragY)*.045;
    const glow=ctx.createRadialGradient(width*.52,height*.48,0,width*.52,height*.48,Math.min(width,height)*.37);glow.addColorStop(0,'rgba(151,204,220,.11)');glow.addColorStop(1,'rgba(18,26,29,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
    const cloud=points.map(p=>{const k=reduce?1:Math.max(0,Math.min(1,(build-p.delay)/.37)),q=[p.from[0]+(p.to[0]-p.from[0])*k,p.from[1]+(p.to[1]-p.from[1])*k,p.from[2]+(p.to[2]-p.from[2])*k],r=rotate(q,spin,tilt);return{screen:project(r,scale),z:r[2],k,size:p.size}}).sort((a,b)=>a.z-b.z);
    if(build>.62){for(const path of [ring(0,.42,spin,scale),ring(1.18,.89,spin,scale)]){ctx.strokeStyle='rgba(187,220,231,.11)';ctx.lineWidth=.65;ctx.beginPath();path.forEach((p,index)=>index?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke()}for(const edge of edges){const a=project(rotate(vertices[edge[0]],spin,tilt),scale),b=project(rotate(vertices[edge[1]],spin,tilt),scale);ctx.strokeStyle='rgba(210,231,237,.22)';ctx.lineWidth=.75;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}}
    for(const p of cloud){const[x,y,depth]=p.screen;ctx.fillStyle=`rgba(224,240,245,${(.19+depth*.34)*p.k})`;ctx.beginPath();ctx.arc(x,y,p.size*depth,0,Math.PI*2);ctx.fill()}
    if(!reduce)frame=requestAnimationFrame(draw)
  }
  stage.addEventListener('pointermove',event=>{const r=stage.getBoundingClientRect();targetX=(event.clientX-r.left-r.width/2)/r.width*.7;targetY=(event.clientY-r.top-r.height/2)/r.height*.27});stage.addEventListener('pointerleave',()=>{targetX=0;targetY=0});
  const observer=new IntersectionObserver(entries=>{shown=entries[0].isIntersecting;if(shown&&!frame)frame=requestAnimationFrame(draw)},{threshold:.05});observer.observe(stage);new ResizeObserver(resize).observe(canvas);resize();frame=requestAnimationFrame(draw);
})();
