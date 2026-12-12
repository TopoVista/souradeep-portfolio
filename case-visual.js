'use strict';
(() => {
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const x = col => 100 + 200 * col;
  const y = row => 55 + 105 * row;
  function pathBetween(src, dst) {
    const [x1,y1]=[x(src[0]),y(src[1])], [x2,y2]=[x(dst[0]),y(dst[1])];
    if (x1 === x2) {
      const d = Math.sign(y2-y1);
      return 'M'+x1+' '+(y1+28*d)+'V'+(y2-28*d);
    }
    const d = Math.sign(x2-x1), from=x1+86*d, to=x2-88*d, mid=(from+to)/2;
    return 'M'+from+' '+y1+'H'+mid+'V'+y2+'H'+to;
  }
  function linkLabels(nodes, links, fallback) {
    return links.length ? links.map(i=>escape(nodes[i][2])).join(' · ') : fallback;
  }
  function diagram(host, key, cfg) {
    const marker='map-arrow-'+key;
    const bright=marker+'-active';
    const note='map-note-'+key;
    const nodes=cfg.nodes, edges=cfg.edges;
    host.innerHTML='<div class="viz-frame"><div class="viz-map"><div class="viz-meta"><span>System schema</span><span>SELECT A NODE</span></div>'+
      '<div class="viz-canvas" role="group" aria-label="Architecture nodes"><svg viewBox="0 0 600 320" preserveAspectRatio="none" aria-hidden="true">'+
      '<defs><marker id="'+marker+'" markerWidth="9" markerHeight="9" refX="8" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" class="viz-arrow"/></marker><marker id="'+bright+'" markerWidth="9" markerHeight="9" refX="8" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" class="viz-arrow-active"/></marker></defs>'+
      edges.map(([a,b])=>'<path data-edge="'+a+','+b+'" d="'+pathBetween(nodes[a],nodes[b])+'" class="viz-edge" marker-end="url(#'+marker+')"/>').join('')+
      '</svg>'+nodes.map((n,i)=>'<button type="button" class="viz-node" style="--vx:'+(x(n[0])/6)+'%;--vy:'+(y(n[1])/3.2)+'%" data-index="'+i+'" aria-controls="'+note+'" aria-pressed="false"><small>0'+(i+1)+'</small><strong>'+escape(n[2])+'</strong></button>').join('')+
      '</div><span class="viz-map-key"><i></i>Direction of data flow <span>·</span> Simplified architecture</span></div><div id="'+note+'" class="viz-node-note" aria-live="polite"></div></div>';
    const buttons=[...host.querySelectorAll('button')], paths=[...host.querySelectorAll('[data-edge]')];
    const panel=host.querySelector('.viz-node-note');
    function select(i){
      const n=nodes[i], upstream=[], downstream=[];
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      paths.forEach((p,j)=>{
        const [a,b]=edges[j];const active=a===i||b===i;
        if(a===i)downstream.push(b);
        if(b===i)upstream.push(a);
        p.classList.toggle('is-active',active);
        p.setAttribute('marker-end','url(#'+(active?bright:marker)+')');
      });
      panel.innerHTML='<p class="viz-micro">NODE 0'+(i+1)+' / '+escape(n[3])+'</p><h3>'+escape(n[2])+'</h3><p>'+escape(n[4])+'</p>'+
        '<dl><div><dt>Data at this step</dt><dd>'+escape(n[5])+'</dd></div><div><dt>From</dt><dd>'+linkLabels(nodes,upstream,'Workflow input')+'</dd></div><div><dt>To</dt><dd>'+linkLabels(nodes,downstream,'User-facing result')+'</dd></div></dl>';
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
    select(0);
  }

  const controls = (cfg, label, extra='') => '<div class="viz-controls '+extra+'" role="group" aria-label="'+escape(label)+'">'+cfg.choices.map((c,i)=>'<button type="button" class="viz-choice" data-choice="'+i+'" aria-pressed="false">'+escape(c[0])+'</button>').join('')+'</div>';
  const note = (title,body) => '<div class="viz-outcome"><h3>'+escape(title)+'</h3><p>'+escape(body)+'</p></div>';

  function metricControls(cfg) {
    const button=(i,label)=>'<button type="button" class="viz-choice" data-choice="'+i+'" aria-label="'+escape(label+', '+cfg.choices[i][0])+'" aria-pressed="false">'+escape(cfg.choices[i][0])+'</button>';
    return '<table class="viz-matrix"><caption>Dataset × definition</caption><thead><tr><td></td><th scope="col">Original SQL</th><th scope="col">Revised SQL</th></tr></thead><tbody><tr><th scope="row">Original data</th><td>'+button(0,'Original data and original SQL')+'</td><td>'+button(1,'Original data and revised SQL')+'</td></tr><tr><th scope="row">Corrected data</th><td>'+button(2,'Corrected data and original SQL')+'</td><td>'+button(3,'Corrected data and revised SQL')+'</td></tr></tbody></table>';
  }

  function metricPanel(c){
    const width=100*c[3]/24;
    const difference=(24-c[3]).toFixed(1).replace(/\.0$/,'');
    return '<div class="viz-bars"><div><span>Baseline</span><span>₹24.0L</span><i style="--bar:100%"></i></div><div class="viz-bar-current"><span>Selected replay</span><span>'+escape(c[0])+'</span><i style="--bar:'+width+'%"></i></div></div>'+
      '<p class="viz-signal">'+(Number(difference)?'₹'+difference+' lakh below baseline':'Baseline selected')+'</p>'+note(c[1],c[2]);
  }

  function ciPanel(c){
    const line=c[4]?'<div class="viz-diff" aria-label="Suggested change"><code class="viz-diff-remove">− working-directory: ./server</code><code class="viz-diff-add">+ working-directory: ./client</code></div>':'<p class="viz-signal">No repository change proposed</p>';
    return '<div class="viz-revisions"><div><small>FAILED RUN</small><code>./server</code></div><div><small>CURRENT BRANCH</small><code>'+escape(c[3])+'</code></div></div>'+line+note(c[1],c[2]);
  }

  function codePanel(c,i) {
    return '<div class="viz-code"><div><span>0'+(i+1)+' / '+escape(c[0])+'</span><span>Returns <b>20</b></span></div><pre><code>'+escape(c[3])+'</code></pre></div>'+note(c[1],c[2]);
  }

  function evidencePanel(c,i) {
    return '<figure class="viz-excerpt" data-evidence="'+i+'"><figcaption>'+escape(c[4])+'</figcaption><blockquote>'+escape(c[3])+'</blockquote></figure>'+note(c[1],c[2]);
  }

  function tracePanel(c) {
    return '<div class="viz-revisions"><div><small>RECORDED</small><strong>'+escape(c[3])+'</strong></div><div><small>NOT ESTABLISHED</small><strong>'+escape(c[4])+'</strong></div></div>'+note(c[1],c[2]);
  }

  function researchPanel(c,i) {
    const studies=[['2','Schools in the first comparison'],['Matched','Cohorts rather than relying on one pair'],['Prior','Work before choosing an experiment']];
    return '<div class="viz-research"><span><b>'+studies[i][0]+'</b><small>'+studies[i][1]+'</small></span><div><small>RECOMMENDED NEXT STEP</small><strong>'+escape(c[1])+'</strong></div></div>'+note(c[1],c[2]);
  }

  const templates = {metric:metricPanel,ci:ciPanel,code:codePanel,evidence:evidencePanel,trace:tracePanel,research:researchPanel};
  function scenario(host,cfg) {
    const type=cfg.type;
    const labels={research:'Research priority',trace:'Trace event',ci:'Current branch state',code:'Compiler representation',evidence:'Source to inspect'};
    host.innerHTML='<div class="viz-scenario viz-scenario-'+type+'"><div class="viz-scenario-head"><div><p class="viz-micro">INTERACTIVE WALKTHROUGH</p><h2>'+escape(cfg.title)+'</h2><p>'+escape(cfg.intro)+'</p></div><span class="viz-sample">'+escape(cfg.kind)+'</span></div>'+
      '<div class="viz-scenario-body">'+(type==='metric'?metricControls(cfg):controls(cfg,labels[type],type==='trace'?'viz-timeline':''))+
      '<div class="viz-scenario-state" aria-live="polite"></div></div></div>';
    const buttons=[...host.querySelectorAll('[data-choice]')], state=host.querySelector('.viz-scenario-state');
    function select(i) {
      buttons.forEach((b,j)=>{
        b.setAttribute('aria-pressed',String(j===i));
        b.classList.toggle('is-past',type==='trace'&&j<i);
      });
      state.innerHTML=templates[type](cfg.choices[i],i);
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
    select(cfg.start??0);
  }

  Object.entries(caseVisuals).forEach(([key,cfg])=>{
    const article=document.getElementById('work-'+key);
    if(!article)return;
    const map=article.querySelector('[data-case-diagram]'), example=article.querySelector('[data-case-walkthrough]');
    if(!map||!example)return;
    diagram(map,key,cfg);
    scenario(example,cfg);
    example.hidden=false;
    article.querySelector('[data-walkthrough-link]')?.removeAttribute('hidden');
    article.classList.add('case-has-visuals');
  });
})();
