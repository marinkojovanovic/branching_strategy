import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadItems, saveItems } from '../src/storage.js';
import { createStore } from '../src/todo.js';

test('load returns empty list for missing file', () => {
  assert.deepEqual(loadItems('/nonexistent/todos.json'), []);
});

test('save and load round-trip, ids continue', () => {
  const dir = mkdtempSync(join(tmpdir(), 'todo-'));
  try {
    const path = join(dir, 'todos.json');
    const store = createStore();
    store.add('a');
    store.add('b');
    saveItems(path, store.list());

    const reloaded = createStore(loadItems(path));
    assert.equal(reloaded.list().length, 2);
    assert.equal(reloaded.add('c').id, 3);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
