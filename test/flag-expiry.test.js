import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FLAGS } from '../src/flags.js';

test('no feature flag is past its removal deadline', () => {
  const now = Date.now();
  for (const [name, { owner, expires }] of Object.entries(FLAGS)) {
    assert.ok(
      Date.parse(expires) > now,
      `Flag "${name}" (owner: ${owner}) expired on ${expires}; remove it or extend the deadline`,
    );
  }
});
