/**
 * Seção de projetos: cliques que abrem o estudo de caso, filtros do índice (com hash #projetos-KEY),
 * links de categoria da hero e das habilidades, e a prévia em vidro que segue o cursor no índice.
 *
 * Sem JS tudo continua funcionando: os links vão para portfolio-details.html?p=… e os links de
 * categoria para #portfolio (o href só vira #projetos-KEY aqui).
 */
import { PROJECTS, ORDER, CATEGORIES, field } from './lib/projects-data.js';
import { countByCategory, parseFilterHash } from './lib/util.js';
import { finePointer, reducedMotion } from './lib/env.js';
import { refreshMotion, getLenis } from './motion.js';
import { coverThumb } from './case-study.js';

const KEYS = CATEGORIES.map((c) => c.key);
const i18n = () => window.I18N || { lang: 'pt', t: (s) => s, onChange() {} };
const t = (s) => i18n().t(s);
const gsapOk = () => !!window.gsap;

/** Modificadores / botão do meio: o link segue normal (nova aba, etc.). */
const plainClick = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

export function initProjects({ openCase } = {}) {
  const section = document.getElementById('portfolio');
  const panel = section?.querySelector('.project-index');
  const stage = panel?.closest('.index-stage') || panel;
  const list = panel?.querySelector('.index-list');
  const items = list ? Array.from(list.querySelectorAll(':scope > li[data-project]')) : [];
  const buttons = panel ? Array.from(panel.querySelectorAll('[data-filter]')) : [];
  const status = panel?.querySelector('[data-index-status]');
  let active = '*';

  /* ---------- abrir o estudo de caso ---------- */
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || !plainClick(e)) return;
    const link = e.target.closest('a[data-project]');
    if (!link || link.closest('dialog')) return;
    if (openCase && openCase(link.dataset.project, link) !== false) e.preventDefault();
  });

  /* ---------- contagens ---------- */
  const counts = countByCategory(ORDER.map((s) => PROJECTS[s]));
  buttons.forEach((b) => {
    const sup = b.querySelector('[data-count]');
    if (sup) sup.textContent = String(counts[b.dataset.filter] || 0);
  });

  function announce() {
    if (!status) return;
    const n = active === '*' ? counts['*'] : counts[active] || 0;
    const cat = CATEGORIES.find((c) => c.key === active);
    status.textContent = n + ' ' + t(n === 1 ? 'projeto' : 'projetos') + (cat ? ' · ' + t(cat.label) : '');
  }

  /* ---------- filtro ---------- */
  function setFilter(key, { animate = true, announce: say = true } = {}) {
    if (key !== '*' && !KEYS.includes(key)) key = '*';
    const changed = key !== active;
    active = key;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));
    const smooth = animate && changed && gsapOk() && !reducedMotion();
    const g = window.gsap;
    items.forEach((li) => {
      const show = key === '*' || li.dataset.cat.split(/\s+/).includes(key);
      if (smooth) g.killTweensOf(li);
      if (show && li.hidden) {
        li.hidden = false;
        if (smooth) {
          g.fromTo(li, { height: 0, opacity: 0, overflow: 'hidden' },
            { height: 'auto', opacity: 1, duration: 0.6, ease: 'expo.out', clearProps: 'height,opacity,overflow' });
        }
      } else if (!show && !li.hidden) {
        if (smooth) {
          g.to(li, {
            height: 0, opacity: 0, overflow: 'hidden', duration: 0.38, ease: 'power3.inOut',
            onComplete: () => { li.hidden = true; g.set(li, { clearProps: 'height,opacity,overflow' }); }
          });
        } else li.hidden = true;
      } else if (show && smooth) {
        g.set(li, { clearProps: 'height,opacity,overflow' });
      }
    });
    list?.classList.toggle('is-filtered', key !== '*');
    if (say && changed) announce();
    // a altura da página mudou: ScrollTrigger recalcula depois da animação
    refreshMotion(smooth ? 700 : 60);
  }

  /** Brilho de registro nos itens que ficaram visíveis. */
  function flash() {
    if (reducedMotion()) return;
    items.forEach((li) => {
      if (li.hidden) return;
      li.classList.remove('is-flash');
      void li.offsetWidth;   // reinicia a animação
      li.classList.add('is-flash');
      setTimeout(() => li.classList.remove('is-flash'), 1600);
    });
  }

  function hashFor(key) { return key === '*' ? '#portfolio' : '#projetos-' + key; }

  /** Rola até o painel do índice (Lenis se houver). done() quando chegar. */
  function scrollToIndex(done, { instant = false } = {}) {
    if (!stage) { done?.(); return; }
    const lenis = getLenis();
    const now = instant || reducedMotion();
    if (lenis) {
      lenis.scrollTo(stage, { immediate: now, force: true, duration: 1.4, onComplete: () => done?.() });
      if (now) done?.();
      return;
    }
    stage.scrollIntoView({ behavior: now ? 'auto' : 'smooth', block: 'start' });
    if (now || !('onscrollend' in window)) { setTimeout(() => done?.(), now ? 0 : 700); return; }
    let fired = false;
    const fin = () => { if (fired) return; fired = true; done?.(); };
    window.addEventListener('scrollend', fin, { once: true });
    setTimeout(fin, 1600);
  }

  /** Vai até o índice com a categoria filtrada e destacada (hero, habilidades, hash). */
  function goToCategory(key, { instant = false, focus = false } = {}) {
    setFilter(key, { animate: !instant });
    const hash = hashFor(key);
    if (location.hash !== hash) history.replaceState(null, '', hash);
    scrollToIndex(() => {
      flash();
      if (focus) buttons.find((b) => b.dataset.filter === key)?.focus({ preventScroll: true });
    }, { instant });
  }

  buttons.forEach((b) => b.addEventListener('click', () => {
    const key = b.dataset.filter;
    setFilter(key);
    const hash = hashFor(key);
    if (location.hash !== hash) history.replaceState(null, '', hash);
  }));

  /* ---------- links de categoria: href #projetos-KEY e clique (antes do nav.js, na captura) ---------- */
  document.querySelectorAll('a[data-filter-link]').forEach((a) => {
    const key = a.dataset.filterLink;
    if (KEYS.includes(key)) a.setAttribute('href', '#projetos-' + key);
  });
  document.addEventListener('click', (e) => {
    if (!plainClick(e)) return;
    const a = e.target.closest('a[data-filter-link]');
    if (!a || !panel) return;
    const key = a.dataset.filterLink;
    if (!KEYS.includes(key)) return;
    e.preventDefault();   // o nav.js (bolha) ignora cliques já tratados
    // pelo teclado o foco acompanha até o filtro; com o mouse fica onde está
    goToCategory(key, { focus: e.detail === 0 });
  }, true);

  /* ---------- hash ao abrir a página (ou digitado depois) ---------- */
  function fromHash({ initial = false } = {}) {
    const key = parseFilterHash(location.hash, KEYS);
    if (!key) return;
    if (key === '*') { if (!initial) setFilter('*'); return; }   // #portfolio: o navegador já rola até a seção
    if (initial) {
      setFilter(key, { animate: false });
      // depois do primeiro layout (e de novo no load: imagens podem empurrar o painel)
      requestAnimationFrame(() => scrollToIndex(flash, { instant: true }));
      window.addEventListener('load', () => scrollToIndex(null, { instant: true }), { once: true });
    } else goToCategory(key);
  }
  window.addEventListener('hashchange', () => fromHash());
  fromHash({ initial: true });

  /* ---------- índice: item ativo + prévia em vidro (só ponteiro fino) ---------- */
  initIndexHover(list, items);

  /* ---------- idioma ---------- */
  i18n().onChange(() => { if (active !== '*') announce(); });

  return { setFilter: (key) => setFilter(key) };
}

