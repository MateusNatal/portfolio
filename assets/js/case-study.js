/**
 * Estudo de caso: o HTML (buildCaseHtml, função pura — o portfolio-details.html e os testes em Node
 * também a usam) e o <dialog> do index (initCaseDialog).
 *
 * Os blocos opcionais de PROJECTS (problem, solution, process, results, learnings, tools, links)
 * só aparecem quando preenchidos. Todo dado passa por escapeHtml.
 */
import { PROJECTS, ORDER, field } from './lib/projects-data.js';
import { wrapIndex } from './lib/util.js';
import { reducedMotion } from './lib/env.js';
import { openZoom } from './zoom.js';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ESC[c]);
}

const pad2 = (n) => String(n).padStart(2, '0');
const ARROW_L = '<svg class="case-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8z"/></svg>';
const ARROW_R = '<svg class="case-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z"/></svg>';
const ARROW_UR = '<svg class="case-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M14 2.5a.5.5 0 0 0-.5-.5h-6a.5.5 0 0 0 0 1h4.793L2.146 13.146a.5.5 0 0 0 .708.708L13 3.707V8.5a.5.5 0 0 0 1 0v-6z"/></svg>';

/** "x.jpg" → <picture> com WebP 800/1600/2400 (telas de alta densidade) e o JPG como reserva. */
export function pictureHtml(src, alt, { sizes = '100vw', eager = false, cls = '' } = {}) {
  const base = src.replace(/\.(jpe?g|png)$/i, '');
  return '<picture' + (cls ? ' class="' + cls + '"' : '') + '>' +
    '<source type="image/webp" srcset="' + escapeHtml(base) + '-800.webp 800w, ' + escapeHtml(base) + '-1600.webp 1600w, ' + escapeHtml(base) + '-2400.webp 2400w" sizes="' + sizes + '">' +
    '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(alt) + '" loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async">' +
    '</picture>';
}

/**
 * Imagem da visualização ampliada: o original (X-full.webp) nos projetos com zoom: true,
 * senão a prancha de 2400 px.
 */
export function zoomSrc(src, project) {
  return src.replace(/\.(jpe?g|png)$/i, '') + (project && project.zoom ? '-full.webp' : '-2400.webp');
}

const I_ZOOM = '<svg class="case-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6.5 12a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13 6.5a6.47 6.47 0 0 1-1.42 4.06l3.28 3.29a.5.5 0 0 1-.71.7l-3.28-3.28A6.5 6.5 0 1 1 13 6.5zM6.5 3.5a.5.5 0 0 1 .5.5v2h2a.5.5 0 0 1 0 1H7v2a.5.5 0 0 1-1 0V7H4a.5.5 0 0 1 0-1h2V4a.5.5 0 0 1 .5-.5z"/></svg>';

/** Capa pequena (WebP 800) de um projeto, para prévias e miniaturas. */
export function coverThumb(project) {
  return project.images[0].replace(/\.(jpe?g|png)$/i, '') + '-800.webp';
}

const paragraph = (text) => (text ? '<p>' + escapeHtml(text) + '</p>' : '');
const listOf = (items, ordered) => {
  const tag = ordered ? 'ol' : 'ul';
  return '<' + tag + ' class="case-list">' + items.map((i) => '<li>' + escapeHtml(i) + '</li>').join('') + '</' + tag + '>';
};
const chips = (items) => '<ul class="chips">' + items.map((i) => '<li class="chip">' + escapeHtml(i) + '</li>').join('') + '</ul>';
/** Só http(s), mailto ou caminho relativo; javascript:, data:, vbscript: etc. ficam de fora. */
export function safeUrl(url) {
  const u = String(url ?? '').trim();
  if (!u) return null;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(u.replace(/[\u0000-\u001F\s]+/g, ''));
  if (!scheme) return u;
  return ['http', 'https', 'mailto'].includes(scheme[1].toLowerCase()) ? u : null;
}

const filled = (v) => (Array.isArray(v) ? v.length > 0 : !!v);

