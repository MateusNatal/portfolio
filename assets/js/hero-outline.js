/**
 * N do hero: o contorno da letra se desenha em ciano, a letra se preenche na cor do papel, o contorno
 * some, a letra se apaga e o ciclo recomeça. Um <svg> com o mesmo "N" fica por cima da letra real
 * (que fica transparente, mas continua no texto para leitores de tela e busca).
 * Sem JS ou com movimento reduzido, fica o N do CSS (.hero-name em).
 */
import { reducedMotion } from './lib/env.js';

const NS = 'http://www.w3.org/2000/svg';

export function initHeroOutline(em) {
  if (!em || reducedMotion()) return null;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'hero-n');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const text = document.createElementNS(NS, 'text');
  text.textContent = em.textContent.trim();
  svg.append(text);
  // marcador de linha de base: mede onde o texto real assenta
  const base = document.createElement('i');
  base.className = 'hero-n__base';
  em.append(svg, base);

  const fit = () => {
    const r = em.getBoundingClientRect();
    if (!r.width) return;
    const cs = getComputedStyle(em);
    const fs = parseFloat(cs.fontSize);
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    text.setAttribute('x', parseFloat(cs.paddingLeft));
    text.setAttribute('y', base.offsetTop);
    text.style.fontSize = fs + 'px';
    svg.style.setProperty('--len', Math.round(fs * 4.8));
  };
  fit();
  document.fonts?.ready.then(fit);
  let t = 0;
  const onResize = () => { clearTimeout(t); t = setTimeout(fit, 120); };
  window.addEventListener('resize', onResize);
  em.classList.add('is-drawn');

  return () => {
    window.removeEventListener('resize', onResize);
    svg.remove(); base.remove();
    em.classList.remove('is-drawn');
  };
}
