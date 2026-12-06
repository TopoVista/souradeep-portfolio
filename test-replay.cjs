const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ids=['amount','delta','interpretation','line','area','dot','trace','replay-controls'];
const elements=Object.fromEntries(ids.map(id=>['#'+id,{attributes:{},setAttribute(k,v){this.attributes[k]=v;}}]));
const controls=elements['#replay-controls'];
controls.querySelector=()=>({value:'both'});
controls.addEventListener=(name,cb)=>{ assert.equal(name,'change'); controls.change=cb; };
vm.runInNewContext(fs.readFileSync('main.js','utf8'),{document:{querySelector:id=>elements[id]}});
for(const [key,amount,delta,y] of [['baseline','₹24.0L','BASELINE',20],['data','₹21.0L','−12.50%',54],['sql','₹22.2L','−7.50%',40],['both','₹18.0L','−25.00%',88]]){
 controls.change({target:{name:'replay',value:key}});
 assert.equal(elements['#amount'].textContent,amount);
 assert.equal(elements['#delta'].textContent,delta);
 assert.equal(elements['#dot'].attributes.cy,y);
 assert.ok(elements['#interpretation'].textContent.length);
}
console.log('All four MetricTrace replay scenarios passed.');