function galleryHtml(project, lang, t) {
  const total = project.images.length;
  const title = field(project, 'title', lang);
  const slides = project.images.map((src, i) => {
    const alt = title + (lang === 'en' ? ': image ' + (i + 1) + ' of ' + total : ': imagem ' + (i + 1) + ' de ' + total);
    // fundo: a mesma imagem ampliada e desfocada (vidro), para não sobrar vazio quando a proporção não bate
    return '<figure class="case-slide" data-slide="' + i + '" data-zoom="' + escapeHtml(zoomSrc(src, project)) + '" data-cursor="Ampliar">' +
      '<img class="case-slide__bg" src="' + escapeHtml(src.replace(/\.(jpe?g|png)$/i, '')) + '-800.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">' +
      pictureHtml(src, alt, { sizes: '(max-width: 600px) 92vw, 78vw', eager: i === 0 }) +
      '<button type="button" class="case-zoom" data-zoom-open tabindex="-1" aria-hidden="true" title="' + escapeHtml(t('Ampliar imagem')) + '">' + I_ZOOM + '</button>' +
      '</figure>';
  }).join('');
  const single = total < 2;
  return '<div class="case-gallery' + (single ? ' is-single' : '') + '" data-gallery>' +
    '<div class="case-track" data-gallery-track data-lenis-prevent tabindex="0" role="group" aria-label="' + escapeHtml(t('Imagens do projeto. Use as setas para navegar e Enter para ampliar.')) + '">' + slides + '</div>' +
    '<div class="case-gallery-bar">' +
      '<span class="case-count" aria-live="polite"><span data-gallery-current>01</span> / ' + pad2(total) + '</span>' +
      '<span class="case-progress" aria-hidden="true"><i data-gallery-progress style="--p:' + (1 / total).toFixed(4) + '"></i></span>' +
      '<span class="case-gallery-nav">' +
        '<button type="button" class="case-nav" data-gallery-prev aria-label="' + escapeHtml(t('Imagem anterior')) + '"' + (single ? ' disabled' : '') + '>' + ARROW_L + '</button>' +
        '<button type="button" class="case-nav" data-gallery-next aria-label="' + escapeHtml(t('Próxima imagem')) + '"' + (single ? ' disabled' : '') + '>' + ARROW_R + '</button>' +
      '</span>' +
    '</div>' +
  '</div>';
}

function pagerHtml(slug, lang, t) {
  const i = ORDER.indexOf(slug);
  if (i < 0) return '';
  const item = (dir) => {
    const s = ORDER[wrapIndex(i + (dir === 'prev' ? -1 : 1), ORDER.length)];
    const p = PROJECTS[s];
    return '<a class="case-pager__link case-pager__link--' + dir + '" data-case-nav="' + dir + '" data-slug="' + escapeHtml(s) + '" href="portfolio-details.html?p=' + encodeURIComponent(s) + '">' +
      '<img class="case-pager__thumb" src="' + escapeHtml(coverThumb(p)) + '" alt="" loading="lazy" decoding="async">' +
      '<span class="case-pager__text">' +
        '<span class="case-pager__label">' + (dir === 'prev' ? ARROW_L : '') + escapeHtml(t(dir === 'prev' ? 'Projeto anterior' : 'Próximo projeto')) + (dir === 'next' ? ARROW_R : '') + '</span>' +
        '<span class="case-pager__title">' + escapeHtml(field(p, 'title', lang)) + '</span>' +
      '</span>' +
    '</a>';
  };
  return '<nav class="case-pager" aria-label="' + escapeHtml(t('Outros projetos')) + '">' + item('prev') + item('next') + '</nav>';
}

/**
 * Monta o estudo de caso. mode = "modal" (dentro do index) ou "page" (portfolio-details.html).
 * t traduz os rótulos fixos (I18N.t no navegador). Seções sem conteúdo não são exibidas.
 */
