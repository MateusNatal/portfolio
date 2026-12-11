/**
 * Movimento no scroll (spec 7): Lenis + GSAP/ScrollTrigger, carregados como scripts clássicos `defer`.
 * Tudo vive num gsap.matchMedia(): com (prefers-reduced-motion: no-preference) há scrub, parallax e
 * revelações; com (reduce) só fades de 0,3 s. Nenhum pin: o scroll é sempre livre.
 *
 * Estados ocultos de revelação estão no CSS sob .js-motion (Review Focus 1) e o app.js só mantém
 * .js-motion quando window.gsap existe.
 */
import { finePointer, reducedMotion, onReducedMotionChange } from './lib/env.js';
import { featuredMotion } from './featured-motion.js';
import { heroScrollOut } from './hero.js';
import { createTextMotion } from './motion-text.js';

const root = document.documentElement;
let api = { gsap: null, ScrollTrigger: null, lenis: null };
let text = null;

/** true se os vendors (gsap + ScrollTrigger) carregaram. */
export function motionAvailable() {
  return !!(window.gsap && window.ScrollTrigger);
}

/**
 * Cria o Lenis (só com ponteiro fino e sem movimento reduzido), liga-o ao ScrollTrigger e ao
 * ticker do GSAP e registra os efeitos de scroll. `late`: o app carregou depois do fail-safe do
 * <head> — nada é escondido para depois revelar.
 */
export function initMotion({ late = false } = {}) {
  if (!motionAvailable()) return { lenis: null };
  const { gsap, ScrollTrigger, SplitText } = window;
  gsap.registerPlugin(ScrollTrigger);
  if (SplitText) gsap.registerPlugin(SplitText);
  // o resize é tratado aqui (debounce + espera das transições); celular ignora a barra de endereço
  ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load' });
  api = { gsap, ScrollTrigger, lenis: null };

  if (window.Lenis && finePointer() && !reducedMotion()) {
    const lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    // se o usuário pedir menos movimento com a página aberta, a roda volta a ser nativa
    onReducedMotionChange((reduced) => { lenis.options.smoothWheel = !reduced; });
    api.lenis = lenis;
  }

  const reveals = !late;
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', (ctx) => {
    const off = [];
    let alive = true;
    // sem SplitText (vendor ausente) os títulos não podem ficar no estado oculto de antes da divisão
    if (!SplitText) document.querySelectorAll('[data-split]').forEach((el) => el.classList.add('is-revealed'));
    whenFontsReady(() => alive && ctx.add(() => {
      if (SplitText) text = createTextMotion({ gsap, ScrollTrigger, SplitText, reveals });
      ScrollTrigger.refresh();
    }));
    if (reveals) off.push(revealBlocks(gsap, ScrollTrigger));
    halftones(gsap, reveals);
    off.push(featuredMotion(gsap, ScrollTrigger, reveals));
    parallax(gsap);
    timeline(gsap);
    off.push(marquee(gsap, ScrollTrigger));
    footerMark(gsap);
    return () => {
      alive = false;
      off.forEach((fn) => fn && fn());
      if (text) { text.destroy(); text = null; }
    };
  });
  mm.add('(prefers-reduced-motion: reduce)', () => {
    // só fades curtos; nada se move
    gsap.utils.toArray('[data-split], [data-reveal]:not([data-reveal="halftone"])').forEach((el) => {
      gsap.from(el, { opacity: 0, duration: 0.3, ease: 'none', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
  });

  // F: o i18n já trocou o HTML; refaz os splits com o texto novo
  if (window.I18N && typeof window.I18N.onChange === 'function') {
    window.I18N.onChange(() => {
      if (!text) return;
      text.onLang();
      ScrollTrigger.refresh();
    });
  }
  // abrir/fechar uma habilidade muda a altura da página
  document.addEventListener('toggle', (e) => { if (e.target instanceof HTMLDetailsElement) refreshMotion(); }, true);

  return { lenis: api.lenis };
}

/** Lenis ativo (ou null). */
export function getLenis() { return api.lenis; }

let refreshT = 0;
/** Recalcula as posições do ScrollTrigger (com debounce). Para quem muda a altura da página (filtros, etc.). */
export function refreshMotion(delay = 120) {
  if (!api.ScrollTrigger) return;
  clearTimeout(refreshT);
  refreshT = setTimeout(() => api.ScrollTrigger.refresh(), delay);
}

/**
 * B: redimensionamento suave. html.resize-ready liga as transições de layout do CSS só depois do
 * primeiro quadro (nada anima no carregamento). Ao terminar o resize: refresh com debounce de 200 ms
 * e um segundo depois que as transições (.5 s) assentam.
 */
export function initResize() {
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('resize-ready')));
  let w = window.innerWidth, h = window.innerHeight, t1 = 0, t2 = 0;
  window.addEventListener('resize', () => {
    const widthChanged = window.innerWidth !== w;
    if (!widthChanged && (root.classList.contains('is-touch') || window.innerHeight === h)) return;
    w = window.innerWidth; h = window.innerHeight;
    clearTimeout(t1); clearTimeout(t2);
    t1 = setTimeout(() => {
      if (widthChanged && text) text.onResize();
      api.ScrollTrigger?.refresh();
      t2 = setTimeout(() => api.ScrollTrigger?.refresh(), 450);
    }, 200);
  }, { passive: true });
}

/**
 * C: saída da hero pelo ScrollTrigger (scrub), de 0 a 1 enquanto a hero sai da tela.
 * Devolve uma função que desliga. Com movimento reduzido não há saída (hero estática).
 */
export function bindHeroOut(heroEl, field) {
  if (!api.gsap || !heroEl) return () => {};
  const { gsap, ScrollTrigger } = api;
  const set = (v) => { heroScrollOut(heroEl, v); field?.setScrollOut(v); };
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const st = ScrollTrigger.create({
      trigger: heroEl, start: 'top top', end: 'bottom top', scrub: true,
      onUpdate: (s) => set(s.progress),
      onRefresh: (s) => set(s.progress),
    });
    return () => { st.kill(); set(0); };
  });
  return () => mm.revert();
}

