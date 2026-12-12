/**
 * Tipografia cinética (spec 7): títulos [data-split] revelados por máscara de linha depois de uma
 * varredura de retícula; manifesto [data-words] que acende palavra por palavra com o scroll; letras de
 * "Vamos conversar" em parallax. Tudo é criado dentro do contexto do gsap.matchMedia (motion.js).
 *
 * i18n (adição F): o i18n troca o innerHTML de [data-i18n-html] ANTES de avisar os ouvintes. Aqui,
 * em cada troca: guarda o HTML novo, reverte o split (que devolveria o idioma antigo) e regrava o HTML
 * novo, refazendo o split onde ele ainda é necessário.
 */
import { typeFrames } from './type-swap.js';
import { reducedMotion } from './lib/env.js';

// palavras-chave do manifesto: bem mais lento que o hover do índice (24 ms), para ser lido
const KW_MS_PER_CHAR = 75;
const STAGGER = { chars: 0.04, words: 0.08, lines: 0.14 };
// cada título entra num sentido diferente (variação por seção, mesma linguagem)
const FROMS = ['start', 'center', 'end', 'start', 'edges', 'start'];

export function createTextMotion({ gsap, ScrollTrigger, SplitText, reveals }) {
  const titles = Array.from(document.querySelectorAll('[data-split]')).map((el, i) => ({
    el, i, split: null, tl: null, st: null, extra: [], playing: false,
    revealed: !reveals || el.classList.contains('is-revealed'),
    keep: el.classList.contains('contact-title'),   // o contato mantém as letras para o parallax
  }));
  const words = Array.from(document.querySelectorAll('[data-words]')).map((el) => ({ el, split: null, tween: null }));

  /* ---------- títulos ---------- */
  function makeTitle(t) {
    const { el } = t;
    if (t.revealed && !t.keep) { el.classList.add('is-revealed'); return; }
    const kind = el.dataset.split in STAGGER ? el.dataset.split : 'chars';
    t.split = SplitText.create(el, {
      type: 'lines,chars', mask: 'lines', linesClass: 'st-line', charsClass: 'st-char', smartWrap: true,
    });
    el.classList.add('is-split');
    if (t.revealed) { settle(t); return; }

    gsap.set(t.split.chars, { yPercent: 110 });
    gsap.set(el, { '--sweep-l': 0, '--sweep-r': 0, '--sweep-d': 0 });
    t.tl = gsap.timeline({ paused: true, onComplete: () => { t.playing = false; t.revealed = true; settle(t); } })
      // varredura de retícula: a máscara de pontos cresce, atravessa e sai antes das letras
      .to(el, { '--sweep-r': 1, duration: 0.55, ease: 'power3.inOut' }, 0)
      .to(el, { '--sweep-d': 1, duration: 0.35, ease: 'power2.out' }, 0)
      .to(el, { '--sweep-l': 1, duration: 0.55, ease: 'power3.inOut' }, 0.32)
      .to(el, { '--sweep-d': 0, duration: 0.4, ease: 'power2.in' }, 0.5)
      .to(t.split.chars, {
        yPercent: 0, duration: 1.2, ease: 'expo.out', force3D: false,
        stagger: { each: STAGGER[kind], from: FROMS[t.i % FROMS.length] },
      }, 0.28);
    t.st = ScrollTrigger.create({
      trigger: el, start: 'top 82%', once: true,
      onEnter: () => { t.playing = true; t.tl.play(); },
    });
  }

  // Depois da entrada: sem máscara. Os títulos comuns voltam ao HTML original; o do contato
  // mantém as letras soltas, agora sem recorte, e ganha o parallax.
  function settle(t) {
    t.el.classList.add('is-revealed');
    // As letras ficam como terminaram: desfazer o split devolveria o kerning do texto corrido e as letras
    // "pulariam" alguns pixels no fim da entrada. Na troca de idioma o rebuild() desfaz e remonta.
    if (!t.keep) return;
    if (!t.split) return;
    t.split.masks.forEach((m) => { m.style.overflow = 'visible'; });
    const chars = t.split.chars;
    gsap.set(chars, { yPercent: 0 });
    // cada letra com a própria velocidade (determinística), subindo enquanto o contato passa
    t.extra.push(gsap.fromTo(chars, { y: 0 }, {
      y: (i) => -Math.round((0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + 0.4))) * 90),
      ease: 'none',
      scrollTrigger: { trigger: t.el, start: 'top 70%', end: 'bottom top', scrub: 0.6 },
    }));
  }

  function killTitle(t) {
    if (t.st) t.st.kill();
    if (t.tl) t.tl.kill();
    t.extra.forEach((tw) => { tw.scrollTrigger?.kill(); tw.kill(); });
    t.st = t.tl = null;
    t.extra = [];
    if (t.playing) { t.playing = false; t.revealed = true; }   // troca no meio da entrada: termina parado
  }

  /* ---------- manifesto ---------- */
  function makeWords(w) {
    w.split = SplitText.create(w.el, { type: 'words', wordsClass: 'st-word', aria: 'none' });   // <p> não leva aria-label: o texto continua lido
    w.tween = gsap.fromTo(w.split.words, { opacity: 0.18 }, {
      opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: w.el, start: 'top 80%', end: 'bottom 45%', scrub: 0.4 },
    });
    // palavras-chave: quando a leitura chega nelas, são apagadas e redigitadas na fonte de apoio
    // (o mesmo efeito do hover das categorias do índice, mais lento); ao voltar, o inverso
    w.kws = Array.from(w.el.querySelectorAll('.kw')).map((kw) => {
      const typer = kwTyper(kw);
      const st = ScrollTrigger.create({
        trigger: kw, start: 'top 66%',
        onEnter: () => typer?.to(true),
        onLeaveBack: () => typer?.to(false),
      });
      if (st.progress > 0 || kw.getBoundingClientRect().top < window.innerHeight * 0.66) typer?.to(true, true);
      return { st, typer };
    });
  }
  function killWords(w) {
    if (w.tween) { w.tween.scrollTrigger?.kill(); w.tween.kill(); }
    w.tween = null;
    (w.kws || []).forEach((k) => { k.st.kill(); k.typer?.stop(); });
    w.kws = [];
  }

  /**
   * Digitação de uma palavra-chave. Estrutura igual à do type-swap.js (o texto real em .ts-src, só a
   * camada visual .ts-vis anima). A largura fica reservada para o maior dos dois estilos, assim o
   * parágrafo nunca reflui durante ou depois da troca. Rolar para cima e para baixo no meio da
   * digitação só muda o destino: ela continua do ponto em que está.
   */
  function kwTyper(kw) {
    const word = kw.querySelector('.st-word') || kw;
    const text = word.textContent.replace(/\s+/g, ' ').trim();
    if (!text) return null;
    const src = document.createElement('span');
    src.className = 'sr-only ts-src';
    src.textContent = text;
    const vis = document.createElement('span');
    vis.className = 'ts-vis';
    vis.setAttribute('aria-hidden', 'true');
    word.textContent = '';
    word.append(src, vis);
    word.classList.add('ts', 'kw-type');
    const frames = typeFrames(text, text);
    const n = frames.length >> 1;          // grafemas da palavra
    let p = 0, target = 0, raf = 0, last = 0;
    const render = () => {
      const k = Math.round(p);
      vis.textContent = frames[k] || '\u200b';
      vis.classList.toggle('is-empty', !frames[k]);
      vis.classList.toggle('is-alt', k > n);
    };
    // largura reservada: a maior entre a palavra normal e a digitada na fonte de apoio
    p = 2 * n; render();
    const wAlt = vis.getBoundingClientRect().width;
    p = 0; render();
    const wBase = vis.getBoundingClientRect().width;
    // a serifa itálica é mais estreita: ganha escala (só visual, transform) até ocupar o espaço da palavra
    // normal; assim não sobra vão depois dela e o parágrafo não se move
    const scale = Math.min(1.5, Math.max(1, wBase / (wAlt || wBase)));
    word.style.setProperty('--kw-s', scale.toFixed(3));
    word.style.minWidth = Math.ceil(Math.max(wAlt * scale, wBase)) + 'px';
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; word.classList.remove('is-typing'); };
    const tick = (now) => {
      const step = (now - last) / KW_MS_PER_CHAR;
      last = now;
      p = target > p ? Math.min(target, p + step) : Math.max(target, p - step);
      render();
      if (p === target) stop();
      else raf = requestAnimationFrame(tick);
    };
    return {
      to(on, instant = false) {
        target = on ? 2 * n : 0;
        if (instant || reducedMotion()) { stop(); p = target; render(); return; }
        if (p === target || raf) return;
        word.classList.add('is-typing');
        last = performance.now();
        raf = requestAnimationFrame(tick);
      },
      stop,
    };
  }

  /** Reverte o split; se `html` vier (troca de idioma), regrava o HTML novo por cima do antigo. */
  function unsplit(rec, html) {
    if (rec.split && rec.split.isSplit) rec.split.revert();
    rec.split = null;
    if (html != null && rec.el.innerHTML !== html) rec.el.innerHTML = html;
  }

  function rebuild({ lang = false } = {}) {
    for (const t of titles) {
      const needs = t.split || lang;
      if (!needs) continue;
      const html = lang ? t.el.innerHTML : null;
      killTitle(t);
      unsplit(t, html);
      t.el.classList.remove('is-split');
      // revelado: só marca .is-revealed; senão divide de novo (e o contato volta ao parallax)
      try { makeTitle(t); } catch (err) { console.warn('[motion] título', err); t.revealed = true; t.el.classList.add('is-revealed'); }
    }
    for (const w of words) {
      const html = lang ? w.el.innerHTML : null;
      killWords(w);
      unsplit(w, html);
      try { makeWords(w); } catch (err) { console.warn('[motion] manifesto', err); }
    }
  }

  // rede de segurança: título que já passou da linha de entrada e não começou, começa agora
  const sweep = () => {
    const line = window.innerHeight * 0.82;
    for (const t of titles) {
      if (t.tl && !t.playing && !t.revealed && t.el.getBoundingClientRect().top < line) {
        t.st?.kill(); t.playing = true; t.tl.play();
      }
    }
  };
  ScrollTrigger.addEventListener('scrollEnd', sweep);

  titles.forEach((t) => {
    try { makeTitle(t); } catch (err) { console.warn('[motion] título', err); t.revealed = true; t.el.classList.add('is-revealed'); }
  });
  words.forEach((w) => { try { makeWords(w); } catch (err) { console.warn('[motion] manifesto', err); } });

  return {
    /** Troca de idioma: o HTML já foi trocado pelo i18n. */
    onLang: () => rebuild({ lang: true }),
    /** Mudou a largura: as linhas dos títulos ainda não revelados mudam. */
    onResize: () => {
      for (const t of titles) {
        if (t.split && !t.playing && !t.revealed) { killTitle(t); unsplit(t, null); t.el.classList.remove('is-split'); makeTitle(t); }
        // já revelado (letras mantidas do fim da entrada): com outra largura as linhas fixas não servem mais;
        // volta ao texto corrido (durante o redimensionamento a troca não é percebida)
        else if (t.split && !t.playing && t.revealed && !t.keep) { unsplit(t, null); t.el.classList.remove('is-split'); }
      }
      // manifesto: a largura reservada das palavras-chave depende do tamanho da fonte (vw): refaz
      for (const w of words) {
        killWords(w); unsplit(w, null);
        try { makeWords(w); } catch (err) { console.warn('[motion] manifesto', err); }
      }
    },
    destroy() {
      ScrollTrigger.removeEventListener('scrollEnd', sweep);
      for (const t of titles) {
        killTitle(t); unsplit(t, null);
        t.el.classList.remove('is-split');
        gsap.set(t.el, { clearProps: '--sweep-l,--sweep-r,--sweep-d' });
      }
      for (const w of words) { killWords(w); unsplit(w, null); }
    },
  };
}
