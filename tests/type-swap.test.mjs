import { test } from 'node:test';
import assert from 'node:assert/strict';
import { typeFrames, swapTiming } from '../assets/js/type-swap.js';

test('typeFrames: exemplo do brief (apaga e escreve de novo)', () => {
  assert.deepEqual(typeFrames('ab', 'ab'), ['ab', 'a', '', 'a', 'ab']);
});

test('typeFrames: primeiro quadro é from e o último é to', () => {
  for (const [from, to] of [['Analytica', 'Analytica'], ['Sobre', 'About'], ['', 'Web'], ['IA', ''], ['', '']]) {
    const f = typeFrames(from, to);
    assert.equal(f[0], from);
    assert.equal(f[f.length - 1], to);
  }
});

test('typeFrames: um caractere por quadro, passando por vazio uma única vez', () => {
  const f = typeFrames('Web', 'Site');
  assert.deepEqual(f, ['Web', 'We', 'W', '', 'S', 'Si', 'Sit', 'Site']);
  assert.equal(f.filter((s) => s === '').length, 1);
  assert.equal(f.length, 'Web'.length + 'Site'.length + 1);
});

test('typeFrames: vazio para vazio é um quadro só', () => {
  assert.deepEqual(typeFrames('', ''), ['']);
});

test('typeFrames: não quebra pares substitutos nem acentos compostos', () => {
  const f = typeFrames('Amendo’Ká ✳', 'é');
  for (const s of f) assert.equal(s.isWellFormed ? s.isWellFormed() : true, true);
  assert.deepEqual(typeFrames('😀a', ''), ['😀a', '😀', '']);
});

test('swapTiming: 18–28 ms por caractere com teto de 450 ms', () => {
  const short = swapTiming(4);           // "Web " → 8 passos
  assert.ok(short.perStep >= 18 && short.perStep <= 28, `perStep ${short.perStep}`);
  const long = swapTiming(60);           // 120 passos: o teto manda
  assert.ok(long.total <= 450, `total ${long.total}`);
  assert.equal(swapTiming(0).total, 0);
});
