import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECTS, FEATURED, ORDER, CATEGORIES, field } from '../assets/js/lib/projects-data.js';
import { countByCategory } from '../assets/js/lib/util.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('19 projetos e ORDER consistente', () => {
  assert.equal(Object.keys(PROJECTS).length, 19);
  assert.deepEqual([...ORDER].sort(), Object.keys(PROJECTS).sort());
  FEATURED.forEach((s) => assert.ok(PROJECTS[s], s));
});

test('cada projeto tem cats válidas, imagens existentes e nenhum campo inventado', () => {
  // ferramentas e links só onde a fonte é documentada (README / documentos dos próprios projetos;
  // no Roube um Churrasco, os links das redes foram passados pelo autor; na MORA, a declaração de participação da EBAC)
  const COM_FONTE = ['analytica', 'pixbot', 'roube-um-churrasco', 'sintonia', 'ecotech', 'mediapp', 'mora'];
  for (const [slug, p] of Object.entries(PROJECTS)) {
    assert.ok(p.cats.length && p.cats.every((c) => CATEGORIES.some((k) => k.key === c)));
    p.images.forEach((src) => assert.ok(existsSync(resolve(root, src)), src));
    if (!COM_FONTE.includes(slug)) assert.ok(!('tools' in p) && !('links' in p), slug);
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
    { '*': 19, identidade: 6, impressos: 3, placas: 2, produtos: 2, embalagens: 3, web: 7 });
});
