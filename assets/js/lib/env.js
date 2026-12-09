/**
 * Ambiente do usuário: movimento reduzido e tipo de ponteiro.
 * As mesmas consultas são feitas pelo script inline do <head> (classes js / js-motion / is-touch).
 */
const REDUCED = '(prefers-reduced-motion: reduce)';
const FINE = '(hover: hover) and (pointer: fine)';

function query(q) {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(q) : null;
}

/** true quando o usuário pediu menos movimento. */
export function reducedMotion() {
  const mq = query(REDUCED);
  return mq ? mq.matches : false;
}

/** true em desktop com mouse/trackpad (hover real e ponteiro fino). */
export function finePointer() {
  const mq = query(FINE);
  return mq ? mq.matches : false;
}

/** Chama fn(reduzido: boolean) quando a preferência muda. Devolve a função que cancela. */
export function onReducedMotionChange(fn) {
  const mq = query(REDUCED);
  if (!mq) return () => {};
  const handler = (e) => fn(e.matches);
  mq.addEventListener('change', handler);
  return () => mq.removeEventListener('change', handler);
}
