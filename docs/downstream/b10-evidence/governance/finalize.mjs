// Verify unchanged inputs and record final fail-closed guards after the status documents exist.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { resolve, join } from 'node:path';
const root = process.cwd();
const out = resolve('docs/downstream/b10-evidence/governance');
const put = (name, data) => writeFileSync(join(out, name), typeof data === 'string' ? data : JSON.stringify(data, null, 2), { flag: 'wx' });
const hash = path => { const b = readFileSync(path); return { path, bytes: b.length, sha256: createHash('sha256').update(b).digest('hex') }; };
const before = JSON.parse(readFileSync(join(out, 'before.json'), 'utf8'));
const env = Object.fromEntries(['SystemRoot', 'WINDIR', 'COMSPEC', 'PATH', 'PATHEXT', 'SYSTEMDRIVE'].filter(k => process.env[k]).map(k => [k, process.env[k]]));
const home = resolve('.artifacts/b10-governance-home');
Object.assign(env, { HOME: home, USERPROFILE: home, APPDATA: home, LOCALAPPDATA: home, TEMP: home, TMP: home, PI_OFFLINE: '1', npm_config_offline: 'true' });
const commands = [];
for (const [label, command] of [['final-guard', 'npm run check:patch-ledger -- --explain'], ['final-diff-guard', 'node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain']]) {
 const r = spawnSync(command, { cwd: root, env, shell: true, encoding: 'utf8', timeout: 600000, maxBuffer: 32 * 1024 * 1024 });
 const text = `COMMAND ${command}\nNODE ${process.version} PLATFORM ${process.platform}\n${r.stdout ?? ''}${r.stderr ?? ''}\nEXIT ${r.status}\nERROR ${r.error?.message ?? 'none'}\n`;
 put(label + '.txt', text);
 const summary = { command, exitCode: r.status, error: r.error?.message ?? null, keyOutput: text.split('\n').filter(l => /^(CHANGES|COUNTS|PROTECTED|POC_|PTY_|FAIL unknown)/.test(l)) };
 put(label + '.json', summary); commands.push(summary); console.log(JSON.stringify(summary, null, 2));
}
const files = before.files.map(f => ({ ...hash(f.path), expected: f.sha256 }));
const unexpected = files.filter(f => f.path !== 'docs/downstream/plan-b-status.md' && f.sha256 !== f.expected);
const parse = path => JSON.parse([...readFileSync(path, 'utf8').matchAll(/```json\r?\n([\s\S]*?)\r?\n```/g)][0][1]);
const entries = parse('docs/downstream/patch-ledger.md');
const keysEqual = entries.length === before.keys.length && entries.every((e, i) => e.id === before.keys[i].id && e.path === before.keys[i].path && e.status === before.keys[i].status && (e.reasonCode ?? null) === before.keys[i].reasonCode && (e.mechanicalStatus ?? null) === before.keys[i].mechanicalStatus);
const frozen = Object.entries(parse('docs/downstream/b03-exception.md')).map(([path, expected]) => ({ ...hash(path), expected, pass: hash(path).sha256 === expected }));
const guards = ['scripts/downstream/verify-patch-ledger.mjs', 'scripts/downstream/diff-guard.mjs'].map(path => ({ ...hash(path), unchanged: files.find(f => f.path === path).sha256 === before.files.find(f => f.path === path).sha256 }));
const docs = ['docs/downstream/plan-b-status.md', 'docs/downstream/gap-register-2026-12-03.md'];
const documentChecks = docs.map(path => ({ ...hash(path), hasCrossPlatformPending: readFileSync(path, 'utf8').includes('跨平台待补'), hasNeedsRevise: readFileSync(path, 'utf8').includes('NEEDS_REVISE') }));
const result = { node: process.version, platform: process.platform, commands, unexpected, allowedUpdated: files.filter(f => f.sha256 !== f.expected), ledgerCount: entries.length, ledgerAdded: 0, keysEqual, guards, frozen, frozenPass: frozen.filter(f => f.pass).length, reviewVisible: readdirSync('docs/downstream/b10-evidence/review').length, documentChecks, evidenceFiles: readdirSync(out).map(n => hash(join('docs/downstream/b10-evidence/governance', n))), note: 'Final integrity lists existing files before writing itself. Guard logs are written after their inventory snapshot; counts are time-bound, not a claim of closure. No mutation experiments or restoration were necessary: no original input except the authorized status board was edited.' };
put('final-integrity.json', result);
console.log('UNEXPECTED_CHANGED', unexpected.length, 'KEYS_EQUAL', keysEqual, 'FROZEN', result.frozenPass, '/9', 'GUARDS_UNCHANGED', guards.every(f => f.unchanged), 'REVIEW_VISIBLE', result.reviewVisible);
if (unexpected.length || !keysEqual || result.frozenPass !== 9 || guards.some(f => !f.unchanged) || documentChecks.some(f => !f.hasCrossPlatformPending || !f.hasNeedsRevise)) process.exitCode = 1;
