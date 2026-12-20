import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { explain, analyze } from './coverage.mjs';
import { scenarios } from './fixtures.mjs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const pin = '99f81e4323d59d4f822de1281115ad33f0bf59927bf3d03ba03993fec4eeeacc';
const image = resolve('skills.v5');
assert.equal(createHash('sha256').update(readFileSync(image)).digest('hex'),pin);
const home = mkdtempSync(join(tmpdir(),'blind-minutes-'));
const env = {HOME:home, USERPROFILE:home, TEMP:home, TMP:home, PATH:process.env.PATH};
if(process.env.SystemRoot) env.SystemRoot=process.env.SystemRoot;
const entry = (pkg,bin)=>resolve('node_modules/@knolo',pkg,'bin',bin+'.mjs');
const run=(file,...args)=>execFileSync(process.execPath,[file,...args],{env,encoding:'utf8',windowsHide:true});
const cli=(...args)=>run(entry('cli','knolo'),...args);
const config=join(home,'knolo-mcp.json'), audit=join(home,'audit');
mkdirSync(audit);
const record=process.argv.includes('--record');
if(record) mkdirSync('proof',{recursive:true});

if(process.argv.includes('--rebuild')){
  const settings=join(home,'box.json');
  mkdirSync(join(home,'managed'));
  const box=entry('box','knolo-box');
  run(box,'init','--config',settings,'--skills',resolve('skills'),'--managed-skills',join(home,'managed'),'--agent','publisher');
  run(box,'build','--config',settings);
  const rebuilt=readFileSync(join(home,'.knolo','box','skills.v5'));
  assert.deepEqual(rebuilt,readFileSync(image),'Rebuild did not reproduce the checked-in bytes');
  console.log('Five local skills rebuilt byte-for-byte.');
}
cli('verify',image);
cli('mount','add','sha256:'+pin,'--path',image,'--policy',resolve('policy.json'),'--config',config,'--id','skills','--agent','receiver','--audit-dir',audit);
const client = new Client({name:'blind-minutes',version:'1.0.0'});
try{
  await client.connect(new StdioClientTransport({command:process.execPath,args:[entry('mcp','knolo-mcp'),'--config',config],env}));
  for(const {spec,card,query} of scenarios){
    const finding=explain(spec);
    assert.equal(finding, card);
    const {blind,plan}=analyze(spec);
    console.log(finding, 'exposed minutes',blind,'replacement',plan);
    const before=new Set(readdirSync(audit));
    const result=await client.callTool({name:'knolo_search',arguments:{query,limit:1}});
    assert(!result.isError);
    const content=JSON.stringify(result.content);
    assert(content.includes(card),content.slice(0,400));
    const fresh=readdirSync(audit).filter(n=>!before.has(n)&&n.endsWith('.json'));
    assert.equal(fresh.length,1);
    const id=fresh[0].slice(0,-5);
    const live=join(home,card+'.receipt.json');
    cli('receipt','export',id,'--config',config,'--out',live);
    const proof='proof/'+card;
    const file=proof+'.receipt.json';
    if(record) writeFileSync(file,readFileSync(live));
    const archived=JSON.parse(readFileSync(file,'utf8')).receipt;
    const current=JSON.parse(readFileSync(live,'utf8')).receipt;
    assert.equal(archived.query,query);
    assert.equal(archived.hitCount,1);
    assert.deepEqual(archived.returned,current.returned);
    for (const verb of ['verify','cite']){
      const output=cli('receipt',verb,file,'--pack','skills.v5');
      const result=JSON.parse(output);
      if(record) writeFileSync(proof+'.'+verb+'.json',output);
      assert.deepEqual(result,JSON.parse(readFileSync(proof+'.'+verb+'.json','utf8')));
      const freshResult=JSON.parse(cli('receipt',verb,live,'--pack',image));
      if(verb==='verify'){
        assert.equal(result.ok,true);
        assert.equal(freshResult.ok,true);
        assert.equal(freshResult.byteSha256,pin);
      }else{
        assert.equal(freshResult.pack.byteSha256,pin);
        assert.deepEqual(freshResult.pack,result.pack);
      }
    }
    console.log(card,query,'search, export, verify, cite OK');
  }
}finally{
  await client.close();
  rmSync(home,{recursive:true,force:true,maxRetries:3});
}

