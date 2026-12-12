/**
 * Habilidades (<details class="skill">): abrir e fechar com a altura animada, em vez do salto nativo.
 * Sem JS (ou com movimento reduzido) o <details> continua funcionando do jeito nativo.
 */
import { reducedMotion } from './lib/env.js';

const EASE_OPEN = 'cubic-bezier(.22, 1, .36, 1)';   // abre rápido e assenta
const EASE_CLOSE = 'cubic-bezier(.65, 0, .35, 1)';  // fecha sem a cauda lenta (parecia travar no fim)

export function initAccordion(root = document) {
  root.querySelectorAll('details.skill').forEach((d) => {
    const summary = d.querySelector('summary');
    const body = d.querySelector('.skill__body');
    if (!summary || !body || d.dataset.acc) return;
    d.dataset.acc = '1';
    let anim = null;

    // espaçamento interno do corpo aberto (lido uma vez, sem animação em curso)
    const pad = { t: getComputedStyle(body).paddingTop, b: getComputedStyle(body).paddingBottom };

    const run = (from, to, done) => {
      // ponto de partida real (no meio de outra animação, o espaçamento também está no meio)
      const cs = getComputedStyle(body);
      const fromPad = from ? { t: cs.paddingTop, b: cs.paddingBottom } : { t: '0px', b: '0px' };
      if (anim) { const old = anim; anim = null; old.cancel(); }
      body.style.overflow = 'hidden';
      body.style.boxSizing = 'border-box';
      // O espaçamento interno anima junto: só com a altura, ela parava no mínimo (= o padding) bem antes
      // do fim e o card ficava parado ~1/3 do tempo antes de fechar (a "engasgada").
      // fill: 'forwards' segura o último quadro até o callback, sem um quadro de volta à altura cheia.
      const a = body.animate(
        [{ height: from + 'px', opacity: from ? 1 : 0, paddingTop: fromPad.t, paddingBottom: fromPad.b },
         { height: to + 'px', opacity: to ? 1 : 0, paddingTop: to ? pad.t : '0px', paddingBottom: to ? pad.b : '0px' }],
        { duration: to ? Math.min(700, 320 + Math.abs(to - from) * 0.6) : Math.min(480, 260 + from * 0.4), easing: to ? EASE_OPEN : EASE_CLOSE, fill: 'forwards' },
      );
      anim = a;
      a.onfinish = () => {
        if (anim !== a) return;
        anim = null;
        done && done();          // fecha o <details> ainda com o quadro final aplicado
        a.cancel();              // e só então solta a altura
        body.style.overflow = '';
        body.style.boxSizing = '';
      };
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
