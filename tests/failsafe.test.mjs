import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
const app = readFileSync(resolve(root, 'assets/js/app.js'), 'utf8');

// script inline do <head> (o primeiro <script> sem src)
const head = html.slice(0, html.indexOf('</head>'));
const inline = (head.match(/<script>([\s\S]*?)<\/script>/) || [])[1] || '';

test('o <head> tem fail-safe: sem app-ready em ~3 s, volta ao modo sem JS', () => {
  assert.match(inline, /setTimeout\(/);
  const ms = Number((inline.match(/},\s*(\d+)\s*\)/) || [])[1]);
  assert.ok(ms >= 2000 && ms <= 4000, `timeout de ${ms} ms`);
  assert.match(inline, /contains\('app-ready'\)/);
  for (const cls of ['js', 'js-motion', 'intro-pending']) {
    assert.match(inline, new RegExp(`remove\\('${cls}'\\)`), `não remove ${cls}`);
  }
});

test('app.js marca app-ready antes de qualquer inicialização', () => {
  const body = app.replace(/^\s*import[^;]+;\s*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const ready = body.indexOf("classList.add('app-ready')");
  assert.ok(ready > -1, 'app.js não marca app-ready');
  for (const call of ['initNav(', 'initHero(', 'runIntro(', 'playEntrance(']) {
    const at = body.indexOf(call);
    assert.ok(at === -1 || at > ready, `${call} vem antes de app-ready`);
  }
});

test('app.js não rearma a cortina quando carrega depois do fail-safe', () => {
  assert.match(app, /js-timeout/);
});
