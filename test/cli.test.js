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

test('export prints CSV', () => {
  const res = runCli(['export']);
  assert.equal(res.status, 0);
  assert.equal(res.stdout, 'id,text,priority,done\n1,milk,normal,false\n');
});

test('edit changes a todo', () => {
  const res = runCli(['edit', '1', 'bread']);
  assert.equal(res.status, 0);
  assert.match(res.stdout, /bread/);
});

test('search is hidden without flag and works with it', () => {
  assert.equal(runCli(['search', 'mil']).status, 1);
  const res = runCli(['search', 'MIL'], { FEATURE_SEARCH: 'true' });
  assert.equal(res.status, 0);
  assert.match(res.stdout, /milk/);
});
