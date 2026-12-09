/**
 * Inicialização do site (módulo ES). O i18n.js (script clássico) já carregou antes.
 * As classes js / js-motion / is-touch / intro-pending do <html> vêm do script inline do <head>.
 * Fail-safe: app-ready é a primeira coisa marcada; sem ela em 3 s o <head> devolve a página ao modo sem JS.
 */
import { onReducedMotionChange, reducedMotion } from './lib/env.js';
import { shouldPlayIntro } from './lib/util.js';
import { initNav } from './nav.js';
import { initHero, bindHeroScroll } from './hero.js';
import { runIntro, introSeen, playEntrance } from './intro.js';

const root = document.documentElement;
root.classList.add('app-ready');

// Carregou depois do fail-safe: o JS funciona (volta .js), mas sem cortina nem estados de revelação.
const late = root.classList.contains('js-timeout');
if (late) root.classList.add('js');

/** Roda uma inicialização sem deixar que um erro nela bloqueie as outras. */
function safe(name, fn) {
  try { return fn(); } catch (err) { console.warn(`[${name}]`, err); return null; }
}

// Se a preferência de movimento mudar com a página aberta, o estado do <html> acompanha.
safe('motion', () => onReducedMotionChange((reduced) => {
  root.classList.toggle('js-motion', !reduced);
}));

safe('nav', () => initNav());

// ---------- hero: retícula + entrada ----------
const heroEl = document.getElementById('hero');
const canvas = heroEl?.querySelector('.hero-canvas');
const reduced = reducedMotion();
// sem campo vivo, fica a retícula estática em CSS
const field = safe('hero', () => (canvas ? initHero(canvas, { reduced }) : null));

// A cortina só roda se o <head> a deixou armada (primeira visita, sem movimento reduzido) e não houve fail-safe.
const enter = (afterIntro) => {
  safe('entrance', () => playEntrance({ hero: heroEl, field, afterIntro, reduced: reduced || late }));
  heroEl?.classList.add('is-in');   // mesmo se a coreografia falhar, o conteúdo aparece
};
const seen = late || safe('intro', introSeen) !== false || !root.classList.contains('intro-pending');
if (shouldPlayIntro({ seen, reducedMotion: reduced })) {
  const ran = safe('intro', () => { runIntro({ onDone: () => enter(true) }); return true; });
  if (!ran) { root.classList.remove('intro-pending', 'intro-run'); enter(false); }
} else {
  root.classList.remove('intro-pending');
  enter(false);
}
// Garantia final: o nome e o índice nunca ficam ocultos por falta de .is-in.
if (!heroEl?.classList.contains('is-in') && !root.classList.contains('intro-run')) heroEl?.classList.add('is-in');

// Saída da hero no scroll: motor provisório; a Task 8 o desliga (unbindHeroScroll) e usa ScrollTrigger.
const unbindHeroScroll = safe('hero-scroll', () => bindHeroScroll(heroEl, field, { isReduced: reducedMotion }));
