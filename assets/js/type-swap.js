/**
 * Digitação no hover (spec 14.4): onde o texto troca de estilo no hover ou no foco, as letras somem
 * uma a uma (backspace) e o texto volta "digitado" em Instrument Serif itálico; ao sair, o inverso.
 *
 * Estrutura montada em cada [data-type-swap] (o nó de texto original é MOVIDO, não recriado,
 * para o i18n continuar reconhecendo-o):
 *   <el class="ts"> <span class="sr-only ts-src">texto real</span> <span class="ts-vis" aria-hidden="true">quadro</span> </el>
 * O texto acessível nunca muda; só a camada visual (.ts-vis, fora do i18n) anima.
 * Sem JS, as regras :hover/:focus-visible do CSS continuam fazendo a troca instantânea.
 */
import { reducedMotion } from './lib/env.js';

const SEL = '[data-type-swap]';
const MS_PER_CHAR = 24;   // dentro de 18–28 ms
const MAX_MS = 450;       // teto total da troca
const EMPTY = '​';   // quadro vazio sem perder a altura da linha

const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
/** Divide em grafemas (acentos compostos e emojis contam como um caractere). */
function graphemes(s) {
  return seg ? Array.from(seg.segment(s), (x) => x.segment) : Array.from(s);
}

/**
 * Quadros da troca: apaga `from` um caractere por vez até vazio e escreve `to`.
 * typeFrames("ab","ab") → ["ab","a","","a","ab"]. O primeiro é sempre `from`; o último, `to`.
 */
export function typeFrames(from, to) {
  const a = graphemes(from), b = graphemes(to), out = [];
  for (let i = a.length; i >= 0; i--) out.push(a.slice(0, i).join(''));
  for (let i = 1; i <= b.length; i++) out.push(b.slice(0, i).join(''));
  return out;
}

/** Tempo da troca para um texto de n caracteres (apaga n + escreve n). */
export function swapTiming(n) {
  const steps = 2 * Math.max(0, n);
  const total = Math.min(MAX_MS, steps * MS_PER_CHAR);
  return { steps, total, perStep: steps ? total / steps : 0 };
}

const instances = new Set();
let i18nHooked = false;

/** Liga a digitação em todo [data-type-swap] dentro de root (idempotente: pode ser chamado de novo para nós novos). */
export function initTypeSwap(root = document) {
  if (typeof document === 'undefined' || !root) return;
  const els = Array.from(root.querySelectorAll ? root.querySelectorAll(SEL) : []);
  if (root.matches && root.matches(SEL)) els.unshift(root);
  for (const el of els) if (!el.classList.contains('ts')) instances.add(setup(el));
  if (!i18nHooked && window.I18N && typeof window.I18N.onChange === 'function') {
    i18nHooked = true;
    window.I18N.onChange(() => {
      for (const inst of instances) {
        if (inst.el.isConnected) inst.refresh();
        else { inst.destroy(); instances.delete(inst); }
      }
    });
  }
}

function setup(el) {
  const src = document.createElement('span');
  src.className = 'sr-only ts-src';
  while (el.firstChild) src.appendChild(el.firstChild);   // mantém os mesmos nós de texto
  const vis = document.createElement('span');
  vis.className = 'ts-vis';
  vis.setAttribute('aria-hidden', 'true');
  el.append(src, vis);
  el.classList.add('ts');

  const host = el.closest('a, button, summary, label') || el.closest('li') || el.parentElement || el;
  const details = el.closest('details');
  let frames = [], n = 0, p = 0, raf = 0, last = 0, hover = false, focus = false;

  const readText = () => {
    const text = src.textContent.replace(/\s+/g, ' ').trim();
    frames = typeFrames(text, text);
    n = graphemes(text).length;
  };
  const wantAlt = () => hover || focus || !!(details && details.open);
  const render = () => {
    const k = Math.round(p);
    vis.textContent = frames[k] || EMPTY;
    vis.classList.toggle('is-empty', !frames[k]);
    vis.classList.toggle('is-alt', k > n || (n === 0 && p > 0));
  };
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    el.classList.remove('is-typing');
  };
  // A altura fica reservada para o maior dos dois estilos (texto quebrado em duas linhas pode virar uma):
  // assim nada abaixo se move no hover. Medida ao montar e de novo quando a largura muda.
  const lockHeight = () => {
    el.style.minHeight = '';
    const k = p;
    p = 0; render();
    const hBase = el.getBoundingClientRect().height;
    p = 2 * n; render();
    const hAlt = el.getBoundingClientRect().height;
    p = k; render();
    el.style.minHeight = `${Math.max(hBase, hAlt)}px`;
  };
  const tick = (now) => {
    const { total } = swapTiming(n);
    const end = wantAlt() ? 2 * n : 0;
    const step = total ? ((now - last) * 2 * n) / total : 2 * n;
    last = now;
    p = end > p ? Math.min(end, p + step) : Math.max(end, p - step);
    render();
    if (p === end) stop();
    else raf = requestAnimationFrame(tick);
  };
  const go = () => {
    const end = wantAlt() ? 2 * n : 0;
    if (p === end && !raf) { render(); return; }
    if (reducedMotion() || n === 0) { stop(); p = end; render(); return; }
    if (!raf) {
      el.classList.add('is-typing');
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
    // se já está animando, o próximo quadro segue para o novo destino a partir do ponto atual
  };

  const onEnter = (e) => { if (e.pointerType !== 'touch') { hover = true; go(); } };
  const onLeave = (e) => { if (e.pointerType !== 'touch') { hover = false; go(); } };
  const onFocusIn = () => {
    let fv = false;
    try { fv = host.matches(':focus-visible') || !!host.querySelector(':focus-visible'); } catch { fv = true; }
    focus = fv; go();
  };
  const onFocusOut = () => { focus = false; go(); };
  host.addEventListener('pointerenter', onEnter);
  host.addEventListener('pointerleave', onLeave);
  host.addEventListener('focusin', onFocusIn);
  host.addEventListener('focusout', onFocusOut);
  if (details) details.addEventListener('toggle', go);

  readText();
  p = wantAlt() ? 2 * n : 0;
  render();
  lockHeight();
  let lastW = el.getBoundingClientRect().width;
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
    const w = el.getBoundingClientRect().width;
    if (Math.abs(w - lastW) < 0.5) return;
    lastW = w;
    lockHeight();
  }) : null;
  if (ro) ro.observe(el);
  // a fonte serifada pode chegar depois da montagem: mede de novo quando todas carregarem
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (el.isConnected) lockHeight(); });

  return {
    el,
    refresh() { stop(); readText(); p = wantAlt() ? 2 * n : 0; render(); lockHeight(); },
    destroy() {
      stop();
      if (ro) ro.disconnect();
      host.removeEventListener('pointerenter', onEnter);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('focusin', onFocusIn);
      host.removeEventListener('focusout', onFocusOut);
      if (details) details.removeEventListener('toggle', go);
    },
  };
}