function initIndexHover(list, items) {
  const preview = document.querySelector('.index-preview');
  if (!list || !items.length) return;
  let current = null;

  const setActive = (li) => {
    if (current === li) return;
    current?.classList.remove('is-active');
    current = li;
    li?.classList.add('is-active');
    list.classList.toggle('has-active', !!li);
  };

  // sem ponteiro fino: miniaturas no CSS, sem prévia
  if (!finePointer() || !preview) {
    list.addEventListener('focusin', (e) => setActive(e.target.closest('li')));
    list.addEventListener('focusout', (e) => { if (!list.contains(e.relatedTarget)) setActive(null); });
    return;
  }

  // a prévia é fixa: fora do bloco [data-reveal] (transformado na revelação) ela fica presa à tela
  document.body.appendChild(preview);
  preview.classList.add('is-glass');
  const img = preview.querySelector('img');
  img.removeAttribute('loading');
  const caption = document.createElement('span');
  caption.className = 'index-preview__cap';
  preview.appendChild(caption);

  const g = window.gsap;
  const W = () => preview.offsetWidth, H = () => preview.offsetHeight;
  let xTo, yTo;
  if (g && !reducedMotion()) {
    xTo = g.quickTo(preview, 'x', { duration: 0.6, ease: 'power3' });
    yTo = g.quickTo(preview, 'y', { duration: 0.6, ease: 'power3' });
  } else {
    xTo = (v) => { preview.style.transform = `translate(${v}px, ${parseFloat(preview.dataset.y || 0)}px)`; preview.dataset.x = v; };
    yTo = (v) => { preview.dataset.y = v; preview.style.transform = `translate(${parseFloat(preview.dataset.x || 0)}px, ${v}px)`; };
  }
  const place = (x, y, instant) => {
    if (instant && g) { g.set(preview, { x, y }); xTo(x); yTo(y); return; }
    xTo(x); yTo(y);
  };
  // o cursor fica no centro-esquerda da prévia (ela "puxa" a imagem para a direita do ponteiro)
  const fromPointer = (e) => [e.clientX + 64, e.clientY - H() / 2];

  let shownSlug = null;
  function showProject(li) {
    const slug = li.dataset.project;
    const p = PROJECTS[slug];
    if (!p) return;
    const lang = i18n().lang;
    const n = li.querySelector('.n')?.textContent.trim();
    caption.textContent = (n ? n + ' · ' : '') + field(p, 'category', lang);
    if (shownSlug === slug) return;
    shownSlug = slug;
    img.src = coverThumb(p);
    // retícula → foto
    if (g && !reducedMotion()) {
      g.killTweensOf(preview, '--pv');
      g.fromTo(preview, { '--pv': 0 }, { '--pv': 1, duration: 0.7, ease: 'power2.out' });
    }
  }

  let visible = false;
  const show = (li) => {
    showProject(li);
    if (!visible) { visible = true; preview.classList.add('is-visible'); }
  };
  const hide = () => { visible = false; preview.classList.remove('is-visible'); };

  list.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const li = e.target.closest('li[data-project]');
    const [x, y] = fromPointer(e);
    place(x, y, !visible);
    if (!li || li.hidden) return;
    setActive(li);
    show(li);
  });
  list.addEventListener('pointerleave', () => { setActive(null); hide(); });

  // teclado: a prévia se posiciona ao lado do item focado
  list.addEventListener('focusin', (e) => {
    const li = e.target.closest('li[data-project]');
    if (!li) return;
    setActive(li);
    if (!e.target.matches(':focus-visible')) return;   // clique do mouse: a prévia segue o ponteiro
    const r = li.getBoundingClientRect();
    const x = Math.min(r.left + r.width * 0.56, window.innerWidth - W() - 24);
    const y = Math.max(12, Math.min(r.top + r.height / 2 - H() / 2, window.innerHeight - H() - 12));
    place(x, y, !visible);
    show(li);
  });
  list.addEventListener('focusout', (e) => {
    if (list.contains(e.relatedTarget)) return;
    setActive(null);
    hide();
  });
  // ao rolar com a prévia aberta pelo teclado/rodinha, ela some (o item sai de baixo do ponteiro)
  window.addEventListener('scroll', () => { if (visible && !list.matches(':hover') && !list.contains(document.activeElement)) hide(); }, { passive: true });
  // abrir o estudo de caso esconde a prévia
  document.addEventListener('click', (e) => { if (e.target.closest('.index-list a')) hide(); });

  i18n().onChange(() => { if (current) showProject(current); });
}
