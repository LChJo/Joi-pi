// Exercise the actual pinned L3 build and compare real data roots without publishing their contents.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { lstat, readdir, readlink, realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { resolveDataRoot } from '../../.artifacts/b04/dist/source/build/core/environment.js';
import { layout, isolatedEnvironment, initialize, cleanup } from './environment.mjs';

const paths = layout(path.resolve('.artifacts/b04'));
const evidence = path.resolve('docs/downstream/b04-evidence');
const env = isolatedEnvironment(paths);
async function fingerprint(root) {
  const hash = createHash('sha256');
  let count = 0;
  async function visit(file, relative) {
    let stat;
    try { stat = await lstat(file); } catch (error) { if (error.code === 'ENOENT') { hash.update('absent'); return; } throw error; }
    hash.update(relative + ':' + stat.mode + ':' + stat.size + ':' + stat.mtimeMs);
    if (stat.isSymbolicLink()) { hash.update(await readlink(file)); return; }
    if (stat.isDirectory()) for (const name of (await readdir(file)).sort()) await visit(path.join(file, name), relative + '/' + name);
    else { for await (const chunk of createReadStream(file)) hash.update(chunk); count++; }
  }
  await visit(root, '');
  return { sha256: hash.digest('hex'), files: count };
}
function cli(label, args) {
  const result = spawnSync(process.execPath, [path.join(paths.source, 'bin/harnessl3.mjs'), ...args], {
    cwd: paths.worktree, env, encoding: 'utf8', timeout: 120000, maxBuffer: 16 * 1024 * 1024,
  });
  // CLI envelopes omit service credentials; never read or log service descriptors.
  return writeFile(path.join(evidence, label + '.txt'), `COMMAND node bin/harnessl3.mjs ${args.join(' ')}\nEXIT_CODE=${result.status}\n${result.stdout}\nSTDERR\n${result.stderr}`).then(() => {
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  });
}
test('real build: root precedence, init, service health, shutdown, cleanup and real-root invariance', async () => {
  const platformEnv = { ...process.env };
  delete platformEnv.HARNESSL3_HOME;
  const roots = [...new Set([await resolveDataRoot(undefined, platformEnv), ...(process.env.HARNESSL3_HOME ? [process.env.HARNESSL3_HOME] : []), 'I:/AI/HarnessL3/.harness', 'I:/AI/HarnessL3/.harness-local'])];
  const before = await Promise.all(roots.map(fingerprint));
  await initialize(paths);
  try {
    assert.equal(await resolveDataRoot(paths.explicit, env), await realpath(paths.explicit));
    assert.equal(await resolveDataRoot(undefined, env), await realpath(paths.data));
    const noHome = { ...env }; delete noHome.HARNESSL3_HOME;
    const expected = process.platform === 'win32' ? path.join(paths.platform, 'HarnessL3') : process.platform === 'darwin' ? path.join(paths.home, 'Library/Application Support/HarnessL3') : path.join(paths.platform, 'harnessl3');
    assert.equal(await resolveDataRoot(undefined, noHome), expected);
    await writeFile(path.join(evidence, 'precedence.json'), JSON.stringify({ explicit: paths.explicit, environment: paths.data, platform: expected, passed: true }, null, 2));
    assert.match(await cli('help', ['--help']), /HarnessL3 0\.1\.10/);
    assert.equal((await cli('version', ['--version'])).trim(), '0.1.10');
    const initialized = JSON.parse(await cli('init', ['init', '--json', '--quiet-progress']));
    assert.equal(initialized.ok, true);
    const status = JSON.parse(await cli('status', ['serve', 'status', '--json', '--quiet-progress']));
    assert.equal(status.ok, true);
    assert.equal(status.data.result.state, 'running');
  } finally {
    await cli('stop', ['serve', 'stop', '--json', '--quiet-progress']);
    const after = await Promise.all(roots.map(fingerprint));
    await writeFile(path.join(evidence, 'real-root-hashes.json'), JSON.stringify({ before, after, unchanged: before.every((item, i) => item.sha256 === after[i].sha256), roots: ['platform-default', 'optional-original-env', 'source-local-roots'], includesMtime: true }, null, 2));
    assert.deepEqual(after, before);
    await cleanup(paths);
    await writeFile(path.join(evidence, 'cleanup.txt'), 'EXIT_CODE=0\nService stopped; runtime roots removed; pinned source and archive retained.\n');
    await initialize(paths);
  }
});
