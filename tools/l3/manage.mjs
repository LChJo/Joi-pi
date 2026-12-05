// Acquire the pinned local Git archive and run L3-only installation/build commands in isolation.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { layout, isolatedEnvironment, initialize, cleanup } from './environment.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const base = path.join(root, '.artifacts/b04');
const paths = layout(base);
const evidence = path.join(root, 'docs/downstream/b04-evidence');
const env = isolatedEnvironment(paths);
// Archive builds must not misidentify the parent Pi repository as their source repository.
env.GIT_CEILING_DIRECTORIES = path.dirname(base);
const source = 'I:/AI/HarnessL3';
const commit = 'a4bc94fa64b6f4170139a86fd2239cf0a8cb2b23';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
await mkdir(evidence, { recursive: true });
function run(label, command, args, cwd = paths.source) {
  const result = spawnSync(command, args, { cwd, env, encoding: 'utf8', timeout: 900000, maxBuffer: 32 * 1024 * 1024 });
  const text = `COMMAND ${command} ${args.join(' ')}\nEXIT_CODE=${result.status}\n${result.stdout}\nSTDERR\n${result.stderr}`;
  return writeFile(path.join(evidence, label + '.txt'), text).then(() => {
    console.log(text);
    assert.ifError(result.error);
    assert.equal(result.status, 0);
    return result.stdout.trim();
  });
}
switch (process.argv[2]) {
  case 'snapshot':
  case 'verify': {
    await initialize(paths);
    const current = await run('source-head', 'git', ['rev-parse', 'HEAD'], source);
    assert.equal(current, commit);
    assert.equal(await run('source-status', 'git', ['status', '--porcelain=v1', '--untracked-files=normal'], source), '');
    const archive = path.join(base, 'harnessl3-source.tar');
    if (process.argv[2] === 'snapshot') {
      try { await access(path.join(paths.source, 'package.json')); throw new Error('Source already exists; retain it and use verify/install/build instead'); }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
      await run('archive', 'git', ['archive', '--format=tar', '--output=' + archive, commit], source);
      await run('extract', 'tar', ['-xf', 'harnessl3-source.tar', '-C', 'dist/source'], base);
    }
    const files = (await run('source-files', 'git', ['ls-tree', '-r', '--name-only', commit], source)).split('\n');
    const hashes = [];
    for (const file of files) {
      const original = sha(await readFile(path.join(source, file)));
      const copied = sha(await readFile(path.join(paths.source, file)));
      // Git export/checkout attributes can change line endings; retain all three byte hashes.
      const blob = spawnSync('git', ['show', commit + ':' + file], { cwd: source, env, maxBuffer: 32 * 1024 * 1024 });
      assert.equal(blob.status, 0);
      if (copied !== sha(blob.stdout)) {
        assert.equal(sha((await readFile(path.join(paths.source, file), 'utf8')).replaceAll('\r\n', '\n')), sha(blob.stdout.toString('utf8').replaceAll('\r\n', '\n')), file);
      }
      hashes.push({ file, sha256: copied, worktreeSha256: original, committedSha256: sha(blob.stdout) });
    }
    await writeFile(path.join(evidence, 'source-manifest.json'), JSON.stringify({ source: 'https://github.com/LChJo/HarnessL3', localSource: source, commit, version: '0.1.10', license: 'Apache-2.0', node: process.version, archive: path.relative(root, archive), archiveSha256: sha(await readFile(archive)), files: hashes }, null, 2));
    if (process.argv[2] === 'snapshot') {
      for (const [from, to] of [['b04-red.txt', 'environment-red.txt'], ['b04-health-red.txt', 'health-red.txt']]) {
        try { await rename(path.join(root, 'docs/downstream', from), path.join(evidence, to)); }
        catch (error) { if (error.code !== 'ENOENT') throw error; }
      }
    }
    break;
  }
  case 'install':
  case 'build': {
    await initialize(paths);
    const command = process.argv[2];
    const npmArgs = command === 'install' ? ['ci', '--ignore-scripts', '--no-audit', '--no-fund'] : ['run', 'build'];
    if (process.platform === 'win32') await run(command, process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'npm ' + npmArgs.join(' ')]);
    else await run(command, 'npm', npmArgs);
    break;
  }
  case 'init': await initialize(paths); console.log('EXIT_CODE=0: isolated directories initialized'); break;
  case 'cleanup':
    await run('manual-stop', process.execPath, [path.join(paths.source, 'bin/harnessl3.mjs'), 'serve', 'stop', '--json', '--quiet-progress'], paths.home);
    await cleanup(paths); console.log('EXIT_CODE=0: runtime removed, source retained'); break;
  default: throw new Error('Usage: node tools/l3/manage.mjs snapshot|verify|install|build|init|cleanup');
}
