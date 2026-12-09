import { test } from 'node:test';
import assert from 'node:assert/strict';
import { missingTranslations } from '../tools/check-i18n.mjs';

test('reporta atributo sem tradução e ignora translate="no"', () => {
  assert.deepEqual(missingTranslations('<p>Olá</p><p translate="no">mn.</p><img alt="Foto">', { 'Olá': 'Hi' }, []), ['Foto']);
});

test('normaliza espaços como o i18n.js', () => {
  assert.deepEqual(missingTranslations('<p>  Olá\n  mundo </p>', { 'Olá mundo': 'Hello world' }, []), []);
});

test('ignora script, style, noscript e [lang="en"]', () => {
  const html = '<script>var a="x"</script><style>.a{}</style><noscript>Sem JS</noscript><p lang="en">Hello</p>';
  assert.deepEqual(missingTranslations(html, {}, []), []);
});

test('ignora descendentes de translate="no" e do SKIP do i18n.js', () => {
  const html = '<div translate="no"><span>Nome</span></div><span id="current-year">2026</span><div id="case-content"><p>Dinâmico</p></div>';
  assert.deepEqual(missingTranslations(html, {}, []), []);
});

test('allowlist e textos sem letras são ignorados', () => {
  assert.deepEqual(missingTranslations('<p>Mateus</p><p>© 2026</p><p>42%</p>', {}, ['Mateus']), []);
});

test('verifica aria-label e title', () => {
  assert.deepEqual(missingTranslations('<a aria-label="Abrir" title="Dica">x1</a>', { 'Abrir': 'Open' }, []), ['Dica', 'x1']);
});

test('[data-i18n-html] é uma unidade: exige a marcação inteira no dicionário e ignora os nós internos', () => {
  const html = '<h2 data-i18n-html>Proje<em>tos</em></h2><h2 data-i18n-html>So<em>bre</em></h2>';
  assert.deepEqual(missingTranslations(html, { 'Proje<em>tos</em>': 'Wo<em>rk</em>' }, []), ['So<em>bre</em>']);
});

test('[data-i18n-html] normaliza espaços e aceita a allowlist', () => {
  const html = '<h2 data-i18n-html>\n  Vamos <em>conversar</em>\n</h2><p data-i18n-html><em>N</em>atal</p>';
  assert.deepEqual(missingTranslations(html, { 'Vamos <em>conversar</em>': "Let's <em>talk</em>" }, ['<em>N</em>atal']), []);
});
