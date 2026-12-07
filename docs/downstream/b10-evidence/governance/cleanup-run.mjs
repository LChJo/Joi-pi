// Record exact cleanup decisions, preserve policy bytes, and inventory B-10 deliveries.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, unlinkSync, renameSync, lstatSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';

const out = 'docs/downstream/b10-evidence/governance';
const ledgerPath = 'docs/downstream/patch-ledger.md';
const scriptPath = `${out}/cleanup-run.mjs`;
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const fingerprint = path => { const b = readFileSync(path); return { path, bytes: b.length, sha256: digest(b) }; };
const block = text => JSON.parse(text.match(/```json\r?\n([\s\S]*?)\r?\n```/)[1]);
const put = (name, value) => writeFileSync(`${out}/${name}`, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
const guardPath = 'scripts/downstream/verify-patch-ledger.mjs';
const guardText = readFileSync(guardPath, 'utf8');
const guardScripts = [guardPath, 'scripts/downstream/diff-guard.mjs', 'scripts/downstream/verify-patch-ledger.test.mjs'];
const guardBefore = guardScripts.map(fingerprint);
const frozen = block(readFileSync('docs/downstream/b03-exception.md', 'utf8'));
const ledgerText = readFileSync(ledgerPath, 'utf8');
const originalEntries = block(ledgerText);
const recorded = new Set(originalEntries.map(e => e.path));
const tracked = git('ls-files', '-z').split('\0').filter(Boolean);
// Refuse a tracked local credential before reading any tracked file contents.
assert.ok(tracked.every(p => !/^\.[^/]*(?:key|credential|secret)/i.test(p)));
const trackedSet = new Set(tracked);
const trackedBefore = tracked.map(fingerprint);
const statusBefore = git('status', '--porcelain', '--untracked-files=all');
const stagedBefore = git('diff', '--cached', '--binary');
const runGuard = () => spawnSync(process.execPath, ['scripts/downstream/diff-guard.mjs', '--base', 'baseline/v1.7.0', '--explain'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const parse = text => text.split(/\r?\n/).flatMap(line => { const m = line.match(/^([AMD]) (\w+) (.+)$/); return m ? [{ type: m[1], category: m[2], path: m[3] }] : []; });
const first = runGuard();
const changes = parse(first.stdout);
assert.ok(changes.length > 0);
const existing = changes.filter(r => r.path !== scriptPath).map(r => ({ ...r, ...fingerprint(r.path) }));
const initial = changes.filter(r => !recorded.has(r.path));
const plan = initial.map(row => {
 const temporaryCache = /^docs\/downstream\/b10-evidence\/review\/sandbox\/node-compile-cache\/v24\.22\.3-x64-964aae3f\/[0-9a-f]{8}$/.test(row.path);
 const notifier = row.path === 'docs/downstream/b10-evidence/review/sandbox/npm-cache/_update-notifier-last-checked';
 const smoke = row.path === 'docs/downstream/b10-evidence/review/sandbox/pi-browser-smoke.js';
 const temporary = temporaryCache || notifier || smoke;
 const group = row.category === 'unknown' ? 'c-unknown' : temporary ? 'a-temporary' : 'b-delivery';
 const action = temporaryCache || notifier ? 'delete' : smoke ? 'quarantine' : 'retain';
 const basis = temporaryCache ? 'Node compile cache in audit.mjs isolated TEMP; reproducible by Node compilation; not a test, source, config or asserted evidence.' : notifier ? 'Empty npm update-notifier timestamp in audit.mjs isolated npm cache; npm recreates it; not asserted evidence.' : smoke ? 'Generated check-browser-smoke.mjs outputPath=join(tmpdir(), pi-browser-smoke.js); audit.mjs TEMP points to this sandbox; large generated bundle quarantined, not source.' : row.category === 'unknown' ? 'B-10 contract test; preserve test contents; classify falls through line 155, hard failure line 115.' : 'Retained B-10 source/config/registration/build seam or original report, raw command evidence and audit helper; uncertain provenance is retained, never deleted.';
 return { ...row, ...fingerprint(row.path), tracked: trackedSet.has(row.path), ledgerReferenced: ledgerText.includes(row.path), group, action, regenerable: temporary, ticketArtifact: !temporary, basis, predicate: `${guardPath}:${row.category === 'unknown' ? 155 : row.type === 'M' ? 154 : 153}` };
});
assert.ok(plan.filter(p => p.action !== 'retain').every(p => !p.tracked && !p.ledgerReferenced && !p.ticketArtifact && p.regenerable && lstatSync(p.path).isFile()));
const quarantine = '.artifacts/cleanup-quarantine';
assert.equal(spawnSync('git', ['check-ignore', '-q', `${quarantine}/b10-browser-smoke.js`]).status, 0);
assert.ok(!existsSync(`${quarantine}/b10-browser-smoke.js`));
put('cleanup-baseline.json', { head: git('rev-parse', 'HEAD').trim(), ledgerText, originalEntries, keys: originalEntries.map(e => ({ id:e.id, path:e.path, status:e.status, reasonCode:e.reasonCode ?? null, mechanicalStatus:e.mechanicalStatus ?? null })), guardBytes: guardScripts.map(path => ({ ...fingerprint(path), text:readFileSync(path,'utf8') })), trackedBefore, statusBefore, lsFilesBefore: tracked, stagedBefore, existing, guardExit:first.status, guardOutput:first.stdout, guardErrors:first.stderr, frozen:Object.entries(frozen).map(([path,expected])=>({...fingerprint(path),expected})), note:'No role as B-10 product implementer in this Work; no policy edits. Null fields are absent, not PASS.' });
put('cleanup-inventory.json', { counts: Object.fromEntries(['a-temporary','b-delivery','c-unknown'].map(g=>[g,plan.filter(p=>p.group===g).length])), rows:plan, references:['review/audit.mjs isolated TEMP', 'scripts/check-browser-smoke.mjs outputPath', 'verify-patch-ledger.mjs:145-155'], note:'Deletion is by each enumerated literal path only; no recursive or glob removal. Config-sandbox retained by review evidence is untouched.' });
for (const p of plan.filter(p => p.action !== 'retain')) {
 assert.deepEqual(fingerprint(p.path), {path:p.path,bytes:p.bytes,sha256:p.sha256});
 if (p.action === 'delete') unlinkSync(p.path);
 else { mkdirSync(quarantine,{recursive:true}); renameSync(p.path,`${quarantine}/b10-browser-smoke.js`); }
}
assert.deepEqual(tracked.map(fingerprint), trackedBefore);
assert.equal(git('ls-files','-z'),tracked.join('\0')+'\0');
put('cleanup-post.json', { statusAfter:git('status','--porcelain','--untracked-files=all'), lsFilesAfter:git('ls-files','-z').split('\0').filter(Boolean), trackedUnchanged:true, deleted:plan.filter(p=>p.action==='delete'), quarantined:plan.filter(p=>p.action==='quarantine').map(p=>({...p,destination:`${quarantine}/b10-browser-smoke.js`})), note:'Only enumerated untracked generated temporary files removed; all tracked bytes unchanged.' });
const home = resolve('.artifacts/b10-cleanup-home');
mkdirSync(home,{recursive:true});
const env = Object.fromEntries(['SystemRoot','WINDIR','COMSPEC','PATH','PATHEXT','SYSTEMDRIVE','ProgramFiles','ProgramFiles(x86)'].filter(k=>process.env[k]).map(k=>[k,process.env[k]]));
Object.assign(env,{HOME:home,USERPROFILE:home,APPDATA:home,LOCALAPPDATA:home,TEMP:home,TMP:home,PI_CODING_AGENT_DIR:home,PI_OFFLINE:'1',npm_config_offline:'true'});
const commands = [['build','npm run build:offline'],['check','npm run check']];
for (const [label,command] of commands) {
 const r=spawnSync(command,{shell:true,env,encoding:'utf8',timeout:600000,maxBuffer:64*1024*1024});
 const log=`COMMAND ${command}\n${r.stdout??''}${r.stderr??''}\nEXIT ${r.status}\nSIGNAL ${r.signal}\nERROR ${r.error?.message??'none'}\n`;
 put(`cleanup-${label}.txt`,log); console.log(log);
 assert.equal(r.status,0,`Cleanup validation failed: ${command}; stop and restore/regenerate before any registration`);
}
assert.deepEqual(tracked.map(fingerprint),trackedBefore);
assert.equal(git('diff','--cached','--binary'),stagedBefore);
for (const p of existing.filter(p=>!plan.some(r=>r.path===p.path && r.action!=='retain'))) assert.deepEqual(fingerprint(p.path),{path:p.path,bytes:p.bytes,sha256:p.sha256});
put('cleanup-commands.txt', 'COMMAND node docs/downstream/b10-evidence/governance/cleanup-run.mjs\nInternal read-only Git commands: git ls-files -z; git status --porcelain --untracked-files=all; git diff --cached --binary; git check-ignore -q .artifacts/cleanup-quarantine/b10-browser-smoke.js\nBaseline guard command: node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain\nBaseline exit: '+first.status+'\nPer-file unlink/rename actions and before/after status: cleanup-inventory.json and cleanup-post.json\nBuild and full check commands/output/exit: cleanup-build.txt; cleanup-check.txt\nFinal two guard commands/output/exit: cleanup-guards.txt\nNo policy change or v3 exception. No negative fixtures run: policy is unchanged. Cross-platform pending.\n');
const cleaned = runGuard();
const additions = parse(cleaned.stdout).filter(p=>!recorded.has(p.path) && !['unknown','forbidden'].includes(p.category));
const toRegister = [...additions, {path:`${out}/cleanup-registration.json`,type:'A',category:'addition'}, {path:`${out}/cleanup-guards.txt`,type:'A',category:'addition'}];
assert.equal(new Set(toRegister.map(p=>p.path)).size,toRegister.length);
put('cleanup-registration.json', { originalCount:originalEntries.length, rows:toRegister.map((p,i)=>({...p,id:`PATCH-${String(originalEntries.length+i+1).padStart(3,'0')}`,ticket:'B-10'})), note:'Only independently classified addition/small rows; hashes stored in ledger. This manifest and guard log are inventoried after writing; no self-hash assertion.' });
put('cleanup-guards.txt', 'Final guard command output follows after exact inventory registration.\n');
const entries=toRegister.map((p,i)=>({id:`PATCH-${String(originalEntries.length+i+1).padStart(3,'0')}`,ticket:'B-10',path:p.path,type:p.type,reason:'B-10 retained delivery/evidence; exact bytes, not scope authorization',status:'delivered-not-DONE',test:'docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt',removal:'B-35 replay review; preserve historical evidence',upstream:'v1.7.0 downstream artifact/seam',authorization:`Existing independent guard predicate ${guardPath}:${p.type==='M'?154:153}; no new exception`,...fingerprint(p.path)}));
// Structured append preserves every original ledger byte except its closing array delimiter.
const marker=ledgerText.lastIndexOf('\n]\n```');
assert.ok(marker>0);
const prefix=ledgerText.slice(0,marker);
const suffix=ledgerText.slice(marker+2);
const save=()=>writeFileSync(ledgerPath,prefix+',\n'+entries.map(e=>'  '+JSON.stringify(e)).join(',\n')+'\n]'+suffix);
save();
let guardLog='';
for (const command of ['node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain','npm run check:patch-ledger -- --base fb0fe823539f6d04850f6e34748c01f01f212e1f --explain']) {
 const r=spawnSync(command,{shell:true,env,encoding:'utf8',timeout:60000,maxBuffer:64*1024*1024});
 guardLog+=`COMMAND ${command}\n${r.stdout??''}${r.stderr??''}\nEXIT ${r.status}\n`;
 console.log(command,'EXIT',r.status); assert.equal(r.status,1);
 const failures=r.stderr.split(/\r?\n/).filter(l=>l.startsWith('FAIL '));
 assert.equal(failures.length,2); assert.ok(failures.some(l=>l.startsWith('FAIL unknown path: packages/coding-agent/test/harness-extension.test.ts;'))); assert.ok(failures.some(l=>l.startsWith('FAIL Unregistered change: packages/coding-agent/test/harness-extension.test.ts;')));
}
writeFileSync(`${out}/cleanup-guards.txt`,guardLog);
const logEntry=entries.find(e=>e.path===`${out}/cleanup-guards.txt`);
Object.assign(logEntry,fingerprint(logEntry.path)); save();
assert.deepEqual(block(readFileSync(ledgerPath,'utf8')).slice(0,originalEntries.length),originalEntries);
assert.deepEqual(tracked.map(fingerprint),trackedBefore);
assert.deepEqual(guardScripts.map(fingerprint),guardBefore);
assert.equal(readFileSync(guardPath,'utf8'),guardText);
assert.ok(Object.entries(frozen).every(([p,h])=>fingerprint(p).sha256===h));
assert.equal(git('diff','--cached','--binary'),stagedBefore);
const final=runGuard();
assert.equal(final.status,1);
console.log('FINAL',final.stdout.split(/\r?\n/).filter(l=>/^(CHANGES|COUNTS|PROTECTED|POC|PTY)/.test(l)).join('\n'),final.stderr);
console.log('SUMMARY',JSON.stringify({initialMissing:initial.length,initialWithoutOwnRunner:initial.filter(p=>p.path!==scriptPath).length,temporary:plan.filter(p=>p.group==='a-temporary').length,delivery:plan.filter(p=>p.group==='b-delivery').length,unknown:plan.filter(p=>p.group==='c-unknown').length,deleted:plan.filter(p=>p.action==='delete').length,deletedBytes:plan.filter(p=>p.action==='delete').reduce((n,p)=>n+p.bytes,0),quarantined:plan.filter(p=>p.action==='quarantine').length,quarantinedBytes:plan.filter(p=>p.action==='quarantine').reduce((n,p)=>n+p.bytes,0),registered:entries.length,ledger:originalEntries.length+entries.length,trackedChecked:tracked.length,frozen:9,oldEntriesUnchanged:true,sourceBytesUnchanged:true}));