/* ---------- blocos ---------- */
// Cada bloco sobe 40 px e acende quando entra. Os que entram juntos (mesmo quadro/salto) escalonam .09 s.
function revealBlocks(gsap, ScrollTrigger) {
  const els = gsap.utils.toArray('[data-reveal]:not([data-reveal="halftone"])');
  if (!els.length) return () => {};
  gsap.set(els, { y: 40, opacity: 0 });
  let n = 0, at = 0;
  const show = (el) => {
    if (el.dataset.revealing) return;
    el.dataset.revealing = '1';
    const now = performance.now();
    n = now - at < 120 ? Math.min(n + 1, 6) : 0;
    at = now;
    // force3D: false — sem camada 3D durante a subida, o texto não é redesenhado (nem "pula") no fim
    gsap.to(el, {
      y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', delay: n * 0.09, force3D: false,
      onComplete() { el.classList.add('is-revealed'); gsap.set(el, { clearProps: 'transform,opacity' }); },
    });
  };
  const triggers = els.map((el) => ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => show(el) }));
  // rede de segurança: depois de cada parada do scroll, nada que já passou da linha fica escondido
  const sweep = () => {
    const line = window.innerHeight * 0.88;
    els.forEach((el) => { if (!el.dataset.revealing && el.getBoundingClientRect().top < line) show(el); });
  };
  ScrollTrigger.addEventListener('scrollEnd', sweep);
  return () => {
    ScrollTrigger.removeEventListener('scrollEnd', sweep);
    triggers.forEach((t) => t.kill());
    els.forEach((el) => delete el.dataset.revealing);
  };
}

// retícula → foto: a máscara de pontos (--dot) cresce com o scroll
function halftones(gsap, reveals) {
  gsap.utils.toArray('[data-reveal="halftone"]').forEach((el) => {
    if (!reveals) { el.classList.add('ht-done'); return; }
    gsap.fromTo(el, { '--dot': 0 }, {
      '--dot': 1, ease: 'none',
      scrollTrigger: {
        trigger: el, start: 'top 95%', end: 'top 35%', scrub: 0.6,
        onLeave: () => el.classList.add('ht-done'),
        onEnterBack: () => el.classList.remove('ht-done'),
      },
    });
  });
}

function parallax(gsap) {
  // [data-speed]: < 1 anda mais devagar que a página (sobe menos), com uma rotação leve
  gsap.utils.toArray('[data-speed]').forEach((el) => {
    const k = (1 - (parseFloat(el.dataset.speed) || 1)) * 100;
    gsap.fromTo(el, { yPercent: -k, rotation: -1.2 }, {
      yPercent: k, rotation: 1.2, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
  // a imagem de cada destaque corre dentro da moldura (ela sobra 6% acima e abaixo)
  gsap.utils.toArray('.feature__img').forEach((el) => {
    gsap.fromTo(el, { yPercent: -5 }, {
      yPercent: 5, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

function timeline(gsap) {
  gsap.utils.toArray('.timeline-line path').forEach((path) => {
    const rail = path.closest('.track__rail') || path;
    gsap.fromTo(path, { strokeDashoffset: 1 }, {
      strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: rail, start: 'top 72%', end: 'bottom 60%', scrub: 0.5 },
    });
  });
}

// faixa do rodapé: laço contínuo cuja velocidade é multiplicada pela do scroll (até 3×)
function marquee(gsap, ScrollTrigger) {
  const box = document.querySelector('.marquee');
  const track = box?.querySelector('.marquee__track');
  if (!track) return null;
  box.classList.add('is-driven');
  const loop = gsap.to(track, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
  const skew = gsap.quickSetter(track, 'skewX', 'deg');
  let boost = 1, lean = 0;
  const st = ScrollTrigger.create({
    trigger: box, start: 'top bottom', end: 'bottom top',
    onToggle: (s) => (s.isActive ? loop.play() : loop.pause()),
    onUpdate: (s) => {
      const v = s.getVelocity();
      boost = Math.max(boost, Math.min(3, 1 + Math.abs(v) / 700));
      lean = gsap.utils.clamp(-7, 7, v / 300);
    },
  });
  // volta ao normal com a mesma rapidez a qualquer taxa de quadros
  const tick = (time, dt) => {
    if (!st.isActive && Math.abs(boost - 1) < 0.001 && Math.abs(lean) < 0.01) return;   // fora da tela e parado
    const f = Math.min(4, (dt || 16.667) / 16.667);
    boost += (1 - boost) * (1 - Math.pow(0.95, f));
    lean += (0 - lean) * (1 - Math.pow(0.9, f));
    loop.timeScale(boost);
    skew(lean);
  };
  gsap.ticker.add(tick);
  if (!st.isActive) loop.pause();
  return () => {
    gsap.ticker.remove(tick);
    st.kill(); loop.kill();
    gsap.set(track, { clearProps: 'transform' });
    box.classList.remove('is-driven');
  };
}

// "mn." monumental sobe devagar enquanto o rodapé entra
function footerMark(gsap) {
  const el = document.querySelector('.footer-mark');
  if (!el) return;
  gsap.fromTo(el, { yPercent: 28 }, {
    yPercent: 0, ease: 'none',
    scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom bottom', scrub: true },
  });
}

function whenFontsReady(fn) {
  let done = false;
  const run = () => { if (!done) { done = true; fn(); } };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run, run);
  setTimeout(run, 1500);
}
