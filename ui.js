const form=document.querySelector('form'), $=s=>document.querySelector(s), fmt=x=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(x);
const names={market:'Market',cat:'Product family',window:'Offer window',baseline:'Baseline window',spill:'Adjacent-market pairs',hurdle:'Minimum lift',guard:'Maximum placebo gap'};
let prev=null,last=null,baseline=null;
function render(key){
 const s=Object.fromEntries(new FormData(form)),r=estimate(STUDY,s);
 $('#recommend').textContent=r.verdict;
 $('#scope').textContent=r.n+' randomized pairs • per pair per day • '+STUDY.rows.toLocaleString()+' verified synthetic observations represented by aggregates.';
 $('#metrics').innerHTML=[['Incremental contribution',fmt(r.mean)],['Approx. 95% interval',fmt(r.lo)+' to '+fmt(r.hi)],['Treated units redeemed',(100*r.redemption).toFixed(1)+'%'],['Pre-offer placebo',fmt(r.placebo)]].map(([k,v])=>'<div><strong>'+v+'</strong>'+k+'</div>').join('');
 const type=key==='guard'||key==='hurdle'?'Decision rule':key==='reset'?'Baseline restored':'Study scope';
 if(!baseline)baseline=r;
 const rule=key==='guard'||key==='hurdle';
 const control=key&&key!=='reset'?names[key]+': '+((form.elements[key].selectedOptions?.[0]?.textContent??s[key])||'0'):'';
 $('#change-explainer').textContent=!key?'Default study: all pairs, markets and families. Change a setting to compare with the previous view.':key==='reset'?'Default baseline restored. Values on the left are from before reset.':rule?'What-if rule • '+control+'. This changes the decision threshold, not the underlying data.':'Scope change • '+control+'. This compares study views, not the effect of a new intervention.';
 const before=prev||baseline;
 const rows=[['Lift / pair-day',fmt(before.mean),fmt(r.mean)],['Redemption',(before.redemption*100).toFixed(1)+'%',(r.redemption*100).toFixed(1)+'%'],['Pairs',before.n,r.n],['Decision',before.verdict,r.verdict]];
 $('#change-metrics').replaceChildren(...rows.map(([label,a,b])=>{
 const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
 dt.textContent=label;
 dd.textContent=key?(a===b?'Unchanged: '+b:'Before: '+a+' → Now: '+b):'Baseline: '+b;
 row.append(dt,dd);return row; 
 }));
 const bound=Math.max(100,Math.ceil(Math.max(...r.pairs.map(p=>Math.abs(p.delta)),Math.abs(r.lo),Math.abs(r.hi))/100)*100);
 const x=v=>350+v/bound*303;
 $('#graphic').innerHTML='<svg viewBox="0 0 700 210" role="img" aria-label="'+r.n+' pair effects, mean '+fmt(r.mean)+', interval '+fmt(r.lo)+' to '+fmt(r.hi)+'"><title>Paired contribution contrasts</title><path d="M350 15v151M47 166h606" stroke="#9a777f"/><rect x="'+x(r.lo)+'" y="15" width="'+Math.max(2,x(r.hi)-x(r.lo))+'" height="151" fill="#99f1ec" fill-opacity=".27"/>'+r.pairs.map(p=>'<circle cx="'+x(p.delta)+'" cy="'+(26+(p.id*37)%120)+'" r="5" fill="'+(p.overlap?'#f1a8be':'#f9e9df')+'"><title>Pair '+p.id+': '+fmt(p.delta)+(p.overlap?' (overlap risk)':'')+'</title></circle>').join('')+'<path d="M'+x(r.mean)+' 12v154" stroke="#99f1ec" stroke-width="3"/><g fill="#f9e9df" font-size="20" text-anchor="middle"><text x="47" y="195">'+fmt(-bound)+'</text><text x="350" y="195">$0</text><text x="653" y="195">'+fmt(bound)+'</text></g></svg><p>Rose = overlap risk. Open Exact pair values or download the CSV.</p>';
 $('#evidence').innerHTML='<table><thead><tr><th scope="col">Pair</th><th scope="col">Lift</th><th scope="col">Placebo</th><th scope="col">Overlap risk</th></tr></thead><tbody>'+r.pairs.map(p=>'<tr><th scope="row">'+p.id+'</th><td>'+fmt(p.delta)+'</td><td>'+fmt(p.placebo)+'</td><td>'+(p.overlap?'Yes':'No')+'</td></tr>').join('')+'</tbody></table>';
 prev=r;last=r;
}
form.addEventListener('input',e=>{if(e.target.name)render(e.target.name)});form.addEventListener('reset',()=>setTimeout(()=>render('reset'),0));
$('#export').onclick=()=>{const csv='pair,market,overlap_risk,lift_usd_per_day,placebo_usd_per_day,redeemed_units,treated_units\n'+last.pairs.map(p=>[p.id,p.market,p.overlap,p.delta.toFixed(2),p.placebo.toFixed(2),p.redeemed,p.units].join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='retail-pair-evidence.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
render();
