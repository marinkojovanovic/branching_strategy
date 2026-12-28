import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/todo.js';

test('add creates an item with incrementing id', () => {
  const store = createStore();
  assert.deepEqual(store.add('first'), { id: 1, title: 'first', done: false });
  assert.equal(store.add('second').id, 2);
});

test('add rejects empty title', () => {
  const store = createStore();
  assert.throws(() => store.add('  '), /Title is required/);
});

test('list returns copies', () => {
  const store = createStore();
  store.add('x');
  store.list()[0].title = 'mutated';
  assert.equal(store.list()[0].title, 'x');
});

test('complete marks an item as done', () => {
  const store = createStore();
  const { id } = store.add('task');
  assert.equal(store.complete(id).done, true);
  assert.equal(store.list()[0].done, true);
});

test('complete throws for unknown id', () => {
  const store = createStore();
  assert.throws(() => store.complete(42), /Todo 42 not found/);
});
