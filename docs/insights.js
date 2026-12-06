/* Interactive historical analytics. Data comes only from the UCI-backed JSON build.
   This script never reads or reuses the fictional shopping demonstration log. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const format = new Intl.NumberFormat('en-CA');
  const months = {1:'Jan',2:'Feb',3:'Mar',4:'Apr',5:'May',6:'Jun',7:'Jul',8:'Aug',9:'Sep',10:'Oct',11:'Nov',12:'Dec'};
  function e(tag,cls,txt) {
    const el = document.createElement(tag);
    if(cls) el.className=cls;
    if(txt!==undefined) el.textContent=String(txt);
    return el;
  }
  function option(sel,value,label) {
    const el=e('option','',label); el.value=String(value); sel.appendChild(el);
  }
  function renderBars(target,rows,total) {
    target.replaceChildren();
    if(!rows.length || !total) {target.appendChild(e('p','insight-no-data','No matching recorded clicks.'));return;}
    const max=Math.max(...rows.map(x=>x.count),1);
    for(const item of rows) {
      const outer=e('div','insight-bar');
      const label=e('span','insight-label',item.label);
      const track=e('div','insight-track');
      const fill=e('span','insight-fill'); fill.style.width=(item.count/max*100).toFixed(2)+'%';
      track.appendChild(fill);
      const value=e('span','insight-value',format.format(item.count)+' · '+(item.count/total*100).toFixed(1)+'%');
      outer.append(label,track,value);target.appendChild(outer);
    }
  }
  function renderMonthly(insights) {
    const mode=get('monthly-view').value;
    const rows=insights.monthly.map(x=>({
      label:(months[x.month]||('M'+x.month))+' '+x.year,
      count:Number(x[mode])
    }));
    renderBars(get('insight-monthly'),rows,rows.reduce((n,x)=>n+x.count,0));
  }
  function renderTransitions(insights) {
    const from=get('transition-origin').value;
    const all=insights.transitions.pairs;
    const selected=from==='all'?all:all.filter(x=>String(x.from)===from);
    const rows=selected.slice(0,12).map(x=>({
      label:'Code '+x.from+' → '+x.to,
      count:Number(x.clicks)
    }));
    renderBars(get('insight-transitions'),rows,selected.reduce((n,x)=>n+Number(x.clicks),0));
    get('insight-transition-note').textContent=
      'Showing '+rows.length+' of '+selected.length+
      ' observed category pairs. Percentages refer to all valid pairs in this selection; same-order ties are excluded.';
  }
  function renderPrices(insights) {
    renderBars(get('insight-prices'),
      insights.price.bins.map(x=>({label:x.label,count:Number(x.clicks)})),
      Number(insights.price.valid_clicked_prices));
  }
  function renderPages(insights) {
    renderBars(get('insight-pages'),
      insights.pages.rows.map(x=>({label:'Page '+x.page,count:Number(x.clicks)})),
      Number(insights.pages.valid_page_clicks));
  }
  function renderQuality(insights) {
    const q=insights.quality;
    const stats=[
      ['Click records',q.click_rows],['Anonymous sessions',q.sessions_with_clicks],
      ['Missing session IDs',q.missing_session_ids],['Missing click orders',q.missing_click_orders],
      ['Missing/non-numeric prices',q.missing_prices],
      ['Unrecognized screen positions',q.unrecognized_screen_positions],
      ['Missing page numbers',q.missing_page_numbers]
    ];
    const out=get('insight-quality');out.replaceChildren();
    for(const [name,val] of stats) {
      const card=e('div','quality-item');
      card.append(e('strong','',format.format(val)),e('span','',name));out.appendChild(card);
    }
  }
  async function init() {
    const state=get('insights-state');
    if(!state) return;
    try {
      const response=await fetch('./data/summary.json',{cache:'no-cache'});
      if(!response.ok) throw new Error('No research summary published (HTTP '+response.status+').');
      const data=await response.json();
      const a=data.insights;
      if(!a || !Array.isArray(a.monthly) || !a.transitions || !a.quality)
        throw new Error('The current data build does not include the expanded analytics.');
      const select=get('transition-origin');
      const fromCodes=[...new Set(a.transitions.pairs.map(x=>String(x.from)))].sort();
      for(const code of fromCodes) option(select,code,'Category '+code);
      get('monthly-view').addEventListener('change',()=>renderMonthly(a));
      select.addEventListener('change',()=>renderTransitions(a));
      renderMonthly(a);renderTransitions(a);renderPrices(a);renderPages(a);renderQuality(a);
      state.textContent='Computed from the original UCI click records. All chart figures are descriptive, not causal or predictive.';
    } catch(err) {
      state.textContent='Research analytics could not be loaded: '+err.message+
        ' Check the latest GitHub Pages workflow for details.';
    }
  }
  init();
})();
