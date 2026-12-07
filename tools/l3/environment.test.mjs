// Test workspace-local isolation without accessing real user data.
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { layout, isolatedEnvironment, initialize, cleanup } from './environment.mjs';

const root = path.resolve('.artifacts');
test('layout keeps source, data, configuration, cache and worktree separate', () => {
  const paths = layout(root);
  assert.equal(new Set(Object.values(paths)).size, Object.values(paths).length);
  for (const value of Object.values(paths)) assert.ok(value.startsWith(root + path.sep));
});
test('environment allowlists OS essentials and replaces user paths and credentials', () => {
  const paths = layout(root);
  const env = isolatedEnvironment(paths, { PATH: 'system', SECRET_TOKEN: 'secret', HARNESSL3_HOME: 'real', TEMP: 'global' });
  assert.equal(env.PATH, 'system');
  assert.equal(env.SECRET_TOKEN, undefined);
  assert.equal(env.HARNESSL3_HOME, paths.data);
  assert.equal(env.TEMP, paths.temp);
  assert.equal(env.XDG_CONFIG_HOME, paths.config);
  assert.equal(env.npm_config_cache, paths.cache);
  assert.equal(env.HOME, paths.home);
});
test('initialization is repeatable; cleanup removes runtime only and preserves source', async () => {
  const scratch = await mkdtemp(path.join(root, 'b04-test-'));
  try {
    const paths = layout(scratch);
    await initialize(paths);
    await access(path.join(paths.worktree, '.git'));
    await initialize(paths);
    await writeFile(path.join(paths.source, 'keep'), 'source');
    await writeFile(path.join(paths.data, 'discard'), 'runtime');
    await cleanup(paths);
    assert.equal(await readFile(path.join(paths.source, 'keep'), 'utf8'), 'source');
    await assert.rejects(access(paths.data));
  } finally { await rm(scratch, { recursive: true, force: true }); }
});