export function buildCaseHtml(slug, project, lang, t, mode) {
  const f = (name) => field(project, name, lang);
  const block = (title, body) => (body ? '<section class="case-block"><h3 class="case-block__title">' + escapeHtml(title) + '</h3>' + body + '</section>' : '');

  const main = [
    block(t('Contexto e objetivo'), paragraph(f('description'))),
    block(t('Minha contribuição'), paragraph(f('role'))),
    block(t('Problema e necessidade'), paragraph(f('problem'))),
    block(t('Conceito e solução'), paragraph(f('solution'))),
    block(t('Processo'), filled(f('process')) ? listOf(f('process'), true) : ''),
    block(t('Resultado'), paragraph(f('results'))),
    block(t('Aprendizados'), paragraph(f('learnings')))
  ].join('');

  const tools = filled(project.tools)
    ? '<div class="case-info__group"><h4 class="case-subhead">' + escapeHtml(t('Ferramentas e tecnologias')) + '</h4>' + chips(project.tools) + '</div>'
    : '';
  const safeLinks = (Array.isArray(project.links) ? project.links : []).filter((l) => l && safeUrl(l.url));
  const links = safeLinks.length
    ? '<div class="case-info__group"><h4 class="case-subhead">Links</h4><ul class="case-links">' + safeLinks.map((l) =>
        '<li><a href="' + escapeHtml(safeUrl(l.url)) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(l.label) + ARROW_UR + '</a></li>').join('') + '</ul></div>'
    : '';

  const actions = mode === 'modal'
    ? '<a class="btn btn--primary" href="#contact" data-close-case="section">' + escapeHtml(t('Falar sobre um projeto')) + '</a>' +
      '<a class="btn btn--glass" href="portfolio-details.html?p=' + encodeURIComponent(slug) + '">' + escapeHtml(t('Página completa')) + ARROW_UR + '</a>'
    : '<a class="btn btn--primary" href="index.html#contact">' + escapeHtml(t('Falar sobre um projeto')) + '</a>' +
      '<a class="btn btn--glass" href="index.html#portfolio">' + escapeHtml(t('Voltar ao portfólio')) + '</a>';

  const heading = mode === 'page' ? 'h1' : 'h2';
  const n = ORDER.indexOf(slug);
  const num = n >= 0 ? '<span class="case-num">' + pad2(n + 1) + ' / ' + pad2(ORDER.length) + '</span>' : '';

  return '<header class="case-head">' +
      '<p class="case-eyebrow">' + num + '<span class="case-cat">' + escapeHtml(f('category')) + '</span></p>' +
      '<' + heading + ' class="case-title" id="case-title">' + escapeHtml(f('title')) + '</' + heading + '>' +
    '</header>' +
    galleryHtml(project, lang, t) +
    '<div class="case-columns">' +
      '<div class="case-main">' + main + '</div>' +
      '<aside class="case-aside">' +
        '<div class="case-info">' +
          '<h3 class="case-block__title">' + escapeHtml(t('Informações')) + '</h3>' +
          '<dl class="case-dl"><div><dt>' + escapeHtml(t('Categoria')) + '</dt><dd>' + escapeHtml(f('category')) + '</dd></div>' +
          '<div><dt>' + escapeHtml(t('Imagens')) + '</dt><dd>' + pad2(project.images.length) + '</dd></div></dl>' +
          tools + links +
        '</div>' +
        '<div class="case-actions">' + actions + '</div>' +
      '</aside>' +
    '</div>' +
    pagerHtml(slug, lang, t);
}

/* ======================================================================
   Dialog (só no navegador)
   ====================================================================== */

const i18n = () => window.I18N || { lang: 'pt', t: (s) => s, onChange() {} };
const tr = (s) => (typeof i18n().t === 'function' ? i18n().t(s) : s);

/**
 * Liga o <dialog id="case-modal">. open(slug, trigger) devolve false se não der para abrir
 * (sem showModal ou slug desconhecido) — aí o link segue para a página de detalhes.
 * options.lenis: o Lenis (se houver) para parar enquanto o estudo está aberto.
 */
