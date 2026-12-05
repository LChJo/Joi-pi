// Keep the L3 source copy and all child-process writable roots inside a dedicated sandbox.
import { spawnSync } from 'node:child_process';
import { mkdir, rm } from 'node:fs/promises';
import path from 'node:path';

export function layout(base) {
  return Object.fromEntries(['source', 'data', 'config', 'cache', 'home', 'temp', 'worktree', 'explicit', 'platform'].map(name => [name, path.resolve(base, name === 'source' ? 'dist/source' : name)]));
}

export function isolatedEnvironment(paths, parent = process.env) {
  const env = {};
  for (const key of ['PATH', 'Path', 'SystemRoot', 'SYSTEMROOT', 'COMSPEC', 'PATHEXT', 'WINDIR']) {
    if (parent[key] !== undefined) env[key] = parent[key];
  }
  return Object.assign(env, {
    HOME: paths.home, USERPROFILE: paths.home,
    APPDATA: paths.config, LOCALAPPDATA: paths.platform,
    XDG_CONFIG_HOME: paths.config, XDG_CACHE_HOME: paths.cache, XDG_DATA_HOME: paths.platform,
    TEMP: paths.temp, TMP: paths.temp, TMPDIR: paths.temp,
    HARNESSL3_HOME: paths.data, npm_config_cache: paths.cache,
    npm_config_userconfig: path.join(paths.config, 'npmrc'),
    npm_config_globalconfig: path.join(paths.config, 'global-npmrc'),
    npm_config_update_notifier: 'false', NO_COLOR: '1',
    GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(paths.config, 'gitconfig'),
  });
}

export async function initialize(paths) {
  for (const directory of Object.values(paths)) await mkdir(directory, { recursive: true });
  // L3 discovers enclosing repositories; a nested Git boundary prevents registering Pi itself.
  const result = spawnSync('git', ['init', '--quiet', paths.worktree], { env: isolatedEnvironment(paths), encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr);
}

export async function cleanup(paths) {
  // The fixed source, installed dependencies and archive survive runtime cleanup.
  for (const [name, directory] of Object.entries(paths)) {
    if (name !== 'source') await rm(directory, { recursive: true, force: true });
  }
}
