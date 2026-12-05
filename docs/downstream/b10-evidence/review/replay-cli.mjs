// Replay the original ConPTY assertions with review-local output paths.
import {readFileSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const dir='docs/downstream/b10-evidence/review/';
const source=readFileSync(dir+'config-replay.mjs','utf8').replaceAll('../../../../../../poc/','../../../../poc/');
writeFileSync(dir+'config-replay-v2.mjs',source,{flag:'wx'});
const r=spawnSync(process.execPath,[dir+'config-replay-v2.mjs'],{encoding:'utf8',timeout:60000});
writeFileSync(dir+'config-retry.txt',(r.stdout??'')+(r.stderr??''),{flag:'wx'});
writeFileSync(dir+'config-retry.json',JSON.stringify({command:'node docs/downstream/b10-evidence/review/config-replay-v2.mjs',exit:r.status,error:r.error?.message},null,2),{flag:'wx'});
console.log(r.status,r.stdout,r.stderr);
