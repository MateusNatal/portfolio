import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from '../assets/js/lib/projects-data.js';
import { buildCaseHtml } from '../assets/js/case-study.js';

test('buildCaseHtml: campos no idioma pedido e sem blocos vazios', () => {
  const html = buildCaseHtml('analytica', PROJECTS.analytica, 'en', s => s, 'modal');
  assert.match(html, /Visual identity · UI\/UX · Web/);
  const semExtras = buildCaseHtml('mix-economia', PROJECTS['mix-economia'], 'en', s => s, 'modal');
  assert.doesNotMatch(semExtras, /case-links|Ferramentas|Tools/); // sem campos vazios
});

test('buildCaseHtml: escapa o HTML dos dados', () => {
  assert.match(buildCaseHtml('x', { ...PROJECTS.analytica, title: '<b>' }, 'pt', s => s, 'page'), /&lt;b&gt;/);
});

test('buildCaseHtml: blocos opcionais aparecem só quando preenchidos', () => {
  const p = {
    ...PROJECTS.analytica,
    problem: 'P', solution: 'S', process: ['um', 'dois'], results: 'R', learnings: 'L',
    tools: ['Figma'], links: [{ label: 'Site', url: 'https://example.com/?a=1&b="2"' }]
  };
  const html = buildCaseHtml('analytica', p, 'pt', s => s, 'modal');
  for (const label of ['Problema e necessidade', 'Conceito e solução', 'Processo', 'Resultado', 'Aprendizados', 'Ferramentas e tecnologias']) {
    assert.ok(html.includes(label), label);
  }
  assert.match(html, /<ol class="case-list"><li>um<\/li><li>dois<\/li><\/ol>/);
  assert.match(html, /class="case-links"/);
  assert.match(html, /href="https:\/\/example\.com\/\?a=1&amp;b=&quot;2&quot;"/);
  const plain = buildCaseHtml('analytica', PROJECTS.analytica, 'pt', s => s, 'modal');
  for (const label of ['Problema e necessidade', 'Conceito e solução', 'Processo', 'Aprendizados']) {
    assert.ok(!plain.includes(label), label);
  }
});

test('buildCaseHtml: galeria com <picture>, contador e t() nos rótulos', () => {
  const html = buildCaseHtml('analytica', PROJECTS.analytica, 'pt', s => '«' + s + '»', 'modal');
  const slides = html.match(/<figure class="case-slide"/g) || [];
  assert.equal(slides.length, PROJECTS.analytica.images.length);
  assert.match(html, /<picture><source type="image\/webp" srcset="assets\/img\/portfolio\/analytica-logo-principal-800\.webp 800w, assets\/img\/portfolio\/analytica-logo-principal-1600\.webp 1600w, assets\/img\/portfolio\/analytica-logo-principal-2400\.webp 2400w"/);
  assert.match(html, /<img src="assets\/img\/portfolio\/analytica-logo-principal\.jpg"/);
  assert.match(html, /<span data-gallery-current>01<\/span> \/ 08/);
  assert.match(html, /«Contexto e objetivo»/);
  assert.match(html, /id="case-title"/);
});

test('buildCaseHtml: modo modal x página', () => {
  const modal = buildCaseHtml('analytica', PROJECTS.analytica, 'pt', s => s, 'modal');
  const page = buildCaseHtml('analytica', PROJECTS.analytica, 'pt', s => s, 'page');
  assert.match(modal, /<h2 class="case-title" id="case-title">Analytica<\/h2>/);
  assert.match(page, /<h1 class="case-title" id="case-title">Analytica<\/h1>/);
  assert.match(modal, /href="portfolio-details\.html\?p=analytica"/);
  assert.match(modal, /data-close-case="section"/);
  assert.match(page, /href="index\.html#portfolio"/);
  assert.doesNotMatch(page, /data-close-case/);
});

test('buildCaseHtml: projeto anterior / próximo dá a volta na ordem', () => {
  const first = buildCaseHtml('marca-mn', PROJECTS['marca-mn'], 'pt', s => s, 'page');
  assert.match(first, /data-case-nav="prev" data-slug="trifecta-campanha" href="portfolio-details\.html\?p=trifecta-campanha"/);
  assert.match(first, /data-case-nav="next" data-slug="gabriel-marques"/);
  const en = buildCaseHtml('trifecta-campanha', PROJECTS['trifecta-campanha'], 'en', s => s, 'modal');
  assert.match(en, /data-case-nav="next" data-slug="marca-mn"[^]*Personal brand mn\./);
  // slug fora da ordem: sem navegação entre projetos
  assert.doesNotMatch(buildCaseHtml('x', PROJECTS.analytica, 'pt', s => s, 'page'), /data-case-nav/);
});

test('buildCaseHtml: links só com esquema seguro (http, https, mailto ou relativo)', () => {
  const links = [
    { label: 'js', url: 'javascript:alert(1)' },
    { label: 'js2', url: ' JaVaScRiPt:alert(1)' },
    { label: 'data', url: 'data:text/html,<b>x</b>' },
    { label: 'vb', url: 'vbscript:msgbox(1)' },
    { label: 'ok1', url: 'https://example.com/' },
    { label: 'ok2', url: 'mailto:a@b.c' },
    { label: 'ok3', url: 'portfolio-details.html?p=x' }
  ];
  const html = buildCaseHtml('analytica', { ...PROJECTS.analytica, links }, 'pt', s => s, 'page');
  assert.doesNotMatch(html, /javascript:|data:|vbscript:/i);
  for (const ok of ['https://example.com/', 'mailto:a@b.c', 'portfolio-details.html?p=x']) assert.ok(html.includes('href="' + ok + '"'), ok);
  assert.doesNotMatch(html, />js</);
  // nenhum link seguro: sem bloco de links
  assert.doesNotMatch(buildCaseHtml('analytica', { ...PROJECTS.analytica, links: links.slice(0, 4) }, 'pt', s => s, 'page'), /case-links/);
});

test('buildCaseHtml: cada imagem aponta para a versão ampliada (original com zoom: true, senão a de 2400)', () => {
  const mora = buildCaseHtml('mora', PROJECTS.mora, 'pt', s => s, 'page');
  assert.match(mora, /data-zoom="assets\/img\/portfolio\/mora-01-logo-full\.webp"/);
  assert.equal((mora.match(/data-zoom="/g) || []).length, PROJECTS.mora.images.length);
  const outro = buildCaseHtml('analytica', PROJECTS.analytica, 'pt', s => s, 'page');
  assert.match(outro, /data-zoom="assets\/img\/portfolio\/analytica-logo-principal-2400\.webp"/);
  assert.match(outro, /data-zoom-open[^>]*title="Ampliar imagem"/);
});
