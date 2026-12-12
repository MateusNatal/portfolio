import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkImages, webpSize } from '../tools/check-images.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('as imagens dos projetos têm todas as variantes, sem ampliação fora do limite', () => {
  const { errors, total } = checkImages(root);
  assert.deepEqual(errors, []);
  assert.ok(total > 80);
});

test('webpSize recusa arquivos que não são webp', () => {
  assert.equal(webpSize(Buffer.from('nao e uma imagem webp de verdade')), null);
});
