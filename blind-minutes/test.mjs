import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyze,explain} from './coverage.mjs';
import {scenarios} from './fixtures.mjs';

// Independent oracle advances one minute at a time, including across cycles.
function replay(s,t) {
  let skip=s.lost??0;
  for(let wait=0;wait<=5*s.period;wait++) {
    if(!s.checks.includes((t+wait)%s.period)) continue;
    if(skip--===0) return wait+s.handling >= s.deadline;
  }
  throw new Error('no successful poll');
}
for(const {spec,card} of scenarios) test(card,()=>{
  assert.equal(explain(spec),card);
  const {blind,plan,witness}=analyze(spec);
  if(blind) {
    assert.ok(witness.finish>=witness.due);
    assert.ok(replay(spec,witness.arrival));
  } else assert.equal(witness,null);
  if(plan) assert.equal(analyze({...spec,checks:plan}).blind,0);
});
test('the deadline itself is too late',()=>{
  const spec=scenarios[0].spec;
  assert.equal(analyze(spec).blind,135);
  assert.equal(replay(spec,135),true);
  assert.equal(replay(spec,136),false);
  assert.equal(replay(spec,300),false);
  assert.deepEqual(analyze(spec).plan,[0,150]);
  assert.deepEqual(analyze({...spec,lost:1}).plan,[0,75,150,225]);
});
test('same count, different spacing',()=>{
  const s=scenarios[1].spec;
  assert.equal(analyze({...s,lost:0}).blind,0);
  assert.equal(analyze({...s,checks:[149,0],lost:0}).blind,0);
  assert.equal(analyze({...s,checks:[20,0],lost:0}).blind,115);
  assert.equal(analyze(s).blind,270);
});
test('every schedule up to eight minutes against independent replay and exhaustive optimum',()=>{
  let cases=0;
  for(let p=1;p<=8;p++) for(let lost=0;lost<=2;lost++) for(let d=1;d<=3*p+2;d++) {
    let optimal=Infinity, proposed;
    for(let mask=1;mask<(1<<p);mask++) {
      const checks=Array.from({length:p},(_,i)=>i).filter(i=>mask&(1<<i));
      const spec={period:p,checks,lost,deadline:d,handling:1};
      const r=analyze(spec);
      let failures=0;
      for(let t=0;t<p;t++) if(replay(spec,t)) failures++;
      assert.equal(r.blind,failures);
      assert.equal(r.safe,p-failures);
      if(!failures) optimal=Math.min(checks.length,optimal);
      if(r.witness) assert.ok(replay(spec,r.witness.arrival));
      if(r.plan) assert.equal(analyze({...spec,checks:r.plan}).blind,0);
      proposed=r.plan?.length??Infinity;
      cases++;
    }
    assert.equal(proposed,optimal);
  }
  console.log('Schedules evaluated:',cases);
});
for(const variant of [{period:0},{period:1.5},{period:10081},{deadline:0},{handling:-1},
  {checks:[0,0]},{checks:[300]},{checks:[]},{checks:['1']},{checks:[NaN]},
  {checks:[,1]},{lost:5},{lost:-1},{lost:false}]) {
  test('reject '+JSON.stringify(variant),()=>assert.throws(()=>analyze({...scenarios[0].spec,...variant}),RangeError));
}
