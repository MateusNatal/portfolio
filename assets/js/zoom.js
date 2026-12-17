/**
 * Visualizador ampliado das imagens do estudo de caso: abre num <dialog> próprio (por cima do
 * estudo de caso, na camada superior), mostra a imagem na maior resolução disponível e permite
 * zoom (roda do mouse, pinça, duplo toque, clique, botões e teclas + − 0) e arraste.
 *
 * openZoom(items, index, { onIndex, trigger }): items = [{ src, alt }].
 */
import { fitScale, maxScale, clampPan, zoomAt } from './lib/zoom-math.js';
import { reducedMotion } from './lib/env.js';
import { escapeHtml } from './case-study.js';

const i18n = () => window.I18N || { lang: 'pt', t: (s) => s };
const t = (s) => (typeof i18n().t === 'function' ? i18n().t(s) : s);
const pad2 = (n) => String(n).padStart(2, '0');

const svg = (d) => '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="' + d + '"/></svg>';
const I_X = svg('M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z');
const I_PLUS = svg('M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2Z');
const I_MINUS = svg('M2 8a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11A.5.5 0 0 1 2 8Z');
const I_FIT = svg('M1.5 1a.5.5 0 0 0-.5.5v4a.5.5 0 0 0 1 0V2h3.5a.5.5 0 0 0 0-1h-4zM10.5 1a.5.5 0 0 0 0 1H14v3.5a.5.5 0 0 0 1 0v-4a.5.5 0 0 0-.5-.5h-4zM2 10.5a.5.5 0 0 0-1 0v4a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 0-1H2v-3.5zm13 0a.5.5 0 0 0-1 0V14h-3.5a.5.5 0 0 0 0 1h4a.5.5 0 0 0 .5-.5v-4z');
const I_L = svg('M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8z');
const I_R = svg('M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z');

let active = null;   // um visualizador por vez

