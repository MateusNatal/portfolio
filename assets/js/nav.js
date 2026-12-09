/**
 * Navegação: barra superior que some ao descer e volta ao subir, barra de progresso,
 * menu de tela cheia (celular/tablet) e rolagem para âncoras sob a barra fixa.
 *
 * initNav({ lenis }) — `lenis` é opcional. Sem ele, usa o scroll nativo
 * (scrollIntoView, que respeita o scroll-margin-top de section[id]).
 */
import { reducedMotion } from './lib/env.js';

const HIDE_AFTER = 120;          // px rolados antes de a barra poder sumir
// O Lenis 1.3 já desconta o scroll-margin-top das seções (80 px, abaixo da barra de 72): sem offset extra.
const LENIS_OFFSET = 0;
const DESKTOP = '(min-width: 1025px)';
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

const t = (pt) => (window.I18N && typeof window.I18N.t === 'function' ? window.I18N.t(pt) : pt);
const visible = (el) => el.getClientRects().length > 0;

export function initNav({ lenis } = {}) {
  const root = document.documentElement;
  const topbar = document.querySelector('[data-topbar]');
  const progress = document.querySelector('[data-progress]');
  const menu = document.getElementById('menu');
  const toggle = document.querySelector('.menu-toggle');

  /* ---------- barra que some/volta + progresso ---------- */
  let lastY = window.scrollY;
  let ticking = false;

  function onFrame() {
    ticking = false;
    const y = window.scrollY;
    // Saltos maiores que uma tela (âncora aberta direto, restauração do navegador) não são
    // rolagem do usuário: a barra continua como está.
    const jump = Math.abs(y - lastY) > window.innerHeight;
    if (topbar && !jump && !root.classList.contains('menu-open')) {
      if (y > HIDE_AFTER && y > lastY) topbar.classList.add('is-hidden');
      else if (y < lastY || y <= HIDE_AFTER) topbar.classList.remove('is-hidden');
    }
    lastY = y;
    if (progress) {
      const max = root.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = `scaleX(${p})`;
    }
  }
  const requestFrame = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(onFrame);
  };
  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', requestFrame, { passive: true });
  onFrame();

  /* ---------- menu de tela cheia ---------- */
  let open = false;
  let inerted = [];

  function setToggleLabel() {
    if (toggle) toggle.setAttribute('aria-label', t(open ? 'Fechar menu' : 'Abrir menu'));
  }

  function trapList() {
    const els = [...(topbar ? topbar.querySelectorAll(FOCUSABLE) : []), ...menu.querySelectorAll(FOCUSABLE)];
    return els.filter(visible);
  }

  function openMenu() {
    if (!menu || !toggle || open) return;
    open = true;
    menu.classList.add('is-open');
    root.classList.add('menu-open');
    toggle.setAttribute('aria-expanded', 'true');
    setToggleLabel();
    // Todo o resto da página fica inerte (o <main> inclusive) enquanto o menu está aberto.
    inerted = [...document.body.children].filter(
      (el) => el !== topbar && el !== menu && !el.matches('script, [data-progress]') && !el.inert,
    );
    inerted.forEach((el) => { el.inert = true; });
    if (lenis && typeof lenis.stop === 'function') lenis.stop();
    const first = menu.querySelector(FOCUSABLE);
    if (first) first.focus({ preventScroll: true });
  }

  function closeMenu({ returnFocus = true } = {}) {
    if (!open) return;
    open = false;
    menu.classList.remove('is-open');
    root.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    setToggleLabel();
    inerted.forEach((el) => { el.inert = false; });
    inerted = [];
    if (lenis && typeof lenis.start === 'function') lenis.start();
    if (returnFocus) toggle.focus({ preventScroll: true });
  }

  if (menu && toggle) {
    toggle.addEventListener('click', () => (open ? closeMenu() : openMenu()));

    document.addEventListener('keydown', (e) => {
      if (!open) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (e.key !== 'Tab') return;
      const list = trapList();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      const inside = list.includes(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    });

    const desktop = window.matchMedia(DESKTOP);
    desktop.addEventListener('change', (e) => {
      if (e.matches) closeMenu({ returnFocus: false });
    });

    if (window.I18N && typeof window.I18N.onChange === 'function') window.I18N.onChange(setToggleLabel);
    setToggleLabel();
  }

  /* ---------- âncoras: rolagem sob a barra e foco na seção ---------- */
  function goTo(target, hash) {
    const instant = reducedMotion();
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(target, { offset: LENIS_OFFSET, immediate: instant });
    } else {
      target.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'start' });
      // Imagens carregadas durante a rolagem podem empurrar o alvo: ao terminar, corrige.
      if (!instant && 'onscrollend' in window) {
        window.addEventListener('scrollend', () => {
          const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
          if (Math.abs(target.getBoundingClientRect().top - margin) > 4) {
            target.scrollIntoView({ behavior: 'auto', block: 'start' });
          }
        }, { once: true });
      }
    }
    if (location.hash !== hash) history.pushState(null, '', hash);
    if (!target.matches(FOCUSABLE) && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest('a[href]');
    if (!link || link.target === '_blank') return;
    const url = new URL(link.href, location.href);
    if (!url.hash || url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search) return;
    let target = null;
    try {
      target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    } catch {
      return;
    }
    if (!target) return;
    e.preventDefault();
    closeMenu({ returnFocus: false });
    goTo(target, url.hash);
  });
}
