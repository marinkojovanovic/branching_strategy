import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function runCli(args, env = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'todo-cli-'));
  try {
    const opts = {
      encoding: 'utf8',
      env: { PATH: process.env.PATH, TODO_FILE: join(dir, 'todos.json'), ...env },
    };
    spawnSync(process.execPath, ['src/index.js', 'add', 'milk'], opts);
    return spawnSync(process.execPath, ['src/index.js', ...args], opts);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('export is hidden when csv_export flag is off', () => {
  const res = runCli(['export']);
  assert.equal(res.status, 1);
  assert.match(res.stderr, /Unknown command: export/);
});

test('export prints CSV when csv_export flag is on', () => {
  const res = runCli(['export'], { FEATURE_CSV_EXPORT: 'true' });
  assert.equal(res.status, 0);
  assert.equal(res.stdout, 'id,title,done\n1,milk,false\n');
});
