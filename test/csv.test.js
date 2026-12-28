import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toCsv } from '../src/csv.js';

test('toCsv writes header for empty list', () => {
  assert.equal(toCsv([]), 'id,text,done\n');
});

test('toCsv writes one row per item', () => {
  const csv = toCsv([
    { id: 1, text: 'milk', done: true },
    { id: 2, text: 'bills', done: false },
  ]);
  assert.equal(csv, 'id,text,done\n1,milk,true\n2,bills,false\n');
});

test('toCsv escapes commas, quotes and newlines', () => {
  const csv = toCsv([
    { id: 1, text: 'milk, bread and "eggs"', done: false },
    { id: 2, text: 'line1\nline2', done: true },
  ]);
  assert.equal(
    csv,
    'id,text,done\n1,"milk, bread and ""eggs""",false\n2,"line1\nline2",true\n',
  );
});
