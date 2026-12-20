// Integer-minute cycle. Each poll includes arrivals at that minute.
// Delivery must finish strictly before the deadline.
function integer(n, lo, hi, label) {
  if (!Number.isSafeInteger(n) || n < lo || n > hi) throw new RangeError(label);
  return n;
}
export function analyze({period, checks, deadline, handling, lost=0}) {
  integer(period,1,10080,'period');
  integer(deadline,1,10080,'deadline');
  integer(handling,0,10080,'handling');
  integer(lost,0,4,'lost');
  if (!Array.isArray(checks) || checks.length<1 || checks.length>period)
    throw new RangeError('checks');
  const slots = Array.from(checks,n=>integer(n,0,period-1,'slot')).sort((a,b)=>a-b);
  const n=slots.length;
  if (new Set(slots).size!==n) throw new RangeError('duplicate check');
  const at=i=>slots[i%n]+Math.floor(i/n)*period;
  const budget=deadline-handling;
  const k=lost+1;
  const need=budget>0? Math.ceil(k*period/budget) : Infinity;
  const plan=need>period ? null : Array.from({length:need},(_,i)=>Math.floor(i*period/need));
  let blind=0, witness=null;
  const gaps=slots.map((start,i)=>{
    // Arrivals start+1 ... next share the same worst service opportunity.
    const next=at(i+1), service=at(i+k);
    const count=Math.max(0,Math.min(next,service-budget)-start);
    blind+=count;
    if (count && (!witness || service-start-1 > witness.wait)) {
      witness={arrival:start+1, missed:Array.from({length:lost},(_,j)=>at(i+1+j)),
        detected:service, wait:service-start-1, finish:service+handling,
        due:start+1+deadline};
    }
    return {after:start, through:next, detected:service, blind:count};
  });
  return {period,checks:slots,budget,blind,safe:period-blind,witness,plan,gaps};
}

// Map a decision to a local Knolo skill. Do not treat a retrieval as a verdict.
export function explain(spec) {
  const result=analyze(spec);
  if (!result.plan) return 'no-capacity';
  if (!result.blind) return 'covered-cycle';
  if (spec.lost && !analyze({...spec,lost:0}).blind) return 'dropped-poll';
  if (result.gaps.some(g=>g.blind && g.through>=result.period)) return 'cycle-seam';
  return 'late-arrival';
}
