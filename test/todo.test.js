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

test('remove deletes an item', () => {
  const store = createStore();
  const { id } = store.add('task');
  store.add('keep');
  assert.equal(store.remove(id).title, 'task');
  assert.deepEqual(store.list().map((i) => i.title), ['keep']);
});

test('remove throws for unknown id', () => {
  const store = createStore();
  assert.throws(() => store.remove(7), /Todo 7 not found/);
});

test('list filters by status', () => {
  const store = createStore();
  const a = store.add('a');
  store.add('b');
  store.complete(a.id);
  assert.deepEqual(store.list({ status: 'done' }).map((i) => i.title), ['a']);
  assert.deepEqual(store.list({ status: 'pending' }).map((i) => i.title), ['b']);
  assert.equal(store.list().length, 2);
  assert.throws(() => store.list({ status: 'nope' }), /Unknown status/);
});

test('edit changes the title', () => {
  const store = createStore();
  const { id } = store.add('old');
  assert.equal(store.edit(id, ' new ').title, 'new');
  assert.throws(() => store.edit(id, ''), /Title is required/);
  assert.throws(() => store.edit(99, 'x'), /Todo 99 not found/);
});
