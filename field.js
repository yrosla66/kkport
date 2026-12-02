(()=>{
  'use strict';
  const canvas=document.getElementById('field');if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:true}),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width=0,height=0,dpr=1,started=performance.now(),frame=0,shown=true;
  function resize(){const r=canvas.getBoundingClientRect();width=r.width;height=r.height;dpr=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
  function project(x,y,z){const depth=3.3/(3.3-z);return[width*.5+x*Math.min(width,height)*.49*depth,height*.56+y*Math.min(width,height)*.49*depth]}
  function point(x,y,time){const z=Math.sin(x*3.4+time*.7)*.13+Math.cos(y*4.7-time*.51)*.075,cy=Math.cos(time*.11),sy=Math.sin(time*.11),cx=Math.cos(.78),sx=Math.sin(.78),X=x*cy-z*sy,Z=x*sy+z*cy;return project(X,y*cx-Z*sx,y*sx+Z*cx)}
  function draw(now){if(!shown){frame=0;return}const time=reduce?0:(now-started)/1000;ctx.clearRect(0,0,width,height);const cols=19,rows=14;for(let row=0;row<rows;row++){ctx.strokeStyle=`rgba(184,218,228,${.08+row*.009})`;ctx.lineWidth=.75;ctx.beginPath();for(let col=0;col<cols;col++){const p=point(-1+col*2/(cols-1),-1+row*2/(rows-1),time);col?ctx.lineTo(...p):ctx.moveTo(...p)}ctx.stroke()}for(let col=0;col<cols;col++){ctx.strokeStyle='rgba(184,218,228,.09)';ctx.beginPath();for(let row=0;row<rows;row++){const p=point(-1+col*2/(cols-1),-1+row*2/(rows-1),time);row?ctx.lineTo(...p):ctx.moveTo(...p)}ctx.stroke()}if(!reduce)frame=requestAnimationFrame(draw)}
  const observer=new IntersectionObserver(entries=>{shown=entries[0].isIntersecting;if(shown&&!frame)frame=requestAnimationFrame(draw)},{threshold:.05});observer.observe(canvas);new ResizeObserver(resize).observe(canvas);resize();frame=requestAnimationFrame(draw);
})();
