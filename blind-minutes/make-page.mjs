import {readFileSync, writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const page=`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Blind Minutes • coverage lab</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f6f2e7;color:#142f32;font:17px/1.55 system-ui}
main{max-width:790px;margin:4vh auto;padding:20px}h1{font:clamp(45px,8vw,78px)/1.05 Georgia;margin:.3em 0}
small{font:700 13px monospace;letter-spacing:.12em}section{background:#153d3d;color:#fff;padding:5%;border-radius:18px;margin:24px 0}
b{color:#fad36d}strong{font-size:1.6em}#strip{height:48px;margin:18px 0;display:flex;overflow:hidden;border-radius:6px}
.safe{background:#84e5c2}.risk{background:repeating-linear-gradient(-45deg,#e19553 0 4px,#ffd78d 4px 9px)}
form{display:grid;grid-template-columns:repeat(auto-fit,minmax(136px,1fr));gap:14px}
input,select,button{color:inherit;font:inherit;background:#fffcf4;padding:10px;border:1px solid #859492;border-radius:8px;width:100%}
button{cursor:pointer;background:#153d3d;color:white}label{font-size:15px;font-weight:600}
p{margin:.8em 0}aside{font-size:.89em;border-left:3px solid #cf894b;padding-left:15px}
</style>
<main>
<small>QUEUE COVERAGE / LOCAL SIMULATOR</small>
<h1>Blind Minutes</h1>
<p>When can a job arrive and still miss its deadline? Each block represents the time between two scheduled checks in a repeating 300-minute cycle.</p>
<form id="f">
<label>Check minutes<input id="checks" value="0" autocomplete="off"></label>
<label>Deadline (min)<input id="due" type="number" value="180" min="1" max="10080"></label>
<label>Work (min)<input id="work" type="number" value="15" min="0" max="10080"></label>
<label>Missed checks<select id="lost"><option>0</option><option>1</option><option>2</option></select></label>
</form>
<section aria-live="polite"><strong id="count"></strong><div id="strip" aria-hidden="true"></div>
<small>1 → 300 MINUTES · <b>STRIPED = AT RISK</b></small><p id="trace"></p></section>
<p id="advice"></p><button id="apply">Try the suggested schedule locally</button>
<p>Enter distinct check minutes from 0 to 299, separated by commas. Each poll sees arrivals at its own minute. Finishing at the deadline is too late.</p>
<aside>One job, no queue. Any run of missed checks is bounded by the selected number. A striped minute can fail under some allowed outage. It does not estimate the likelihood of failure. Nothing here changes your scheduler.</aside>
</main>
<script type="module">
${readFileSync('coverage.mjs','utf8')}
const el=id=>document.getElementById(id);
function render(){
  el('strip').replaceChildren();
  el('apply').disabled=true;
  el('trace').textContent=el('advice').textContent='';
  try{
    const checks=el('checks').value.split(',').map(x=>/^\\d+$/.test(x.trim())?Number(x):NaN);
    const s={period:300,checks,deadline:el('due').valueAsNumber,handling:el('work').valueAsNumber,lost:Number(el('lost').value)};
    const {blind,gaps,witness:w,plan}=analyze(s);
    el('count').textContent=blind+' of 300 start minutes at risk';
    const safe=Array(300);
    for(const g of gaps) for(let t=g.after+1;t<=g.through;t++)safe[(t-1)%300]=t>g.after+g.blind;
    for(let start=0;start<300;){
      let end=start+1;
      while(end<300 && safe[end]===safe[start])end++;
      const block=document.createElement('div');
      block.className=safe[start]?'safe':'risk';
      block.style.flex=end-start;
      el('strip').append(block);
      start=end;
    }
    el('trace').textContent=w?'Arrives at '+w.arrival+'. '+(w.missed.length?'Missed checks at '+w.missed.join(', ')+'. ':'')+'Detected at '+w.detected+', finished at '+w.finish+', due at '+w.due+'. Times continue past minute 300.':'Every starting minute is covered under these assumptions.';
    el('advice').textContent=plan?'Minimum checks per cycle: '+plan.length+'. One possible schedule starts at '+plan.slice(0,8).join(', ')+(plan.length>8?' …':'.'):'No schedule can cover every minute under these conditions.';
    el('apply').disabled=!plan;
    el('apply').onclick=()=>{el('checks').value=plan.join(', ');render()};
  }catch{el('count').textContent='Check the numbers and remove duplicate minutes.'}
}
el('f').oninput=render;el('f').onsubmit=e=>e.preventDefault();render();
</script></html>\n`;
if(process.argv.includes('--check'))assert.equal(readFileSync('index.html','utf8').replaceAll('\\r\\n','\\n'),page.replaceAll('\\r\\n','\\n'));
else writeFileSync('index.html',page);
