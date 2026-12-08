'use strict';
(function(){
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const home=document.querySelector('.studio');if(!home)return;
const revealed=new WeakSet();
let observer;
function observe(){if(reduced.matches||!('IntersectionObserver'in window))return;
observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('revealed');revealed.add(entry.target);observer.unobserve(entry.target)}}},{rootMargin:'0px 0px -4% 0px',threshold:.08});
const nodes=[...home.querySelectorAll('[data-reveal]')];for(const node of nodes){if(revealed.has(node)||node.getBoundingClientRect().top<innerHeight*.92){node.classList.add('revealed');revealed.add(node)}else observer.observe(node)}document.documentElement.classList.add('motion-ready');}
observe();
function hash(){if(observer)observer.disconnect();document.documentElement.classList.remove('motion-ready');if(!document.querySelector('.detail:target'))observe();document.querySelectorAll('.detail:target [data-reveal]').forEach(n=>n.classList.add('revealed'));}
window.addEventListener('hashchange',hash);if(document.querySelector('.detail:target'))hash();
document.addEventListener('focusin',e=>{const n=e.target.closest('[data-reveal]');if(n)n.classList.add('revealed')});
if(reduced.addEventListener)reduced.addEventListener('change',()=>{if(reduced.matches){document.documentElement.classList.remove('motion-ready');if(observer)observer.disconnect()}else observe()});
let pending=false;const progress=()=>{pending=false;const max=document.documentElement.scrollHeight-innerHeight;document.documentElement.style.setProperty('--read-progress',String(max>0?Math.max(0,Math.min(1,scrollY/max)):0))};window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(progress)}},{passive:true});window.addEventListener('resize',progress);progress();
if(window.matchMedia('(pointer:fine)').matches){for(const btn of document.querySelectorAll('.studio-btn')){btn.addEventListener('pointermove',e=>{if(reduced.matches)return;const b=btn.getBoundingClientRect();btn.style.setProperty('--mag-x',(e.clientX-b.left-b.width/2)*.12+'px');btn.style.setProperty('--mag-y',(e.clientY-b.top-b.height/2)*.16+'px')});btn.addEventListener('pointerleave',()=>{btn.style.setProperty('--mag-x','0px');btn.style.setProperty('--mag-y','0px')})}for(const card of document.querySelectorAll('.print')){card.addEventListener('pointermove',e=>{if(reduced.matches)return;const b=card.getBoundingClientRect();card.style.setProperty('--tilt',((e.clientX-b.left-b.width/2)/b.width*2)+'deg')});card.addEventListener('pointerleave',()=>card.style.setProperty('--tilt','0deg'))}}
})();