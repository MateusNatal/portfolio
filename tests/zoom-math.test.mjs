import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fitScale, maxScale, clampPan, zoomAt } from '../assets/js/lib/zoom-math.js';

test('fitScale encaixa pelo lado mais restrito', () => {
  assert.equal(fitScale(2000, 1000, 1000, 1000), 0.5);
  assert.equal(fitScale(500, 1000, 1000, 1000), 1);
  assert.equal(fitScale(0, 0, 100, 100), 1);
});

test('maxScale nunca fica abaixo de 4x', () => {
  assert.equal(maxScale(0.3), 4);
  assert.equal(maxScale(2), 8);
});

test('clampPan centraliza o eixo menor e não deixa sobrar borda no maior', () => {
  assert.deepEqual(clampPan({ x: 50, y: 50 }, 0.5, 1000, 1000, 1000, 800), { k: 0.5, x: 250, y: 150 });
  const v = clampPan({ x: 100, y: -5000 }, 2, 1000, 1000, 1000, 800);
  assert.equal(v.x, 0);
  assert.equal(v.y, 800 - 2000);
});

test('zoomAt mantém o ponto sob o cursor e respeita os limites', () => {
  const v = zoomAt({ k: 1, x: 0, y: 0 }, 2, 100, 50, 0.5, 4);
  assert.deepEqual(v, { k: 2, x: -100, y: -50 });
  assert.equal(zoomAt({ k: 1, x: 0, y: 0 }, 99, 0, 0, 0.5, 4).k, 4);
  assert.equal(zoomAt({ k: 1, x: 0, y: 0 }, 0.1, 0, 0, 0.5, 4).k, 0.5);
});
