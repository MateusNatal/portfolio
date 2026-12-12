/**
 * Inicialização do site (módulo ES). Antes dele já rodaram o i18n.js (clássico) e os vendors
 * GSAP/ScrollTrigger/SplitText/Lenis (clássicos com defer, na ordem do documento).
 * As classes js / js-motion / is-touch / intro-pending do <html> vêm do script inline do <head>.
 * Fail-safe: app-ready é a primeira coisa marcada; sem ela em 3 s o <head> devolve a página ao modo sem JS.
 */
import { onReducedMotionChange, reducedMotion } from './lib/env.js';
import { shouldPlayIntro } from './lib/util.js';
import { initNav } from './nav.js';
import { initHero, bindHeroScroll } from './hero.js';
import { initHeroOutline } from './hero-outline.js';
import { runIntro, introSeen, playEntrance } from './intro.js';
import { initMotion, initResize, motionAvailable, bindHeroOut } from './motion.js';
import { initCursor } from './cursor.js';
import { initTypeSwap } from './type-swap.js';
import { initClock } from './clock.js';
import { initAccordion } from './accordion.js';
import { initCaseDialog } from './case-study.js';
import { initProjects } from './projects.js';

const root = document.documentElement;
root.classList.add('app-ready');

// Carregou depois do fail-safe: o JS funciona (volta .js), mas sem cortina nem estados de revelação.
const late = root.classList.contains('js-timeout');
if (late) root.classList.add('js');

/** Roda uma inicialização sem deixar que um erro nela bloqueie as outras. */
function safe(name, fn) {
  try { return fn(); } catch (err) { console.warn(`[${name}]`, err); return null; }
}

// E: os estados ocultos de revelação (.js-motion) só valem se o GSAP carregou de fato.
const gsapOk = motionAvailable();
if (!gsapOk) root.classList.remove('js-motion');

// Se a preferência de movimento mudar com a página aberta, o estado do <html> acompanha.
safe('motion-pref', () => onReducedMotionChange((reduced) => {
  root.classList.toggle('js-motion', !reduced && gsapOk && !late);
}));

// ---------- movimento no scroll (primeiro: o Lenis vai para a navegação) ----------
const motion = gsapOk ? safe('motion', () => initMotion({ late })) : null;
if (gsapOk && !motion) root.classList.remove('js-motion');   // falhou no meio: nada fica escondido
const lenis = motion?.lenis || null;
safe('resize', initResize);

safe('nav', () => initNav({ lenis }));

// ---------- projetos: estudo de caso (dialog) + destaques/índice/filtros ----------
const caseDialog = safe('case', () => initCaseDialog({ lenis }));
safe('projects', () => initProjects({ openCase: (slug, trigger) => (caseDialog ? caseDialog.open(slug, trigger) : false) }));

// ---------- hero: retícula + entrada ----------
const heroEl = document.getElementById('hero');
const canvas = heroEl?.querySelector('.hero-canvas');
const reduced = reducedMotion();
// sem campo vivo, fica a retícula estática em CSS
const field = safe('hero', () => (canvas ? initHero(canvas, { reduced }) : null));

// A cortina só roda se o <head> a deixou armada (primeira visita, sem movimento reduzido) e não houve fail-safe.
let entered = false;
const enter = (afterIntro) => {
  if (entered) return;
  entered = true;
  lenis?.start();
  safe('entrance', () => playEntrance({ hero: heroEl, field, afterIntro, reduced: reduced || late }));
  heroEl?.classList.add('is-in');   // mesmo se a coreografia falhar, o conteúdo aparece
};
const seen = late || safe('intro', introSeen) !== false || !root.classList.contains('intro-pending');
if (shouldPlayIntro({ seen, reducedMotion: reduced })) {
  lenis?.stop();   // a cortina trava a página: a roda não pode rolar por trás dela
  const ran = safe('intro', () => { runIntro({ onDone: () => enter(true) }); return true; });
  if (!ran) { root.classList.remove('intro-pending', 'intro-run'); enter(false); }
  // D: vigia da entrada — se o onDone não vier em 2,5 s (ou o fade travar), tira a cortina e segue.
  // A entrada normal termina em ~1,3 s (contador .7 s + fade .6 s), então nada legítimo é cortado.
  else setTimeout(() => {
    root.classList.remove('intro-pending', 'intro-run');
    enter(false);
  }, 2500);
} else {
  root.classList.remove('intro-pending');
  enter(false);
}
// Garantia final: o nome e o índice nunca ficam ocultos por falta de .is-in.
if (!heroEl?.classList.contains('is-in') && !root.classList.contains('intro-run')) heroEl?.classList.add('is-in');

// C: saída da hero. O motor provisório (scroll passivo) só fica se o ScrollTrigger não estiver disponível.
const unbindHeroScroll = safe('hero-scroll', () => bindHeroScroll(heroEl, field, { isReduced: reducedMotion }));
if (motion) {
  unbindHeroScroll?.();
  safe('hero-out', () => bindHeroOut(heroEl, field));
}

safe('hero-outline', () => initHeroOutline(heroEl?.querySelector('.hero-name em')));
safe('cursor', initCursor);
safe('type-swap', () => initTypeSwap(document));
safe('clock', () => initClock(document));
safe('accordion', () => initAccordion(document));
