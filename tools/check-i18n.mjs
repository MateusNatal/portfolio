import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { parse } from 'node-html-parser';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const norm = (text) => text.replace(/\s+/g, ' ').trim();

// Os seletores SKIP e a lista ATTRS espelham os de assets/js/i18n.js (que não muda).
function readI18nSource() {
  return readFileSync(resolve(root, 'assets/js/i18n.js'), 'utf8');
}

export function extractDict(source) {
  const m = source.match(/var EN = (\{[\s\S]*?\n  \});/);
  if (!m) throw new Error('literal "var EN = {…};" não encontrado em i18n.js');
  return vm.runInNewContext('(' + m[1] + ')');
}

export function extractSkipSelector(source) {
  const m = source.match(/var SKIP = ((?:"[^"]*"\s*\+?\s*)+);/);
  if (!m) throw new Error('seletor SKIP não encontrado em i18n.js');
  return vm.runInNewContext(m[1]);
}

const ATTRS = ['alt', 'aria-label', 'title', 'data-typed-items'];
const ALWAYS_SKIP = 'script,style,noscript,[lang="en"],[translate="no"]';

export function missingTranslations(html, dict, allow, skipSelector = extractSkipSelector(readI18nSource())) {
  const doc = parse(html);
  const skipped = new Set(doc.querySelectorAll(ALWAYS_SKIP));
  // Elementos do SKIP do i18n.js: texto fica de fora, mas data-typed-items é traduzido.
  const jsOwned = new Set(doc.querySelectorAll(skipSelector));
  const allowed = new Set(allow);
  const missing = [];
  const seen = new Set();

  const report = (raw) => {
    const text = norm(raw);
    if (!text || !/\p{L}/u.test(text)) return;
    if (allowed.has(text) || Object.hasOwn(dict, text) || seen.has(text)) return;
    seen.add(text);
    missing.push(text);
  };

  const walk = (node, underJsOwned) => {
    if (node.nodeType === 3) {
      if (!underJsOwned) report(node.text);
      return;
    }
    if (node.nodeType !== 1) return;
    if (skipped.has(node)) return;
    // Títulos com acento (<em>): a marcação inteira é uma entrada só do dicionário (i18n.js troca o innerHTML).
    if (node.getAttribute('data-i18n-html') !== undefined && !underJsOwned) {
      report(node.innerHTML);
      return;
    }
    const owned = underJsOwned || jsOwned.has(node);
    for (const attr of ATTRS) {
      const v = node.getAttribute(attr);
      if (v === undefined || v === null) continue;
      if (owned && attr !== 'data-typed-items') continue;
      report(v);
    }
    for (const child of node.childNodes) walk(child, owned);
  };

  // O i18n.js só percorre document.body (título e meta description são tratados à parte).
  walk(doc.querySelector('body') ?? doc, false);
  return missing;
}

export function loadAllow() {
  return JSON.parse(readFileSync(resolve(here, 'i18n-allow.json'), 'utf8'));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const source = readI18nSource();
  const dict = extractDict(source);
  const skip = extractSkipSelector(source);
  const allow = loadAllow();
  let failed = false;
  for (const file of ['index.html', 'portfolio-details.html']) {
    const html = readFileSync(resolve(root, file), 'utf8');
    for (const text of missingTranslations(html, dict, allow, skip)) {
      console.error(`${file}: sem tradução EN: ${JSON.stringify(text)}`);
      failed = true;
    }
  }
  if (failed) process.exit(1);
  console.log('check-i18n: ok');
}
