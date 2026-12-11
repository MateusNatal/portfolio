/**
 * Habilidades (<details class="skill">): abrir e fechar com a altura animada, em vez do salto nativo.
 * Sem JS (ou com movimento reduzido) o <details> continua funcionando do jeito nativo.
 */
import { reducedMotion } from './lib/env.js';

const EASE = 'cubic-bezier(.22, 1, .36, 1)';

export function initAccordion(root = document) {
  root.querySelectorAll('details.skill').forEach((d) => {
    const summary = d.querySelector('summary');
    const body = d.querySelector('.skill__body');
    if (!summary || !body || d.dataset.acc) return;
    d.dataset.acc = '1';
    let anim = null;

    const run = (from, to, done) => {
      if (anim) anim.cancel();
      body.style.overflow = 'hidden';
      anim = body.animate(
        [{ height: from + 'px', opacity: from ? 1 : 0 }, { height: to + 'px', opacity: to ? 1 : 0 }],
        { duration: Math.min(700, 320 + Math.abs(to - from) * 0.6), easing: EASE },
      );
      anim.onfinish = () => { anim = null; body.style.overflow = ''; done && done(); };
      anim.oncancel = () => { body.style.overflow = ''; };
    };

    summary.addEventListener('click', (e) => {
      if (reducedMotion() || typeof body.animate !== 'function') return;   // comportamento nativo
      e.preventDefault();
      const current = body.getBoundingClientRect().height;
      if (!d.open || d.dataset.closing) {
        delete d.dataset.closing;
        d.open = true;
        run(anim ? current : 0, body.scrollHeight);
      } else {
        d.dataset.closing = '1';
        run(current, 0, () => { delete d.dataset.closing; d.open = false; });
      }
    });
  });
}
