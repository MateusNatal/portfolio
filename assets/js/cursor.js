/**
 * Cursor de registro (spec 5.4, protótipo hero-reticula): marca ⊕ em mix-blend-mode: difference,
 * um anel que segue com atraso (lerp .18), o estado .big sobre o que é clicável (com rótulo de
 * data-cursor traduzido por I18N.t), o estado .down ao clicar e some ao sair da janela.
 * Só existe com ponteiro fino; no touch nada é criado e o cursor nativo continua.
 */
import { finePointer, reducedMotion } from './lib/env.js';

const LERP = 0.18;
const HOT = 'a, button, summary, [data-cursor]';
const MAGNETIC = '.magnetic, .btn, .social';

export function initCursor() {
  if (!finePointer() || document.querySelector('.cur-dot')) return;
  const root = document.documentElement;
  const ring = document.createElement('div');
  ring.className = 'cur-ring';
  ring.setAttribute('aria-hidden', 'true');
  const dot = document.createElement('div');
  dot.className = 'cur-dot';
  dot.setAttribute('aria-hidden', 'true');
  dot.appendChild(document.createElement('i'));
  document.body.append(ring, dot);   // anel antes do ponto: o CSS usa .cur-ring.big + .cur-dot
  root.classList.add('has-cursor');
  // <dialog> aberto (camada superior, por cima do nosso cursor): marca o <html> para o nativo voltar
  const syncDialog = () => root.classList.toggle('dialog-open', !!document.querySelector('dialog[open]'));
  new MutationObserver(syncDialog).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  syncDialog();

  let x = -100, y = -100, rx = x, ry = y, raf = 0, last = 0, seen = false, hot = null;
  const place = (el, px, py) => { el.style.transform = `translate3d(${px}px, ${py}px, 0)`; };

  // o anel alcança o ponto com lerp .18 por quadro de 60 fps (independente da taxa de quadros)
  const tick = (now) => {
    const dt = Math.min(64, now - (last || now)) / 16.667;
    last = now;
    const k = 1 - Math.pow(1 - LERP, dt || 1);
    rx += (x - rx) * k; ry += (y - ry) * k;
    place(ring, rx, ry);
    if (Math.abs(x - rx) < 0.1 && Math.abs(y - ry) < 0.1) { rx = x; ry = y; place(ring, rx, ry); raf = 0; last = 0; return; }
    raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const show = (on) => { ring.classList.toggle('is-hidden', !on); dot.classList.toggle('is-hidden', !on); };

  const label = (el) => {
    const key = el.closest('[data-cursor]')?.getAttribute('data-cursor') || '';
    return key && window.I18N && typeof window.I18N.t === 'function' ? window.I18N.t(key) : key;
  };
  const setHot = (el) => {
    if (el === hot) return;
    hot = el;
    ring.classList.toggle('big', !!el);
    ring.textContent = el ? label(el) : '';
  };

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    x = e.clientX; y = e.clientY;
    if (!seen) { seen = true; rx = x; ry = y; place(ring, rx, ry); }
    place(dot, x, y);
    if (reducedMotion()) { rx = x; ry = y; place(ring, rx, ry); }   // sem atraso com movimento reduzido
    show(!root.classList.contains('dialog-open'));   // o <dialog> fica na camada superior, por cima do cursor
    if (!reducedMotion()) wake();
  }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const el = e.target instanceof Element ? e.target.closest(HOT) : null;
    setHot(el && !el.matches('[disabled], [aria-disabled="true"]') ? el : null);
  });
  // saiu da janela (relatedTarget nulo) ou para um iframe
  document.addEventListener('pointerout', (e) => { if (!e.relatedTarget) { show(false); setHot(null); } });
  window.addEventListener('blur', () => show(false));
  window.addEventListener('pointerdown', (e) => { if (e.button === 0) dot.classList.add('down'); });
  window.addEventListener('pointerup', () => dot.classList.remove('down'));
  window.addEventListener('pointercancel', () => dot.classList.remove('down'));
  // troca de idioma com o cursor parado sobre um rótulo
  if (window.I18N && typeof window.I18N.onChange === 'function') {
    window.I18N.onChange(() => { if (hot) ring.textContent = label(hot); });
  }
  show(false);

  document.querySelectorAll(MAGNETIC).forEach((el) => magnetic(el, el.classList.contains('social') ? 0.25 : 0.35));
}

/**
 * Efeito magnético discreto: o elemento se inclina na direção do ponteiro e volta com mola.
 * O deslocamento é limitado a 14 px, para botões grandes não "fugirem". Sem efeito com
 * movimento reduzido ou ponteiro grosso.
 */
export function magnetic(el, strength = 0.35) {
  if (!el || el.dataset.magnetic === 'on' || !finePointer()) return;
  el.dataset.magnetic = 'on';
  const gsap = window.gsap;
  const MAX = 14;
  const to = gsap
    ? { x: gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' }), y: gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' }) }
    : null;
  const move = (dx, dy) => {
    if (to) { to.x(dx); to.y(dy); } else el.style.translate = dx || dy ? `${dx}px ${dy}px` : '';
  };
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || reducedMotion()) return;
    const r = el.getBoundingClientRect();
    const clamp = (v) => Math.max(-MAX, Math.min(MAX, v));
    move(clamp((e.clientX - (r.left + r.width / 2)) * strength), clamp((e.clientY - (r.top + r.height / 2)) * strength));
  });
  el.addEventListener('pointerleave', () => move(0, 0));
}
