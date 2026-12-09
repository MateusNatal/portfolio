import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'assets/img/portfolio';
const LIMITE = 60 * 1024;
const fontes = readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.jpg'));

test('há imagens de portfólio para verificar', () => {
  assert.ok(fontes.length > 0);
});

for (const jpg of fontes) {
  test(`${jpg} tem versões WebP 800 e 1600`, () => {
    const base = jpg.replace(/\.jpg$/i, '');
    const tamanhoJpg = statSync(join(dir, jpg)).size;
    for (const w of [800, 1600]) {
      const webp = join(dir, `${base}-${w}.webp`);
      assert.ok(existsSync(webp), `faltando ${webp}`);
      if (tamanhoJpg >= LIMITE) {
        assert.ok(statSync(webp).size < tamanhoJpg, `${webp} não é menor que o JPG`);
      }
    }
  });
}
