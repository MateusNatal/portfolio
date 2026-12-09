/**
 * Entrada (spec 6.1): contador "MN 000→100" com barra de 1 px (≤ 0,8 s), só na primeira visita
 * da sessão; e a coreografia da hero que vem depois (retícula nasce, nome sobe, índice desliza).
 * Sem GSAP: requestAnimationFrame, Web Animations e classes CSS (a Task 8 pode refazer o tempo).
 */
const KEY = 'mn-intro-seen';
const COUNT_MS = 700;
const FADE_MS = 600;
const SKIP_FADE_MS = 250;
const easeOut4 = (t) => 1 - Math.pow(1 - t, 4);

/** true se a entrada já rodou nesta sessão (ou se o sessionStorage não estiver disponível). */
export function introSeen() {
  try { return sessionStorage.getItem(KEY) === '1'; } catch { return true; }
}

/** Roda o contador e chama onDone quando a cortina começa a sair. Pula com clique, Esc, Enter ou espaço. */
export function runIntro({ onDone }) {
  const root = document.documentElement;
  const el = document.querySelector('.intro');
  try { sessionStorage.setItem(KEY, '1'); } catch { /* sem armazenamento: segue */ }
  root.classList.remove('intro-pending');
  if (!el) { onDone(); return; }

  root.classList.add('intro-run');
  const bar = el.querySelector('.intro-bar i');
  const pct = el.querySelector('.intro-pct');
  const t0 = performance.now();
  let raf = 0, done = false;

  const paint = (e) => {
    if (bar) bar.style.transform = `scaleX(${e})`;
    if (pct) pct.textContent = String(Math.round(e * 100)).padStart(3, '0');
  };
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / COUNT_MS);
    paint(easeOut4(p));
    if (p < 1) raf = requestAnimationFrame(tick);
    else finish(FADE_MS);
  };
  const onKey = (e) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      finish(SKIP_FADE_MS);
    }
  };
  const onPointer = () => finish(SKIP_FADE_MS);

  function finish(fadeMs) {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    paint(1);
    window.removeEventListener('keydown', onKey, true);
    el.removeEventListener('pointerdown', onPointer);
    el.classList.add('is-leaving');   // deixa de bloquear o ponteiro durante o fade
    const end = () => root.classList.remove('intro-run');
    if (typeof el.animate === 'function') {
      const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fadeMs, easing: 'ease', fill: 'forwards' });
      a.onfinish = () => { end(); a.cancel(); };
    } else end();
    onDone();
  }

  window.addEventListener('keydown', onKey, true);
  el.addEventListener('pointerdown', onPointer);
  raf = requestAnimationFrame(tick);
}

/**
 * Coreografia da hero. Com movimento reduzido: o campo aparece inteiro e parado, sem animação.
 * Senão: reveal do shader 0 → 1,5 em 1,8 s; o nome sobe linha a linha e o índice entra pela direita
 * (transições CSS disparadas por .is-in, com o atraso em --enter-delay).
 */
export function playEntrance({ hero, field, afterIntro = false, reduced = false }) {
  if (!hero) return;
  if (reduced) {
    field?.setReveal(1.5);
    hero.classList.add('is-in');
    return;
  }
  hero.style.setProperty('--enter-delay', afterIntro ? '.7s' : '.2s');
  // força o estado oculto a ser calculado antes de .is-in, para a transição rodar
  void hero.offsetWidth;
  hero.classList.add('is-in');
  if (!field) return;
  const t0 = performance.now(), DUR = 1800;
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / DUR);
    field.setReveal(easeOut4(p) * 1.5);
    if (p < 1) requestAnimationFrame(tick);
  };
  field.setReveal(0);
  requestAnimationFrame(tick);
}
