import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toCsv } from '../src/csv.js';

test('toCsv writes header for empty list', () => {
  assert.equal(toCsv([]), 'id,title,done\n');
});

test('toCsv writes one row per item', () => {
  const csv = toCsv([
    { id: 1, title: 'milk', done: true },
    { id: 2, title: 'bills', done: false },
  ]);
  assert.equal(csv, 'id,title,done\n1,milk,true\n2,bills,false\n');
});

test('toCsv escapes commas, quotes and newlines', () => {
  const csv = toCsv([
    { id: 1, title: 'milk, bread and "eggs"', done: false },
    { id: 2, title: 'line1\nline2', done: true },
  ]);
  assert.equal(
    csv,
    'id,title,done\n1,"milk, bread and ""eggs""",false\n2,"line1\nline2",true\n',
  );
});
