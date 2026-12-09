import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from '../assets/js/lib/projects-data.js';
import { wrapIndex, resolveSlug, formatClock, shouldPlayIntro, heroGap } from '../assets/js/lib/util.js';

test('wrapIndex', () => {
  assert.equal(wrapIndex(-1, 12), 11);
  assert.equal(wrapIndex(12, 12), 0);
  assert.equal(wrapIndex(5, 12), 5);
});

test('resolveSlug', () => {
  assert.equal(resolveSlug('?p=analytica', PROJECTS), 'analytica');
  for (const s of ['', '?p=', '?p=nada', '?p=__proto__', '?p=constructor']) assert.equal(resolveSlug(s, PROJECTS), null);
});

test('formatClock', () => {
  assert.equal(formatClock(new Date('2026-12-09T15:07:00Z')), '12:07');
  assert.equal(formatClock(new Date('2026-12-09T03:07:00Z')), '00:07');
});

test('shouldPlayIntro', () => {
  assert.equal(shouldPlayIntro({ seen: false, reducedMotion: false }), true);
  assert.equal(shouldPlayIntro({ seen: true, reducedMotion: false }), false);
  assert.equal(shouldPlayIntro({ seen: false, reducedMotion: true }), false);
});

test('heroGap', () => {
  assert.equal(heroGap(1440), 12.2);
  assert.equal(heroGap(3000), 14);
  assert.equal(heroGap(390), 10);
  assert.equal(heroGap(600), 8);
});

test('parseFilterHash', async () => {
  const { parseFilterHash } = await import('../assets/js/lib/util.js');
  const keys = ['identidade', 'impressos', 'placas', 'produtos', 'embalagens', 'web'];
  assert.equal(parseFilterHash('#projetos-web', keys), 'web');
  assert.equal(parseFilterHash('#projetos-identidade', keys), 'identidade');
  assert.equal(parseFilterHash('#projetos-xyz', keys), null);
  assert.equal(parseFilterHash('#portfolio', keys), '*');
  assert.equal(parseFilterHash('', keys), null);
  assert.equal(parseFilterHash('#about', keys), null);
  assert.equal(parseFilterHash('#projetos-', keys), null);
  assert.equal(parseFilterHash(undefined, keys), null);
});
