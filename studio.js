'use strict';
(function(){
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const gallery=document.getElementById('gallery'), wall=gallery&&gallery.querySelector('.gallery-wall');
 if(gallery&&wall&&!reduced.matches&&window.matchMedia('(pointer:fine)').matches){
  let frame=0,dx=0,dy=0;
  const draw=()=>{wall.style.setProperty('--gx',dx+'px');wall.style.setProperty('--gy',dy+'px');frame=0};
  gallery.addEventListener('pointermove',e=>{if(reduced.matches)return;const b=gallery.getBoundingClientRect();dx=(e.clientX-b.left-b.width/2)/b.width*44;dy=(e.clientY-b.top-b.height/2)/b.height*28;if(!frame)frame=requestAnimationFrame(draw)});
  gallery.addEventListener('pointerleave',()=>{dx=dy=0;if(!frame)frame=requestAnimationFrame(draw)});
  let scrollFrame=0;const updateScroll=()=>{scrollFrame=0;if(reduced.matches){wall.style.setProperty('--scroll-y','0px');return}const b=gallery.getBoundingClientRect();const amount=Math.max(-16,Math.min(16,(innerHeight/2-b.top-b.height/2)*.045));wall.style.setProperty('--scroll-y',amount+'px')};window.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll)},{passive:true});updateScroll();
 }
 const track=document.getElementById('reel-track'),slides=track?[...track.querySelectorAll('.reel-item')]:[];
 const prev=document.getElementById('reel-prev'),next=document.getElementById('reel-next'),indicator=document.getElementById('reel-indicator');
 if(track&&slides.length&&prev&&next&&indicator){
  let active=0,scheduled=false;
  function sync(){const r=track.getBoundingClientRect(),mid=r.left+r.width/2;let nearest=0,best=Infinity;slides.forEach((s,i)=>{const b=s.getBoundingClientRect();const d=Math.abs(b.left+b.width/2-mid);if(d<best){nearest=i;best=d}});if(track.scrollLeft<5)nearest=0;if(track.scrollLeft+track.clientWidth>=track.scrollWidth-5&&track.scrollLeft>5)nearest=slides.length-1;active=nearest;slides.forEach((s,i)=>s.classList.toggle('is-active',i===active));indicator.textContent=String(active+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');prev.disabled=active===0;next.disabled=active===slides.length-1;scheduled=false}
  function go(i){const s=slides[Math.max(0,Math.min(slides.length-1,i))],r=track.getBoundingClientRect(),b=s.getBoundingClientRect();track.scrollTo({left:track.scrollLeft+b.left-r.left-(r.width-b.width)/2,behavior:reduced.matches?'auto':'smooth'})}
  prev.addEventListener('click',()=>go(active-1));next.addEventListener('click',()=>go(active+1));track.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(sync)}},{passive:true});window.addEventListener('resize',sync);sync();
 }
 const canvas=document.getElementById('contact-particles');
 if(canvas&&!reduced.matches&&'IntersectionObserver'in window){
  const ctx=canvas.getContext('2d');if(!ctx)return;let width=0,height=0,visible=false,raf=0,dots=[];
  function size(){const b=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);width=b.width;height=b.height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);dots=Array.from({length:Math.min(160,Math.floor(width/7))},(_,i)=>({a:i*2.39996,r:Math.sqrt((i+.5)/Math.max(1,Math.min(160,Math.floor(width/7)))),s:.35+(i%7)/15}))}
  function paint(t){raf=0;if(!visible||reduced.matches)return;ctx.clearRect(0,0,width,height);const radius=Math.min(width,height)*.41;for(const d of dots){const a=d.a+t*.00007*(1+d.s),r=radius*d.r*(1+.08*Math.sin(t*.0006+d.a));const x=width/2+Math.cos(a)*r*1.6,y=height/2+Math.sin(a)*r;ctx.fillStyle='rgba(223,235,149,'+(.12+.35*d.s)+')';ctx.beginPath();ctx.arc(x,y,d.s,0,Math.PI*2);ctx.fill()}raf=requestAnimationFrame(paint)}
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!raf){size();raf=requestAnimationFrame(paint)}else if(!visible&&raf){cancelAnimationFrame(raf);raf=0}});observer.observe(canvas);window.addEventListener('resize',()=>{if(visible)size()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else if(visible&&!raf&&!reduced.matches){raf=requestAnimationFrame(paint)}})
 }
})();