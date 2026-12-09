import { existsSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';

const SKIP = /^(https?:|\/\/|mailto:|tel:|#|data:|javascript:)/i;

function candidates(el) {
  const out = [];
  for (const attr of ['src', 'href', 'poster']) {
    const v = el.getAttribute(attr);
    if (v) out.push(v.trim());
  }
  const srcset = el.getAttribute('srcset');
  if (srcset) {
    for (const part of srcset.split(',')) {
      const url = part.trim().split(/\s+/)[0];
      if (url) out.push(url);
    }
  }
  return out;
}

export function findBrokenRefs(html, baseDir) {
  const root = parse(html);
  const broken = [];
  for (const el of root.querySelectorAll('*')) {
    for (const ref of candidates(el)) {
      if (SKIP.test(ref)) continue;
      if (ref.startsWith('/')) { broken.push(ref); continue; }
      const clean = ref.split('#')[0].split('?')[0];
      if (!clean) continue;
      if (!existsSync(resolve(baseDir, decodeURIComponent(clean)))) broken.push(ref);
    }
  }
  return broken;
}

const here = dirname(fileURLToPath(import.meta.url));
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const base = resolve(here, '..');
  let failed = false;
  for (const file of ['index.html', 'portfolio-details.html']) {
    const bad = findBrokenRefs(readFileSync(resolve(base, file), 'utf8'), base);
    for (const b of bad) { console.error(`${file}: referência quebrada: ${b}`); failed = true; }
  }
  if (failed) process.exit(1);
  console.log('check-paths: ok');
}
