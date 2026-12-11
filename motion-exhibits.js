'use strict';
(function(){
 const root=document.documentElement, toggle=document.querySelector('.motion-toggle'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(toggle){toggle.hidden=false;toggle.addEventListener('click',()=>{const paused=root.classList.toggle('motion-paused');toggle.setAttribute('aria-pressed',String(paused));toggle.textContent=paused?'Resume motion':'Pause motion';});}
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('motion-offscreen',!e.isIntersecting)),{rootMargin:'100px'});document.querySelectorAll('.opening,.ticker,.market-explorer,.research-visual').forEach(n=>observer.observe(n));}
 const selector=document.querySelector('.market-selector'),stage=document.querySelector('.market-stage'),cards=[...document.querySelectorAll('.market-grid .market-card')];
 if(!selector||!stage||!cards.length)return;
 const labels=['Forecast','Agent memory','Claim verification','Document QA','CI debugging','SQL joins','CSV reconciliation','KPI change','Invoice extraction','Web studio'];
 const buttons=[];let current=0;
 function show(i){const card=cards[i],a=card.querySelector('.market-title'),steps=[...card.querySelectorAll('.market-schema>span')],desc=card.querySelector('p');if(!a||steps.length!==3||!desc)return;
 current=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));stage.querySelector('.market-stage-title').textContent=a.querySelector('h3').textContent;stage.querySelector('.market-stage-count').textContent=String(i+1).padStart(2,'0')+' / '+cards.length;
 stage.querySelector('.market-stage-description').textContent=desc.textContent;stage.querySelector('.market-stage-link').href=a.href;
 stage.querySelectorAll('.market-stage-flow strong').forEach((n,j)=>{const copy=steps[j].cloneNode(true);copy.querySelector('b')?.remove();n.textContent=copy.textContent.trim()});
 if(!reduced.matches&&!root.classList.contains('motion-paused')){stage.classList.remove('changed');requestAnimationFrame(()=>requestAnimationFrame(()=>stage.classList.add('changed')));}
 }
 cards.forEach((card,i)=>{const b=document.createElement('button');b.type='button';b.textContent=labels[i]||card.querySelector('h3').textContent;b.setAttribute('aria-pressed',String(i===current));b.addEventListener('click',()=>show(i));selector.append(b);buttons.push(b);});
 show(0);
})();