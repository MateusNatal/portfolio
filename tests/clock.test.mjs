import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brasiliaTime } from '../assets/js/clock.js';

test('brasiliaTime mostra a hora de Brasília (UTC−3), em HH:MM', () => {
  assert.equal(brasiliaTime(new Date('2026-12-11T15:07:00Z')), '12:07');
  assert.equal(brasiliaTime(new Date('2026-07-01T02:30:00Z')), '23:30');
});