export function initCaseDialog({ lenis = null } = {}) {
  const modal = document.getElementById('case-modal');
  const content = document.getElementById('case-content');
  if (!modal || !content || typeof modal.showModal !== 'function') return { open: () => false };
  const panel = modal.querySelector('.case-panel');
  const scroller = modal.querySelector('.case-scroll') || content;
  const root = document.documentElement;
  let current = null;       // slug aberto
  let trigger = null;       // quem abriu (o foco volta para ele)
  let closing = null;       // animação de fechamento em curso
  let gallery = null;

  scroller.setAttribute('data-lenis-prevent', '');

  function render(slug, { keepSlide = false } = {}) {
    const keep = keepSlide && gallery ? gallery.index : 0;
    gallery?.destroy();
    content.innerHTML = buildCaseHtml(slug, PROJECTS[slug], i18n().lang, tr, 'modal');
    gallery = initGallery(content.querySelector('[data-gallery]'));
    if (keep) gallery?.go(keep, true);
  }

  function animateIn() {
    if (reducedMotion() || typeof panel.animate !== 'function') return;
    panel.animate(
      [{ clipPath: 'inset(100% 0 0 0 round 22px)' }, { clipPath: 'inset(0 0 0 0 round 22px)' }],
      { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' }
    );
    content.animate(
      [{ opacity: 0, transform: 'translateY(48px)' }, { opacity: 1, transform: 'none' }],
      { duration: 1000, delay: 160, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }
    );
  }

  function open(slug, from) {
    if (!Object.prototype.hasOwnProperty.call(PROJECTS, slug)) return false;
    if (closing) { closing.cancel(); closing = null; }
    panel.getAnimations?.().forEach((a) => a.cancel());
    trigger = from || null;
    current = slug;
    render(slug);
    if (!modal.open) {
      modal.showModal();
      root.classList.add('case-open');
      lenis?.stop();
      animateIn();
    }
    scroller.scrollTop = 0;
    // foco no botão de fechar (o primeiro controle), sem rolar nada
    modal.querySelector('.case-close')?.focus({ preventScroll: true });
    return true;
  }

  /** Troca de projeto com o estudo aberto (anterior / próximo). */
  function swap(slug) {
    if (!PROJECTS[slug]) return;
    current = slug;
    const go = () => { render(slug); scroller.scrollTop = 0; content.querySelector('.case-title')?.setAttribute('tabindex', '-1'); content.querySelector('.case-title')?.focus({ preventScroll: true }); };
    if (reducedMotion() || typeof content.animate !== 'function') { go(); return; }
    const out = content.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-16px)' }], { duration: 260, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' });
    let swapped = false;
    out.onfinish = () => {
      if (swapped) return;
      swapped = true;
      if (!modal.open || current !== slug) { out.cancel(); return; }
      go();
      out.cancel();
      content.animate([{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' });
    };
    setTimeout(() => out.onfinish(), 420);
  }

  function finish({ restoreFocus = true, onClosed = null } = {}) {
    const running = closing;
    closing = null;
    running?.cancel();   // um fill 'forwards' esquecido deixaria o painel invisível na próxima abertura
    if (modal.open) modal.close();
    root.classList.remove('case-open');
    lenis?.start();
    gallery?.destroy();
    gallery = null;
    content.innerHTML = '';
    current = null;
    const target = trigger;
    trigger = null;
    if (restoreFocus && target && target.isConnected) target.focus({ preventScroll: true });
    onClosed?.();
  }

  function close(opts = {}) {
    if (!modal.open || closing) return;
    if (reducedMotion() || typeof panel.animate !== 'function') { finish(opts); return; }
    closing = panel.animate(
      [{ clipPath: 'inset(0 0 0 0 round 22px)', opacity: 1 }, { clipPath: 'inset(0 0 100% 0 round 22px)', opacity: 1 }],
      { duration: 520, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }
    );
    const anim = closing;
    const done = () => { if (closing !== anim) return; finish(opts); anim.cancel(); };
    anim.onfinish = done;
    setTimeout(done, 700);   // aba em segundo plano / animação travada: fecha mesmo assim
    anim.oncancel = () => { if (closing === anim) closing = null; };
  }

  // Esc: o navegador dispara "cancel"; fechamos com animação
  modal.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  // rede de segurança: fechamentos que não passaram por finish()
  modal.addEventListener('close', () => { if (current) finish({ restoreFocus: true }); });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) { close(); return; }   // clique fora do painel
    const nav = e.target.closest('a[data-case-nav]');
    if (nav) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      swap(nav.dataset.slug);
      return;
    }
    const closer = e.target.closest('[data-close-case]');
    if (!closer) return;
    if (closer.dataset.closeCase === 'section') {
      // "Falar sobre um projeto": fecha e leva até a seção (com o foco nela)
      e.preventDefault();
      const hash = closer.getAttribute('href');
      const section = document.querySelector(hash);
      const go = () => {
        if (!section) return;
        if (lenis) lenis.scrollTo(section, { immediate: reducedMotion() });
        else section.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
        if (location.hash !== hash) history.pushState(null, '', hash);
        if (!section.hasAttribute('tabindex')) section.setAttribute('tabindex', '-1');
        section.focus({ preventScroll: true });
      };
      close({ restoreFocus: false, onClosed: () => requestAnimationFrame(go) });
      return;
    }
    close();
  });

  // ←/→ trocam as imagens (fora de campos de texto)
  modal.addEventListener('keydown', (e) => {
    if (!gallery || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    e.preventDefault();
    gallery.go(gallery.index + (e.key === 'ArrowRight' ? 1 : -1));
  });

  // troca de idioma com o estudo aberto: re-renderiza no novo idioma, na mesma imagem
  i18n().onChange(() => {
    if (!current || !modal.open) return;
    const top = scroller.scrollTop;
    render(current, { keepSlide: true });
    scroller.scrollTop = top;
  });

  return { open };
}