export function openZoom(items, index = 0, { onIndex = null, trigger = null } = {}) {
  if (!items?.length) return null;
  active?.close();
  const dlg = document.createElement('dialog');
  if (typeof dlg.showModal !== 'function') return null;
  const many = items.length > 1;
  dlg.className = 'zoom';
  dlg.setAttribute('aria-label', t('Imagem ampliada'));
  dlg.setAttribute('data-lenis-prevent', '');
  dlg.innerHTML =
    '<div class="zoom__stage" data-zoom-stage><img class="zoom__img" alt="" draggable="false"><span class="zoom__loading" aria-hidden="true"></span></div>' +
    '<div class="zoom__bar zoom__bar--top">' +
      '<span class="zoom__count" aria-live="polite"></span>' +
      '<span class="zoom__hint">' + escapeHtml(t('Role ou use + e − para dar zoom · arraste para mover')) + '</span>' +
      '<button type="button" class="zoom__btn zoom__close" data-zoom-close aria-label="' + escapeHtml(t('Fechar imagem ampliada')) + '">' + I_X + '</button>' +
    '</div>' +
    '<div class="zoom__bar zoom__bar--bottom">' +
      '<button type="button" class="zoom__btn" data-zoom-out aria-label="' + escapeHtml(t('Diminuir zoom')) + '">' + I_MINUS + '</button>' +
      '<span class="zoom__pct" aria-hidden="true">100%</span>' +
      '<button type="button" class="zoom__btn" data-zoom-in aria-label="' + escapeHtml(t('Aumentar zoom')) + '">' + I_PLUS + '</button>' +
      '<button type="button" class="zoom__btn" data-zoom-fit aria-label="' + escapeHtml(t('Ajustar à tela')) + '">' + I_FIT + '</button>' +
    '</div>' +
    (many
      ? '<button type="button" class="zoom__btn zoom__nav zoom__nav--prev" data-zoom-prev aria-label="' + escapeHtml(t('Imagem anterior')) + '">' + I_L + '</button>' +
        '<button type="button" class="zoom__btn zoom__nav zoom__nav--next" data-zoom-next aria-label="' + escapeHtml(t('Próxima imagem')) + '">' + I_R + '</button>'
      : '');
  document.body.appendChild(dlg);

  const stage = dlg.querySelector('[data-zoom-stage]');
  const img = dlg.querySelector('.zoom__img');
  const count = dlg.querySelector('.zoom__count');
  const pct = dlg.querySelector('.zoom__pct');
  let i = index;
  let nw = 0, nh = 0, fit = 1;
  let v = { k: 1, x: 0, y: 0 };
  let token = 0;

  const size = () => ({ sw: stage.clientWidth, sh: stage.clientHeight });
  function paint(animate = false) {
    img.style.transition = animate && !reducedMotion() ? 'transform .28s cubic-bezier(.16,1,.3,1)' : 'none';
    img.style.transform = 'translate(' + v.x + 'px,' + v.y + 'px) scale(' + v.k + ')';
    pct.textContent = Math.round(v.k * 100) + '%';
    dlg.classList.toggle('is-zoomed', v.k > fit * 1.01);
  }
  function set(next, animate) {
    const { sw, sh } = size();
    v = clampPan(next, next.k, nw, nh, sw, sh);
    paint(animate);
  }
  function reset(animate) {
    const { sw, sh } = size();
    fit = fitScale(nw, nh, sw, sh);
    set({ k: fit, x: 0, y: 0 }, animate);
  }
  function zoomBy(factor, cx, cy, animate) {
    if (!nw) return;
    const { sw, sh } = size();
    set(zoomAt(v, v.k * factor, cx ?? sw / 2, cy ?? sh / 2, fit, maxScale(fit)), animate);
  }
  /** Clique / duplo toque: encaixe ↔ tamanho real (ou 2,5x o encaixe, se o real for pequeno). */
  function toggleAt(cx, cy) {
    if (v.k > fit * 1.01) { reset(true); return; }
    set(zoomAt(v, Math.max(1, fit * 2.5), cx, cy, fit, maxScale(fit)), true);
  }

  function load(k) {
    i = (k + items.length) % items.length;
    const it = items[i];
    const mine = ++token;
    dlg.classList.add('is-loading');
    count.textContent = pad2(i + 1) + ' / ' + pad2(items.length);
    img.alt = it.alt || '';
    const next = new Image();
    next.decoding = 'async';
    next.src = it.src;
    const show = () => {
      if (mine !== token) return;
      img.src = it.src;
      nw = next.naturalWidth; nh = next.naturalHeight;
      img.style.width = nw + 'px';
      img.style.height = nh + 'px';
      dlg.classList.remove('is-loading');
      reset(false);
    };
    (next.decode ? next.decode() : Promise.reject()).then(show, () => { if (next.complete && next.naturalWidth) show(); else next.onload = show; });
    onIndex?.(i);
  }

  // roda do mouse (e pinça do trackpad, que chega como wheel com ctrl)
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = stage.getBoundingClientRect();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? r.height : 1;
    zoomBy(Math.exp(-e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.0018)), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  // arraste com um ponteiro, pinça com dois
  const pts = new Map();
  let drag = null, pinch = null, moved = 0, lastTap = 0;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    stage.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = pts.size > 1 ? 99 : 0;
    if (pts.size === 1) drag = { x: e.clientX, y: e.clientY, vx: v.x, vy: v.y };
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, k: v.k };
      drag = null;
    }
    dlg.classList.add('is-grabbing');
  });
  stage.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const r = stage.getBoundingClientRect();
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      set(zoomAt(v, pinch.k * d / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, fit, maxScale(fit)));
    } else if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      moved = Math.max(moved, Math.hypot(dx, dy));
      set({ k: v.k, x: drag.vx + dx, y: drag.vy + dy });
    }
  });
  const up = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 1) { const [p] = [...pts.values()]; drag = { x: p.x, y: p.y, vx: v.x, vy: v.y }; }
    if (pts.size) return;
    drag = null;
    dlg.classList.remove('is-grabbing');
    if (e.type !== 'pointerup' || moved > 6) return;
    const r = stage.getBoundingClientRect();
    const cx = e.clientX - r.left, cy = e.clientY - r.top;
    if (e.pointerType === 'mouse') { toggleAt(cx, cy); return; }
    const now = performance.now();   // no toque, duplo toque
    if (now - lastTap < 320) { toggleAt(cx, cy); lastTap = 0; } else lastTap = now;
  };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);

  dlg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-zoom-close')) close();
    else if (b.hasAttribute('data-zoom-in')) zoomBy(1.5, null, null, true);
    else if (b.hasAttribute('data-zoom-out')) zoomBy(1 / 1.5, null, null, true);
    else if (b.hasAttribute('data-zoom-fit')) reset(true);
    else if (b.hasAttribute('data-zoom-prev')) load(i - 1);
    else if (b.hasAttribute('data-zoom-next')) load(i + 1);
  });
  dlg.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (k === '+' || k === '=') zoomBy(1.5, null, null, true);
    else if (k === '-' || k === '_') zoomBy(1 / 1.5, null, null, true);
    else if (k === '0') reset(true);
    else if (many && k === 'ArrowLeft') load(i - 1);
    else if (many && k === 'ArrowRight') load(i + 1);
    else return;
    e.preventDefault();
    e.stopPropagation();
  });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });

  const onResize = () => { if (nw) reset(false); };
  window.addEventListener('resize', onResize);

  function close() {
    if (!dlg.isConnected) return;
    window.removeEventListener('resize', onResize);
    token++;
    if (dlg.open) dlg.close();
    dlg.remove();
    if (active === api) active = null;
    if (trigger && trigger.isConnected) trigger.focus({ preventScroll: true });
  }

  const api = { close, get index() { return i; } };
  active = api;
  dlg.showModal();
  dlg.querySelector('[data-zoom-close]').focus({ preventScroll: true });
  load(i);
  return api;
}
