/**
 * Contas do visualizador ampliado (assets/js/zoom.js), sem DOM: escala para caber na tela,
 * zoom em torno de um ponto e limites do arraste. A imagem é desenhada com
 * transform: translate(x, y) scale(k), com origem no canto superior esquerdo.
 */

/** Escala que faz a imagem caber inteira no palco (pode ampliar originais pequenos). */
export function fitScale(nw, nh, sw, sh) {
  if (!nw || !nh || !sw || !sh) return 1;
  return Math.min(sw / nw, sh / nh);
}

/** Zoom máximo: 4x o tamanho real dos pixels ou 4x o encaixe, o que for maior. */
export function maxScale(fit) {
  return Math.max(4, fit * 4);
}

/** Mantém a imagem no palco: centralizada no eixo em que é menor, sem sobrar borda no eixo em que é maior. */
export function clampPan(v, k, nw, nh, sw, sh) {
  const w = nw * k;
  const h = nh * k;
  const x = w <= sw ? (sw - w) / 2 : Math.min(0, Math.max(sw - w, v.x));
  const y = h <= sh ? (sh - h) / 2 : Math.min(0, Math.max(sh - h, v.y));
  return { k, x, y };
}

/** Novo estado com escala k2 (limitada a [min, max]) mantendo parado o ponto (cx, cy) do palco. */
export function zoomAt(v, k2, cx, cy, min, max) {
  const k = Math.min(max, Math.max(min, k2));
  const r = k / v.k;
  return { k, x: cx - (cx - v.x) * r, y: cy - (cy - v.y) * r };
}
