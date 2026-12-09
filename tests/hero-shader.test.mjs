import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VERTEX_SRC, FRAGMENT_SRC, UNIFORMS } from '../assets/js/hero-shader.js';

test('o fragment shader declara todos os uniforms que o hero.js liga', () => {
  for (const name of UNIFORMS) {
    assert.match(FRAGMENT_SRC, new RegExp(`uniform\\s+\\w+\\s+${name}\\b`), `falta uniform ${name}`);
  }
  assert.match(FRAGMENT_SRC, /uniform\s+vec3\s+uRipples\[4\]/);
});

test('shaders são WebGL 1 (sem #version 300 es) e o vértice expõe aPos', () => {
  assert.doesNotMatch(FRAGMENT_SRC, /#version/);
  assert.match(VERTEX_SRC, /attribute\s+vec2\s+aPos/);
  assert.match(FRAGMENT_SRC, /gl_FragColor/);
});

test('fórmulas-chave do protótipo estão no shader', () => {
  for (const frag of ['pow(clamp(val, 0.0, 1.0), 3.4) * 0.62', 'uGap * 0.62 * sqrt', 'uGap * 0.38', 'age * 620.0', 'sm(uReveal, uReveal - 0.25']) {
    assert.ok(FRAGMENT_SRC.includes(frag), `falta: ${frag}`);
  }
});
