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
