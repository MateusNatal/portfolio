/**
 * Inicialização do site (módulo ES). O i18n.js (script clássico) já carregou antes.
 * As classes js / js-motion / is-touch / intro-pending do <html> vêm do script inline do <head>.
 */
import { onReducedMotionChange, reducedMotion } from './lib/env.js';
import { shouldPlayIntro } from './lib/util.js';
import { initNav } from './nav.js';
import { initHero, bindHeroScroll } from './hero.js';
import { runIntro, introSeen, playEntrance } from './intro.js';

const root = document.documentElement;

// Se a preferência de movimento mudar com a página aberta, o estado do <html> acompanha.
onReducedMotionChange((reduced) => {
  root.classList.toggle('js-motion', !reduced);
});

initNav();

// ---------- hero: retícula + entrada ----------
const heroEl = document.getElementById('hero');
const canvas = heroEl?.querySelector('.hero-canvas');
const reduced = reducedMotion();
let field = null;
try {
  field = canvas ? initHero(canvas, { reduced }) : null;
} catch (err) {
  console.warn('[hero]', err);   // sem campo vivo, fica a retícula estática em CSS
}

// A cortina só roda se o <head> a deixou armada (primeira visita, sem movimento reduzido).
const seen = introSeen() || !root.classList.contains('intro-pending');
if (shouldPlayIntro({ seen, reducedMotion: reduced })) {
  runIntro({ onDone: () => playEntrance({ hero: heroEl, field, afterIntro: true }) });
} else {
  root.classList.remove('intro-pending');
  playEntrance({ hero: heroEl, field, reduced });
}
// Saída da hero no scroll: motor provisório; a Task 8 o desliga (unbindHeroScroll) e usa ScrollTrigger.
const unbindHeroScroll = bindHeroScroll(heroEl, field, { isReduced: reducedMotion });
