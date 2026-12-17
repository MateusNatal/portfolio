// Guarda contra perda de qualidade nas imagens dos projetos.
// 1. Toda imagem listada em projects-data.js precisa de X.jpg e X-800/-1600/-2400.webp, cada webp
//    com a largura exata do nome (nada de variante reaproveitada de outro tamanho).
// 2. Toda prancha precisa estar no manifesto do gerador (tools/pranchas/boards.py), que monta cada
//    largura direto do original numa reamostragem só. Escala da arte: no máximo 1,8x em 2400 e
//    sem ampliar em 1600, a não ser nas imagens de AMPLIACAO_ACEITA (originais pequenos que ainda
//    esperam uma versão maior).
// 3. Projetos com zoom: true precisam de X-full.webp (o original) para cada imagem.
import { existsSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECTS } from '../assets/js/lib/projects-data.js';

export const AMPLIACAO_ACEITA = new Set([
  'convite-casamento-lilian-cartao', // original 592 px
  'convite-casamento-giullia-cartao', // original 592 px
  'placa-obra-floramar-arte',        // original 1200 px; o CDR ainda não exporta por automação
]);

export function webpSize(buf) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null;
  const kind = buf.toString('ascii', 12, 16);
  if (kind === 'VP8X') return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
  if (kind === 'VP8L') {
    const b = buf.readUInt32LE(21);
    return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
  }
  if (kind === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
  return null;
}

export function checkImages(root) {
  const errors = [];
  const data = readFileSync(resolve(root, 'assets/js/lib/projects-data.js'), 'utf8');
  const names = [...new Set([...data.matchAll(/assets\/img\/portfolio\/([^"']+)\.jpg/g)].map((m) => m[1]))];
  const mfPath = resolve(root, 'tools/pranchas/manifesto.json');
  const manifest = existsSync(mfPath) ? JSON.parse(readFileSync(mfPath, 'utf8')) : {};
  const dir = resolve(root, 'assets/img/portfolio');

  for (const n of names) {
    if (!existsSync(resolve(dir, `${n}.jpg`))) errors.push(`${n}.jpg não existe`);
    for (const w of [800, 1600, 2400]) {
      const f = resolve(dir, `${n}-${w}.webp`);
      if (!existsSync(f)) { errors.push(`${n}-${w}.webp não existe`); continue; }
      const size = webpSize(readFileSync(f));
      if (!size) errors.push(`${n}-${w}.webp não é um webp válido`);
      else if (size.w !== w) errors.push(`${n}-${w}.webp tem ${size.w} px de largura`);
    }
  }

  // 3. Projetos com zoom: true têm o original de cada imagem como X-full.webp (visualização ampliada).
  for (const [slug, p] of Object.entries(PROJECTS)) {
    if (!p.zoom) continue;
    for (const src of p.images) {
      const n = src.replace(/^.*\//, '').replace(/\.(jpe?g|png)$/i, '');
      if (!existsSync(resolve(dir, `${n}-full.webp`))) errors.push(`${slug}: ${n}-full.webp não existe (zoom: true)`);
    }
  }

  for (const [n, m] of Object.entries(manifest)) {
    if (m.escala2400 > 1.8 + 1e-6) errors.push(`${n}: arte ampliada ${m.escala2400}x em 2400 (máx. 1,8x)`);
    if (m.escala1600 > 1 + 1e-6 && !AMPLIACAO_ACEITA.has(n)) {
      errors.push(`${n}: arte ampliada ${m.escala1600}x em 1600 (original ${m.origem.join('×')}); use um original maior`);
    }
  }
  return { errors, total: names.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const { errors, total } = checkImages(root);
  if (errors.length) {
    console.error(`check-images: ${errors.length} problema(s)\n  ` + errors.join('\n  '));
    process.exit(1);
  }
  console.log(`check-images: ok (${total} imagens)`);
}