/** Galeria com scroll-snap nativo: botões, contador "03 / 08", barra de progresso. */
export function initGallery(el) {
  if (!el) return null;
  const track = el.querySelector('[data-gallery-track]');
  const slides = Array.from(track.children);
  const cur = el.querySelector('[data-gallery-current]');
  const bar = el.querySelector('[data-gallery-progress]');
  const prev = el.querySelector('[data-gallery-prev]');
  const next = el.querySelector('[data-gallery-next]');
  const n = slides.length;
  const api = { index: 0, go, destroy };
  let raf = 0;
  let lockUntil = 0;   // durante a rolagem suave pedida por go(), o contador não volta para trás

  function paint(i) {
    if (i === api.index && cur.textContent) return;
    api.index = i;
    cur.textContent = String(i + 1).padStart(2, '0');
    bar?.style.setProperty('--p', ((i + 1) / n).toFixed(4));
    slides.forEach((s, k) => s.classList.toggle('is-current', k === i));
  }
  function nearest() {
    const mid = track.scrollLeft + track.clientWidth / 2;
    let best = 0, dist = Infinity;
    slides.forEach((s, k) => {
      const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
      if (d < dist) { dist = d; best = k; }
    });
    return best;
  }
  function go(i, instant = false) {
    const k = wrapIndex(i, n);
    const s = slides[k];
    lockUntil = instant || reducedMotion() ? 0 : performance.now() + 900;
    track.scrollTo({ left: s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2, behavior: instant || reducedMotion() ? 'auto' : 'smooth' });
    paint(k);
  }
  const onScroll = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => { if (performance.now() >= lockUntil) paint(nearest()); });
  };
  const onPrev = () => go(api.index - 1);
  const onNext = () => go(api.index + 1);
  track.addEventListener('scroll', onScroll, { passive: true });
  track.addEventListener('scrollend', () => { lockUntil = 0; paint(nearest()); });
  prev?.addEventListener('click', onPrev);
  next?.addEventListener('click', onNext);
  // clique numa imagem vizinha (que aparece pela borda) leva até ela; na imagem atual, abre ampliada
  const zoomItems = slides.map((s) => ({ src: s.dataset.zoom, alt: s.querySelector('picture img')?.alt || '' }));
  const zoom = (k) => openZoom(zoomItems, k, { trigger: track, onIndex: (j) => go(j, true) });
  track.addEventListener('click', (e) => {
    const s = e.target.closest('.case-slide');
    if (!s) return;
    if (!s.classList.contains('is-current')) go(slides.indexOf(s));
    else if (s.dataset.zoom) zoom(slides.indexOf(s));
  });
  // Enter na galeria abre a imagem atual ampliada
  track.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.target !== track) return;
    e.preventDefault();
    zoom(api.index);
  });
  cur.textContent = '';
  paint(0);

  function destroy() {
    cancelAnimationFrame(raf);
    track.removeEventListener('scroll', onScroll);
    lockUntil = 0;
  }
  return api;
}
