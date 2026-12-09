import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECTS, FEATURED, ORDER, CATEGORIES, field } from '../assets/js/lib/projects-data.js';
import { countByCategory } from '../assets/js/lib/util.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('12 projetos e ORDER consistente', () => {
  assert.equal(Object.keys(PROJECTS).length, 12);
  assert.deepEqual([...ORDER].sort(), Object.keys(PROJECTS).sort());
  FEATURED.forEach((s) => assert.ok(PROJECTS[s], s));
});

test('cada projeto tem cats válidas, imagens existentes e nenhum campo inventado', () => {
  for (const p of Object.values(PROJECTS)) {
    assert.ok(p.cats.length && p.cats.every((c) => CATEGORIES.some((k) => k.key === c)));
    p.images.forEach((src) => assert.ok(existsSync(resolve(root, src)), src));
    assert.ok(!('tools' in p) && !('links' in p));
  }
});

test('field respeita idioma e não falha sem p.en', () => {
  assert.equal(field(PROJECTS['gabriel-marques'], 'title', 'en'), 'Gabriel Marques English School');
  assert.equal(field(PROJECTS['mix-economia'], 'title', 'en'), 'Mix Economia');
  assert.equal(field(PROJECTS['mix-economia'], 'title', 'pt'), 'Mix Economia');
  assert.equal(field({ title: 'x' }, 'title', 'en'), 'x');
});

test('contagem por categoria', () => {
  assert.deepEqual(countByCategory(Object.values(PROJECTS)),
    { '*': 12, identidade: 4, impressos: 3, placas: 2, produtos: 2, embalagens: 2, web: 2 });
});
