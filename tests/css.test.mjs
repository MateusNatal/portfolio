import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cssPath = resolve(root, 'assets/css/main.css');

function readCss() {
  assert.ok(existsSync(cssPath), 'assets/css/main.css não existe');
  return readFileSync(cssPath, 'utf8');
}

/**
 * Parser mínimo de CSS: devolve as regras comuns ({selectors, body, at}) e desce em
 * @media/@supports/@layer. @keyframes e @font-face ficam de fora (não têm seletores).
 */
export function parseRules(css) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [];
  const walk = (text, at) => {
    let i = 0;
    while (i < text.length) {
      const open = text.indexOf('{', i);
      if (open === -1) break;
      const semi = text.indexOf(';', i);
      if (semi !== -1 && semi < open && text.slice(i, semi).trim().startsWith('@')) {
        i = semi + 1; // @import / @charset
        continue;
      }
      const prelude = text.slice(i, open).trim();
      let depth = 1;
      let j = open + 1;
      while (j < text.length && depth > 0) {
        if (text[j] === '{') depth++;
        else if (text[j] === '}') depth--;
        j++;
      }
      const body = text.slice(open + 1, j - 1);
      if (/^@(media|supports|layer|container)\b/.test(prelude)) walk(body, prelude);
      else if (!prelude.startsWith('@')) {
        rules.push({ selectors: prelude.split(',').map((s) => s.trim().replace(/\s+/g, ' ')), body, at });
      }
      i = j;
    }
  };
  walk(src, null);
  return rules;
}

// Estados que escondem conteúdo: só podem existir sob html.js-motion (Review Focus 1).
const HIDES = [
  /(?:^|[;\s{])opacity\s*:\s*0(?:\.0+)?\s*(?:;|!|$)/,
  /visibility\s*:\s*hidden/,
  /clip-path\s*:\s*(?!none\b)/,
];

// Seletores exatos que podem esconder sem .js-motion (pedidos pelo brief).
const EXACT_OK = ['[hidden]', '.menu:not(.is-open)', '.sr-only', 'dialog:not([open])'];

// Ruling B: peças decorativas / de interface (não conteúdo) que nascem ocultas por padrão.
// Um seletor que COMEÇA por uma destas classes pode esconder sem .js-motion.
const UI_CHROME_ALLOWLIST = ['.intro', '.index-preview', '.toast', '.cur-dot', '.cur-ring', '.menu', '.skip-link', '.case-zoom', '.zoom', '.zoom__loading'];

function selectorAllowed(sel) {
  if (sel.startsWith('.js-motion ') || sel.startsWith('html.js-motion ')) return true;
  if (EXACT_OK.includes(sel)) return true;
  return UI_CHROME_ALLOWLIST.some((cls) => sel === cls || new RegExp('^' + cls.replace('.', '\\.') + '(?![\\w-])').test(sel));
}

test('parser enxerga regras dentro de @media e ignora @keyframes', () => {
  const rules = parseRules('@media (min-width:1px){.a{opacity:0}} @keyframes k{from{opacity:0}} .b{color:red}');
  assert.deepEqual(rules.map((r) => r.selectors[0]), ['.a', '.b']);
});

test('allowlist não deixa passar classes com o mesmo prefixo', () => {
  assert.equal(selectorAllowed('.menu-toggle'), false);
  assert.equal(selectorAllowed('.menu:not(.is-open) .menu__link'), true);
  assert.equal(selectorAllowed('.js-motion .reveal'), true);
  assert.equal(selectorAllowed('.reveal'), false);
});

test('estados ocultos de revelação só existem sob .js-motion', () => {
  const offenders = [];
  for (const rule of parseRules(readCss())) {
    if (!HIDES.some((re) => re.test(rule.body))) continue;
    for (const sel of rule.selectors) if (!selectorAllowed(sel)) offenders.push(sel);
  }
  assert.deepEqual(offenders, []);
});

test('section[id] tem scroll-margin-top', () => {
  const ok = parseRules(readCss()).some(
    (r) => r.selectors.includes('section[id]') && /scroll-margin-top\s*:/.test(r.body),
  );
  assert.ok(ok, 'falta section[id] { scroll-margin-top }');
});

test('existe bloco @media (prefers-reduced-motion: reduce)', () => {
  assert.match(readCss(), /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/);
});

test('os oito tokens globais estão em :root com os valores exatos', () => {
  const rootBody = parseRules(readCss())
    .filter((r) => r.selectors.includes(':root') && !r.at)
    .map((r) => r.body)
    .join(';');
  const tokens = {
    '--ink': '#06070A',
    '--graphite': '#101216',
    '--paper': '#EEEBE4',
    '--mist': '#8C909B',
    '--line': 'rgba(238,235,228,.12)',
    '--cyan': '#00C8FF',
    '--magenta': '#FF2D96',
    '--ok': '#9BFF8A',
  };
  for (const [name, value] of Object.entries(tokens)) {
    const m = rootBody.match(new RegExp(name + '\\s*:\\s*([^;]+)'));
    assert.ok(m, `token ${name} ausente em :root`);
    assert.equal(m[1].replace(/\s+/g, '').toLowerCase(), value.toLowerCase(), `valor de ${name}`);
  }
});

test('barra superior tem fundo de vidro denso (contraste do --mist ≥ 4,5:1 até sobre Papel)', () => {
  const rule = parseRules(readCss()).find((r) => r.selectors.includes('.topbar') && !r.at);
  assert.ok(rule, 'regra .topbar ausente');
  assert.match(rule.body, /(?:^|[;\s])backdrop-filter\s*:/, '.topbar sem backdrop-filter');
  // Névoa (#8C909B) sobre Tinta a alfa a, composta com Papel por baixo: a ≥ .88 dá ≥ 4,9:1.
  const m = rule.body.match(/background(?:-color)?\s*:\s*rgba\(\s*6\s*,\s*7\s*,\s*10\s*,\s*([\d.]+)\s*\)/);
  assert.ok(m, '.topbar precisa de fundo rgba(6,7,10,a) sólido');
  assert.ok(Number(m[1]) >= 0.88, `alfa ${m[1]} < .88`);
});
