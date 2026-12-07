// Preserve the failed report generator and create a corrected new derivative.
import {readFileSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const d='docs/downstream/b10-evidence/review/';
const s=readFileSync(d+'report.mjs','utf8').replace("let final=text.replace(marker,'\\n```json\\n'+proposal+'\\n```\\n\\nauthorization');","let final=text.replace('authorization 应','```json\\n'+proposal+'\\n```\\n\\nauthorization 应');");
writeFileSync(d+'report-v2.mjs',s,{flag:'wx'});
const r=spawnSync(process.execPath,[d+'report-v2.mjs'],{encoding:'utf8'});
writeFileSync(d+'report-retry.txt',(r.stdout??'')+(r.stderr??''),{flag:'wx'});
console.log(r.status,r.stdout,r.stderr);
