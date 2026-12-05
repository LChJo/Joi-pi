// Capture bounded B-10 governance evidence without changing policy or reading local credentials.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, join } from 'node:path';
const root = process.cwd();
const out = resolve('docs/downstream/b10-evidence/governance');
const put = (name, data) => writeFileSync(join(out, name), typeof data === 'string' ? data : JSON.stringify(data, null, 2), { flag: 'wx' });
const block = path => JSON.parse([...readFileSync(path, 'utf8').matchAll(/```json\r?\n([\s\S]*?)\r?\n```/g)][0][1]);
const hash = path => { const b = readFileSync(path); return { path, bytes: b.length, sha256: createHash('sha256').update(b).digest('hex') }; };
const frozen = block('docs/downstream/b03-exception.md');
const inventory = JSON.parse(readFileSync('docs/downstream/b10-evidence/review/inventory-original.json', 'utf8'));
const extra = ['docs/downstream/reviews/B-10-implementation-review.md', 'docs/downstream/b10-evidence/review/final-integrity.json'];
const paths = [...inventory.map(x => x.path), ...extra];
const ledger = block('docs/downstream/patch-ledger.md');
const keys = ledger.map(e => ({ id: e.id, path: e.path, status: e.status, reasonCode: e.reasonCode ?? null, mechanicalStatus: e.mechanicalStatus ?? null }));
const before = paths.map(hash);
put('before.json', { node: process.version, platform: process.platform, files: before, ledgerCount: ledger.length, keys, note: 'Ledger has no reasonCode/mechanicalStatus fields; null means absent, not PASS. Guard category order: addition, small, exception, forbidden, unknown. No policy edits authorized.' });
const home = resolve('.artifacts/b10-governance-home');
mkdirSync(home, { recursive: true });
const env = Object.fromEntries(['SystemRoot', 'WINDIR', 'COMSPEC', 'PATH', 'PATHEXT', 'SYSTEMDRIVE', 'ProgramFiles', 'ProgramFiles(x86)'].filter(k => process.env[k]).map(k => [k, process.env[k]]));
Object.assign(env, { HOME: home, USERPROFILE: home, APPDATA: home, LOCALAPPDATA: home, TEMP: home, TMP: home, PI_CODING_AGENT_DIR: home, PI_OFFLINE: '1', npm_config_offline: 'true' });
const results = [];
for (const [label, command] of [['build', 'npm run build:offline'], ['check', 'npm run check'], ['guard', 'npm run check:patch-ledger -- --explain'], ['diff-guard', 'node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain']]) {
 const start = new Date().toISOString();
 const r = spawnSync(command, { cwd: root, env, shell: true, encoding: 'utf8', timeout: 600000, maxBuffer: 32 * 1024 * 1024 });
 const text = `COMMAND ${command}\nCWD ${root}\nSTART ${start}\nNODE ${process.version} PLATFORM ${process.platform}\n${r.stdout ?? ''}${r.stderr ?? ''}\nEXIT ${r.status}\nSIGNAL ${r.signal}\nERROR ${r.error?.message ?? 'none'}\n`;
 put(label + '.txt', text);
 const row = { label, command, exitCode: r.status, signal: r.signal, error: r.error?.message ?? null, start, end: new Date().toISOString() };
 put(label + '.json', row); results.push(row);
 console.log(label === 'build' || label === 'check' ? text : text.split('\n').filter(l => /^(COMMAND|EXIT|CHANGES|COUNTS|PROTECTED|POC_|PTY_|FAIL unknown)/.test(l)).join('\n'));
}
const after = paths.map(hash);
const changed = after.filter((f, i) => f.bytes !== before[i].bytes || f.sha256 !== before[i].sha256);
const frozenResult = Object.entries(frozen).map(([path, expected]) => ({ ...hash(path), expected, pass: hash(path).sha256 === expected }));
const currentKeys = block('docs/downstream/patch-ledger.md');
put('after.json', { files: after, changed, frozen: frozenResult, frozenPass: frozenResult.filter(f => f.pass).length, ledgerCount: currentKeys.length, ledgerByteUnchanged: changed.every(f => f.path !== 'docs/downstream/patch-ledger.md'), results });
console.log('ORIGINAL_CHANGED', changed.length, 'FROZEN', frozenResult.filter(f => f.pass).length, '/', frozenResult.length, 'LEDGER', currentKeys.length);
if (changed.length || frozenResult.some(f => !f.pass)) process.exitCode = 1;
