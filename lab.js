function estimate(study,s) {
 const start=s.window==='early'?60:s.window==='late'?90:60, end=s.window==='early'?90:120;
 const baseline=s.baseline==='recent'?30:0;
 const pairs=study.pairs.flatMap((p,i)=>{
 if(s.market!=='all' && +s.market!==p.market || s.spill==='exclude' && p.overlap)return [];
 const measure=(lo,hi)=>{
 let net=[0,0], redeemed=0, units=0;
 for(let d=lo;d<hi;d++)for(let a=0;a<2;a++)for(let c=0;c<3;c++){
 if(s.cat!=='all'&&+s.cat!==c)continue;
 const k=(d*2+a)*9+c*3;
 net[a]+=study.cube[i][k];
 if(a){redeemed+=study.cube[i][k+2];units+=study.cube[i][k+1];}
 }
 return {diff:(net[1]-net[0])/(100*(hi-lo)),redeemed,units};
 };
 const pre=measure(baseline,60), post=measure(start,end);
 return [{...p,delta:post.diff-pre.diff, placebo:measure(30,60).diff-measure(0,30).diff,redeemed:post.redeemed,units:post.units}];
 });
 const n=pairs.length, avg=k=>pairs.reduce((acc,p)=>acc+p[k],0)/n;
 const mean=avg('delta'), se=Math.sqrt(pairs.reduce((t,p)=>t+(p.delta-mean)**2,0)/(n*(n-1)));
 const redemption=pairs.reduce((t,p)=>t+p.redeemed,0)/pairs.reduce((t,p)=>t+p.units,0);
 const lo=mean-1.96*se,hi=mean+1.96*se,placebo=avg('placebo');
 let verdict=n<10?'Too few pairs':lo<+s.hurdle?'Hold: contribution hurdle not cleared':Math.abs(placebo)>+s.guard?'Hold: pre-period check flagged':'Consider a larger pilot';
 return {n,pairs,mean,lo,hi,placebo,redemption,verdict};
}
if(typeof module!=='undefined')module.exports={estimate};
