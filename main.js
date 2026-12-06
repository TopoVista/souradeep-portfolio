'use strict';
const metricRows=Object.freeze([
 [24,'Original report: the baseline used for each comparison.'],
 [21,'SQL definition only: ₹3.0L lower than the original report.'],
 [22.2,'Corrected data only: ₹1.8L lower than the original report.'],
 [18,'Both changes: ₹6.0L lower than the original report.']
]);
const incident=[
 ['Failed revision: npm could not find package.json in ./server\nCurrent HEAD: still uses ./server\nCandidate: change working-directory to ./client','Candidate only. A validated patch would require exact human approval.'],
 ['Failed revision: npm could not find package.json in ./server\nCurrent HEAD: already uses ./client\nNo candidate patch proposed','Historical failure only. Do not open a duplicate fix.']
];
const compiler=[
 ['int main() { int x = 2 + 3; return x * 4; }','The input uses two constant arithmetic operations.'],
 ['Function(main)\n  Declare(x, Add(2, 3))\n  Return(Multiply(x, 4))','The AST keeps source structure and operator precedence explicit.'],
 ['entry:\n  %x1 = add 2, 3\n  %r1 = mul %x1, 4\n  ret %r1','Each SSA value has exactly one definition.'],
 ['entry:\n  ret 20','Constant folding computes the two arithmetic results without changing the return value.']
];
const evidence=[
 ['General policy: “Standard purchases may be returned within 30 days.”','Supports the standard window, but does not establish that it applies to every store.'],
 ['Outlet policy: “Outlet purchases are final sale.”','Contradicts “all stores.” The claim needs a scope restriction.'],
 ['Neither excerpt says whether online clearance purchases are treated as outlet purchases.','Unresolved. Do not infer coverage that the documents do not establish.']
];
function renderMetric(i){
 const [n,note]=metricRows[i];const b=Math.round((24-n)*100);
 const pct=((2400-Math.round(n*100))/24).toFixed(2);
 return [`₹${n.toFixed(1)}L · ${b?'−'+pct+'%':'baseline'}`,note];
}
function setup(d){
 const get=x=>d.getElementById(x);
 d.querySelectorAll('input[name=metric]').forEach(r=>r.addEventListener('change',()=>{
  const [v,note]=renderMetric(Number(r.value));get('metric-output').textContent=v;get('metric-note').textContent=note;
 }));
 for(const [name,a] of [['ci',incident],['np',compiler],['tl',evidence]]){
  const el=get(name+'-state');el.addEventListener('change',()=>{const pair=a[Number(el.value)];get(name+'-code').textContent=pair[0];get(name+'-result').textContent=pair[1]});
 }
}
if(typeof document!=='undefined')setup(document);
if(typeof module!=='undefined')module.exports={metricRows,renderMetric,incident,compiler,evidence};
