// Derive exact path classifications and conservation evidence from full byte reads.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
const dir='docs/downstream/b10-evidence/review/';
const put=(p,s)=>writeFileSync(dir+p,typeof s==='string'?s:JSON.stringify(s,null,2),{flag:'wx'});
const read=p=>readFileSync(p,'utf8');const json=p=>JSON.parse(read(p));const block=p=>JSON.parse([...read(p).matchAll(/```json\r?\n([\s\S]*?)\r?\n```/g)][0][1]);
const hash=p=>{const b=readFileSync(p);return {sha256:createHash('sha256').update(b).digest('hex'),bytes:b.length}};
const before=json(dir+'before.json');const original=before.files.filter(f=>!f.path.startsWith(dir));
const source=read('scripts/downstream/verify-patch-ledger.mjs');const classify=runInNewContext('('+source.slice(source.indexOf('function classify('))+')',{protectedHashes:block('docs/downstream/b03-exception.md'),pocFiles:block('docs/downstream/b03-poc-exception-v1.md'),ptyFiles:block('docs/downstream/b03-poc-exception-v2.md')});
const ledger=block('docs/downstream/patch-ledger.md');const recorded=new Map(ledger.map(e=>[e.path,e]));
const rows=original.map(f=>({...f,category:classify(f.path,f.type),registered:recorded.get(f.path)?.type===f.type,resolution:classify(f.path,f.type)==='unknown'?'b: exact independent v3 approval AND ledger required':recorded.has(f.path)?'a0: already recorded; retain policy/bindings':'a1: exact ledger registration sufficient for path inventory'}));
put('inventory-original.json',rows);put('inventory-original.tsv','path\ttype\tbytes\tsha256\tcategory\tregistered\tresolution\n'+rows.map(r=>[r.path,r.type,r.bytes,r.sha256,r.category,r.registered,r.resolution].join('\t')).join('\n'));
const lines=[];for(const f of original.filter(f=>f.path.startsWith('docs/'))){for(const [i,line] of read(f.path).split(/\r?\n/).entries())if(/PARTIAL|DEFERRED|UNVERIFIED-ENV|NOT-CLOSED|未放行|通过数|DONE|no-go|未通过|尚未|pass [0-9]|pass"|fail"/.test(line))lines.push({path:f.path,line:i+1,text:line});}put('historical-verdicts-expanded.json',lines);
const baseline=json('docs/downstream/layers/layer-12-baseline.json');put('baseline-keys.json',Object.keys(baseline));
const pkg=json('package.json');const headPkg=JSON.parse(execFileSync('git',['show','HEAD:package.json'],{encoding:'utf8'}));
const initial=json('docs/downstream/b10-evidence/build.json').before;const frozen=Object.entries(initial).map(([path,expected])=>({path,expected,...hash(path),pass:hash(path).sha256===expected}));put('frozen-final.json',frozen);
const diff=execFileSync('git',['diff','--no-ext-diff','HEAD','--'],{encoding:'utf8'});put('source-diff.txt',diff);
const historyCheck=baseline.ledger.map((e,i)=>({id:e.id,equal:Object.entries(e).every(([k,v])=>ledger[i]?.[k]===v)}));
const b10files=original.filter(f=>f.path.startsWith('docs/downstream/b10-'));const sensitive=String.fromCharCode(46,65,80,73,32,107,101,121,46,116,120,116);
put('analysis.json',{originalPaths:rows.length,counts:Object.fromEntries(['addition','small','exception','forbidden','unknown'].map(c=>[c,rows.filter(r=>r.category===c).length])),unregistered:rows.filter(r=>!r.registered).length,unknown:rows.filter(r=>r.category==='unknown'),ledger:ledger.length,oldLedgerPreserved:historyCheck.filter(x=>x.equal).length,oldLedgerCompared:historyCheck.length,checkScriptEqualHEAD:pkg.scripts.check===headPkg.scripts.check,modifiedTracked:rows.filter(r=>r.type==='M').map(r=>r.path),addedSkipTodoLines:diff.split('\n').filter(l=>/^\+[^+]/.test(l)&&/\b(?:skip|todo)\b/.test(l)).length,deletedAssertionLines:diff.split('\n').filter(l=>/^-[^-]/.test(l)&&/assert|expect\(/.test(l)).length,sourceChangesDuringReview:original.filter(f=>hash(f.path).sha256!==f.sha256).length,frozenPass:frozen.filter(f=>f.pass).length,historicalLines:lines.length,b10EvidenceFilesRead:b10files.length,sensitiveNameHits:b10files.filter(f=>read(f.path).includes(sensitive)).length});
// Read every original B-10 evidence body, including failed attempts, before deriving comparison facts.
put('implementation-evidence-summary.json',b10files.map(f=>({path:f.path,...hash(f.path),...(f.path.endsWith('.json')?{data:JSON.parse(read(f.path))}:{lineCount:read(f.path).split('\n').length})})));
console.log(read(dir+'analysis.json'));console.log('baseline keys',Object.keys(baseline));
