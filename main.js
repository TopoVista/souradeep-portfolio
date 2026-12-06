'use strict';
const runs = Object.freeze({
  baseline:{amount:24,note:'Original report: the reference point for each comparison.'},
  data:{amount:21,note:'Change only the data: −₹3.0L against the original report.'},
  sql:{amount:22.2,note:'Change only the SQL: −₹1.8L against the original report.'},
  both:{amount:18,note:'Both changes: −₹6.0L versus the original report.'}
});
const amount=document.querySelector('#amount'), delta=document.querySelector('#delta'), note=document.querySelector('#interpretation');
const path=document.querySelector('#line'), area=document.querySelector('#area'), dot=document.querySelector('#dot'), trace=document.querySelector('#trace');
function render(key){
  const run=runs[key];
  if(!run) return;
  const pct=(24-run.amount)/24*100;
  const y=(20+Math.round(pct*68/25));
  amount.textContent='₹'+run.amount.toFixed(1)+'L';
  delta.textContent=pct>0?'−'+pct.toFixed(2)+'%':'BASELINE';
  path.setAttribute('d','M10 20H172L428 '+y);
  area.setAttribute('d','M10 20H172L428 '+y+'V102H10Z');
  dot.setAttribute('cy',y);
  trace.setAttribute('aria-label','Illustrative comparison from 24 lakh to '+run.amount+' lakh');
  note.textContent=run.note;
}
const controls=document.querySelector('#replay-controls');
controls.addEventListener('change',e=>{if(e.target.name==='replay')render(e.target.value)});
render(controls.querySelector(':checked').value);
