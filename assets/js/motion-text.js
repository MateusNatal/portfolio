/**
 * Tipografia cinética (spec 7): títulos [data-split] revelados por máscara de linha depois de uma
 * varredura de retícula; manifesto [data-words] que acende palavra por palavra com o scroll; letras de
 * "Vamos conversar" em parallax. Tudo é criado dentro do contexto do gsap.matchMedia (motion.js).
 *
 * i18n (adição F): o i18n troca o innerHTML de [data-i18n-html] ANTES de avisar os ouvintes. Aqui,
 * em cada troca: guarda o HTML novo, reverte o split (que devolveria o idioma antigo) e regrava o HTML
 * novo, refazendo o split onde ele ainda é necessário.
 */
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
    // palavras-chave acendem quando a leitura chega nelas (e apagam ao voltar)
    w.kws = Array.from(w.el.querySelectorAll('.kw')).map((kw) => ScrollTrigger.create({
      trigger: kw, start: 'top 66%',
      onEnter: () => kw.classList.add('is-lit'),
      onLeaveBack: () => kw.classList.remove('is-lit'),
    }));
  }
  function killWords(w) {
    if (w.tween) { w.tween.scrollTrigger?.kill(); w.tween.kill(); }
    w.tween = null;
    (w.kws || []).forEach((st) => st.kill());
    w.kws = [];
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
