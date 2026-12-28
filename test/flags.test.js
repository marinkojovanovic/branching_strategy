import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isEnabled } from '../src/flags.js';

test('flag is off by default', () => {
  assert.equal(isEnabled('csv_export', {}), false);
});

test('flag is on with true or 1', () => {
  assert.equal(isEnabled('csv_export', { FEATURE_CSV_EXPORT: 'true' }), true);
  assert.equal(isEnabled('csv_export', { FEATURE_CSV_EXPORT: '1' }), true);
});
