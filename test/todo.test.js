import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/todo.js';

test('add creates an item with incrementing id', () => {
  const store = createStore();
  assert.deepEqual(store.add('first'), { id: 1, text: 'first', priority: 'normal', done: false });
  assert.equal(store.add('second').id, 2);
});

test('add rejects empty text', () => {
  const store = createStore();
  assert.throws(() => store.add('  '), /Text is required/);
});

test('list returns copies', () => {
  const store = createStore();
  store.add('x');
  store.list()[0].text = 'mutated';
  assert.equal(store.list()[0].text, 'x');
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
  assert.equal(store.remove(id).text, 'task');
  assert.deepEqual(store.list().map((i) => i.text), ['keep']);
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
  assert.deepEqual(store.list({ status: 'done' }).map((i) => i.text), ['a']);
  assert.deepEqual(store.list({ status: 'pending' }).map((i) => i.text), ['b']);
  assert.equal(store.list().length, 2);
  assert.throws(() => store.list({ status: 'nope' }), /Unknown status/);
});

test('edit changes the text', () => {
  const store = createStore();
  const { id } = store.add('old');
  assert.equal(store.edit(id, ' new ').text, 'new');
  assert.throws(() => store.edit(id, ''), /Text is required/);
  assert.throws(() => store.edit(99, 'x'), /Todo 99 not found/);
});

test('createStore migrates legacy title field', () => {
  const store = createStore([{ id: 1, title: 'legacy', done: false }]);
  assert.equal(store.list()[0].text, 'legacy');
  assert.equal(store.list()[0].title, undefined);
});

test('add accepts a priority', () => {
  const store = createStore();
  assert.equal(store.add('x', { priority: 'high' }).priority, 'high');
  assert.throws(() => store.add('y', { priority: 'urgent' }), /Unknown priority: urgent/);
});

test('clearDone removes completed items', () => {
  const store = createStore();
  const a = store.add('a');
  store.add('b');
  store.complete(a.id);
  assert.deepEqual(store.clearDone().map((i) => i.text), ['a']);
  assert.deepEqual(store.list().map((i) => i.text), ['b']);
});

test('search matches text case-insensitively', () => {
  const store = createStore();
  store.add('Buy Milk');
  store.add('pay bills');
  assert.deepEqual(store.search('  milk ').map((i) => i.text), ['Buy Milk']);
});
