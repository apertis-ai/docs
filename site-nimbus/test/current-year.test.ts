import { test } from 'node:test';
import assert from 'node:assert/strict';

import { currentYear } from '../src/lib/current-year.ts';

test('the footer year turns at midnight UTC+8', () => {
  assert.equal(currentYear(new Date('2026-12-31T15:59:59Z')), 2026);
  assert.equal(currentYear(new Date('2026-12-31T16:00:00Z')), 2027);
  assert.equal(currentYear(new Date('2027-12-31T16:00:00Z')), 2028);
});
