import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toCsv } from '../src/csv.js';

test('toCsv writes header for empty list', () => {
  assert.equal(toCsv([]), 'id,text,priority,done\n');
});

test('toCsv writes one row per item, missing priority is empty', () => {
  const csv = toCsv([
    { id: 1, text: 'milk', priority: 'high', done: true },
    { id: 2, text: 'bills', done: false },
  ]);
  assert.equal(csv, 'id,text,priority,done\n1,milk,high,true\n2,bills,,false\n');
});

test('toCsv escapes commas, quotes and newlines', () => {
  const csv = toCsv([
    { id: 1, text: 'milk, bread and "eggs"', priority: 'low', done: false },
    { id: 2, text: 'line1\nline2', priority: 'normal', done: true },
  ]);
  assert.equal(
    csv,
    'id,text,priority,done\n1,"milk, bread and ""eggs""",low,false\n2,"line1\nline2",normal,true\n',
  );
});
