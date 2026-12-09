/** Funções puras, sem dependência de DOM nem de Node. */

export function countByCategory(projects) {
  const counts = { "*": projects.length };
  for (const p of projects) {
    for (const c of p.cats) counts[c] = (counts[c] || 0) + 1;
  }
  return counts;
}

export function wrapIndex(i, n) {
  return ((i % n) + n) % n;
}

export function resolveSlug(search, projects) {
  const slug = new URLSearchParams(search).get("p");
  return slug && Object.prototype.hasOwnProperty.call(projects, slug) ? slug : null;
}

export function formatClock(date, timeZone = "America/Sao_Paulo") {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone
  }).format(date);
}

export function shouldPlayIntro({ seen, reducedMotion }) {
  return !seen && !reducedMotion;
}

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const round1 = (v) => Math.round(v * 10) / 10;

export function heroGap(width) {
  return width < 600 ? 10 : round1(clamp(width / 118, 8, 14));
}

/**
 * Filtro pedido pelo hash: "#projetos-KEY" → KEY (se for uma categoria conhecida),
 * "#portfolio" → "*" (todos), qualquer outro → null.
 */
export function parseFilterHash(hash, keys) {
  if (typeof hash !== "string" || !hash) return null;
  if (hash === "#portfolio") return "*";
  const m = /^#projetos-([\w-]+)$/.exec(hash);
  return m && keys.includes(m[1]) ? m[1] : null;
}
