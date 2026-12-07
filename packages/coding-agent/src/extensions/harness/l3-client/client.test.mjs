// Exercise the real pinned L3 service through the public client, with isolated writable roots.
import assert from 'node:assert/strict';
import { execFileSync, execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { L3Client } from './index.ts';
import { initialize, isolatedEnvironment, layout } from '../../../../../../tools/l3/environment.mjs';

const root = fileURLToPath(new URL('../../../../../../', import.meta.url));
const cliPath = path.join(root, '.artifacts/b04/dist/source/bin/harnessl3.mjs');
const parent = path.join(root, '.artifacts/b11');
await mkdir(parent, { recursive: true });

async function fixture(t, timeoutMs = 30000) {
  const base = await mkdtemp(path.join(parent, 'client-'));
  const paths = layout(base);
  await initialize(paths);
  await writeFile(path.join(paths.worktree, 'README.md'), 'A bounded client fixture\n');
  const env = isolatedEnvironment(paths);
  env.HARNESS_SKILLS_ROOT = path.join(base, 'methods');
  await mkdir(path.join(env.HARNESS_SKILLS_ROOT, 'quality/check'), { recursive: true });
  await writeFile(path.join(env.HARNESS_SKILLS_ROOT, 'quality/check/SKILL.md'), '---\nname: check\ndescription: Check code\n---\nEXACT METHOD BODY\n');
  const options = { nodeExecutable: process.execPath, cliPath, cwd: paths.worktree, dataRoot: paths.data, env, timeoutMs };
  const raw = (args) => new Promise((resolve, reject) => execFile(process.execPath, [cliPath, ...args, '--json', '--quiet-progress', '--data-dir', paths.data], { cwd: paths.worktree, env, timeout: 30000 }, (error, stdout, stderr) => error ? reject(new Error(stdout + stderr)) : resolve(JSON.parse(stdout))));
  t.after(() => raw(['serve', 'stop']));
  assert.equal((await raw(['init'])).ok, true);
  return { options, client: new L3Client(options), raw, paths, env };
}
function body(result) {
  assert.equal(result.kind, 'response', result.stdout + result.stderr);
  assert.equal(result.exitCode, 0, result.stdout);
  assert.equal(result.envelope.ok, true, result.stdout);
  assert.equal(result.envelope.schemaVersion, 1);
  return result.envelope.data;
}

test('real service: replay, archived read, handoff, close, validation and invalid sync', async t => {
  const f = await fixture(t);
  const id = randomUUID();
  const first = await f.client.start('Client integration', id);
  const entry = body(first);
  const replay = await f.client.start('Client integration', id);
  assert.equal(replay.envelope.replayed, true);
  assert.deepEqual(body(replay), entry);
  assert.equal((await f.raw(['task', 'list'])).data.result.items.length, 1);
  const selected = body(await f.client.select(entry.taskId, { schemaVersion: 1, binding: entry.binding, context: { expand: [], read: [], known: {} }, skills: [{ id: 'quality/check', reason: 'Verify implementation' }] }, randomUUID()));
  const ref = selected.skillPlan.skills[0].files[0];
  const files = body(await f.client.read(entry.taskId, { schemaVersion: 1, files: [{ skillId: 'quality/check', path: ref.path, expectedHash: ref.hash }] }, randomUUID()));
  assert.match(files.files[0].file.content, /EXACT METHOD BODY/);
  const partial = await f.client.read(entry.taskId, { schemaVersion: 1, files: [{ skillId: 'quality/check', path: ref.path, expectedHash: ref.hash }, { skillId: 'quality/check', path: 'missing.md', expectedHash: '0'.repeat(64) }] }, randomUUID());
  assert.equal(partial.kind, 'response');
  assert.equal(partial.exitCode, 4);
  assert.equal(partial.envelope.data.status, 'partial');
  assert.ok(partial.envelope.data.errors.length);
  assert.equal(body(await f.client.handoff(entry.taskId)).taskId, entry.taskId);
  body(await f.client.validateModel());
  const state = (await f.raw(['sync', 'status'])).data.result;
  const proofId = randomUUID();
  const proof = { schemaVersion: 1, target: first.envelope.target, phaseId: randomUUID(), sourceEpoch: state.sourceEpoch, expectedSourceVersion: state.sourceVersion, expectedModelRevision: state.modelRevision, scope: { paths: ['README.md'], entities: [] }, disposition: 'no-semantic-change', reason: 'Reviewed fixture source', checks: [{ name: 'Fixture review', status: 'passed', evidence: ['README.md'] }] };
  assert.equal(body(await f.client.verifySync(proof, proofId)).result.state, 'verified');
  assert.equal((await f.client.verifySync(proof, proofId)).envelope.replayed, true);
  const invalid = await f.client.verifySync({ schemaVersion: 1 }, randomUUID());
  assert.equal(invalid.kind, 'response');
  assert.equal(invalid.envelope.ok, false);
  assert.notEqual(invalid.exitCode, 0);
  body(await f.client.close(entry.taskId));
  t.diagnostic('one task after same-ID replay; partial and nonzero CLI envelope retained; all eight operations dispatched');
});

test('real service: stale catalog and model revisions are rejected', async t => {
  const f = await fixture(t);
  for (const field of ['catalogRevision', 'modelRevision']) {
    const entry = body(await f.client.start(field));
    const result = await f.client.select(entry.taskId, { schemaVersion: 1, binding: { ...entry.binding, [field]: '0'.repeat(64) }, context: { expand: [], read: [], known: {} }, skills: [] }, randomUUID());
    assert.equal(result.kind, 'response');
    assert.equal(result.envelope.ok, false, result.stdout);
    assert.notEqual(result.exitCode, 0);
    t.diagnostic(`${field}: ${result.envelope.error.code}`);
  }
});

test('real service: committed write with withheld response reconciles by status without resubmission', async t => {
  const f = await fixture(t);
  const descriptor = path.join(f.paths.data, 'service.json');
  const original = JSON.parse(await readFile(descriptor, 'utf8'));
  let deliveries = 0;
  let restored = false;
  let committed;
  const commit = new Promise(resolve => { committed = resolve; });
  const proxy = createServer((request, response) => {
    void (async () => {
      let data = '';
      for await (const chunk of request) data += chunk;
      const isWrite = JSON.parse(data).operation === 'task start';
      if (isWrite) deliveries++;
      const upstream = await fetch(original.url + '/rpc', { method: 'POST', headers: { authorization: 'Bearer ' + original.token, 'x-harness-protocol': '1', 'content-type': 'application/json' }, body: data });
      const receipt = await upstream.json();
      if (isWrite) committed(receipt);
      else response.end(JSON.stringify(receipt));
      // Keep only the response pending; the real service has already committed the write.
    })().catch(error => response.destroy(error));
  });
  await new Promise(resolve => proxy.listen(0, '127.0.0.1', resolve));
  try {
    await writeFile(descriptor, JSON.stringify({ ...original, url: `http://127.0.0.1:${proxy.address().port}` }));
    const id = randomUUID();
    const result = await new L3Client({ ...f.options, timeoutMs: 1500 }).start('Lost response', id);
    assert.equal(result.kind, 'response', result.stdout + result.stderr);
    assert.equal(result.envelope.error.code, 'REQUEST_TIMEOUT');
    assert.equal(result.envelope.error.details.outcome, 'unknown');
    const receipt = await Promise.race([commit, new Promise((_, reject) => { const timer = setTimeout(() => reject(new Error('No commit')), 5000); timer.unref(); })]);
    await writeFile(descriptor, JSON.stringify(original));
    restored = true;
    await f.raw(['serve', 'stop']);
    const status = body(await f.client.requestStatus(id));
    assert.equal(status.result.state, 'completed');
    assert.deepEqual(status.result.receipt, receipt);
    assert.equal(deliveries, 1);
    assert.equal((await f.raw(['task', 'list'])).data.result.items.length, 1);
    assert.equal(body(await f.client.requestStatus(randomUUID())).result.state, 'unknown');
    t.diagnostic('REQUEST_TIMEOUT outcome=unknown; restart then status=completed; write deliveries=1; task count=1');
  } finally {
    if (!restored) await writeFile(descriptor, JSON.stringify(original));
    proxy.closeAllConnections();
    await new Promise(resolve => proxy.close(resolve));
  }
});

test('unit: configuration and runtime policy, protocol rejection and process uncertainty', async t => {
  const f = await fixture(t);
  assert.throws(() => new L3Client({ ...f.options, nodeExecutable: 'node' }), /absolute/);
  assert.throws(() => new L3Client({ ...f.options, timeoutMs: 0 }), /timeout/);
  const script = path.join(f.paths.temp, 'wire.mjs');
  await writeFile(script, 'process.stdout.write("not JSON"); process.stderr.write("separate diagnostic");');
  const malformed = await new L3Client({ ...f.options, cliPath: script }).start('Invalid wire');
  assert.equal(malformed.kind, 'uncertain');
  assert.equal(malformed.reason, 'protocol');
  assert.equal(malformed.stderr, 'separate diagnostic');
  const missing = await new L3Client({ ...f.options, cliPath: path.join(f.paths.temp, 'missing.mjs') }).start('Missing CLI');
  assert.equal(missing.kind, 'uncertain');
  assert.equal(missing.reason, 'process');
  assert.notEqual(missing.exitCode, 0);
  await writeFile(script, 'setInterval(() => {}, 1000);');
  const killed = await new L3Client({ ...f.options, cliPath: script, timeoutMs: 10 }).start('Unresponsive CLI');
  assert.equal(killed.kind, 'uncertain');
  assert.equal(killed.exitCode, null);
  for (const patch of [{ schemaVersion: 2 }, { requestId: randomUUID() }, { ok: true, data: null }, { ok: false, error: {} }]) {
    await writeFile(script, `const id = process.argv.find(arg => arg.startsWith('--request-id=')).split('=')[1]; process.stdout.write(JSON.stringify({ schemaVersion: 1, requestId: id, target: null, replayed: false, ok: true, data: {}, ...${JSON.stringify(patch)} }));`);
    assert.equal((await new L3Client({ ...f.options, cliPath: script }).start('Wire boundary')).kind, 'uncertain');
  }
  const runtime = path.join(f.paths.temp, 'runtime.exe');
  // Runtime policy is also enforced by the actual executable probe, not Pi's process.version.
  assert.match(execFileSync(process.execPath, ['--version'], { encoding: 'utf8' }), /^v24\./);
  await assert.rejects(new L3Client({ ...f.options, nodeExecutable: runtime }).start('Bad runtime'));
});
