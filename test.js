const assert=require('node:assert/strict');
require('./data');const {estimate}=require('./lab');
const s={market:'all',cat:'all',window:'full',baseline:'full',spill:'include',hurdle:50,guard:100};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7);
assert.equal(STUDY.rows,12441600);
assert.deepEqual(STUDY.totals,[86330734495,301984333,6216391]);
const r=estimate(STUDY,s);
assert.equal(r.n,72);
near(r.mean,1667.9593217592587); near(r.placebo,-100.42479629629631);
assert.equal(r.verdict,'Hold: pre-period check flagged');
const sub=estimate(STUDY,{...s,market:1,cat:1,window:'late',spill:'exclude',baseline:'recent',hurdle:75});
assert.equal(sub.n,14);
assert.ok(sub.pairs.every(p=>!p.overlap&&p.market===1));
near(sub.mean,1465.8829761904765);
assert.equal(sub.verdict,'Consider a larger pilot');
const hold=estimate(STUDY,{...s,hurdle:9999});
near(hold.mean,r.mean);assert.equal(hold.verdict,'Hold: contribution hurdle not cleared');
// Independent pool calculation: balanced pairs and identical period lengths mean
// direct subtraction of cohort net totals must match default paired mean.
const total=(first,last)=>STUDY.cube.reduce((sum,row)=>{
for(let d=first;d<last;d++)for(let c=0;c<3;c++)sum+=row[d*18+9+c*3]-row[d*18+c*3];
return sum;},0);
near((total(60,120)-total(0,60))/(72*60*100),r.mean);
console.log('All analytics, aggregate totals, combined filters and decision gate checks passed.');
