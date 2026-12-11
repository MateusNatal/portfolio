/*
 * Destaques: entrada em cascata e reação ao cursor.
 *  - Entrada: cada card abre de dentro para fora (clip-path), sobe com uma leve inclinação 3D,
 *    a imagem assenta de 1,3x para 1x e a barra de meta entra item a item.
 *  - Cursor (só ponteiro fino): o card inclina na direção do mouse e um brilho segue a ponta.
 * Só roda com movimento liberado (chamado dentro do matchMedia "no-preference" do motion.js).
 * Os estados iniciais vêm do próprio GSAP (nada fica escondido por CSS), e uma varredura no
 * fim de cada scroll garante que nenhum card que já passou da linha fique fechado.
 */
import { finePointer } from './lib/env.js';

export function featuredMotion(gsap, ScrollTrigger, reveals) {
  const cards = gsap.utils.toArray('.featured .feature');
  if (!cards.length) return () => {};
  const off = [];

  if (reveals) {
    const parts = (card) => ({
      link: card.querySelector('.feature__link'),
      img: card.querySelector('.feature__img img'),
      meta: card.querySelectorAll('.feature__num, .feature__title, .feature__cat, .feature__go, .feature__summary'),
    });
    cards.forEach((card) => {
      const { link, img, meta } = parts(card);
      gsap.set(link, { clipPath: 'inset(14% 10% 14% 10% round 22px)', y: 90, rotationX: -14, opacity: 0, transformOrigin: '50% 100%' });
      if (img) gsap.set(img, { scale: 1.3 });
      gsap.set(meta, { y: 18, opacity: 0 });
    });
    const open = (batch) => {
      batch.forEach((card, i) => {
        if (card.dataset.opened) return;
        card.dataset.opened = '1';
        const { link, img, meta } = parts(card);
        const d = i * 0.14;
        const tl = gsap.timeline({ delay: d, defaults: { ease: 'expo.out' } });
        tl.to(link, { clipPath: 'inset(0% 0% 0% 0% round 22px)', y: 0, rotationX: 0, opacity: 1, duration: 1.5 }, 0);
        if (img) tl.to(img, { scale: 1, duration: 2.1 }, 0);
        tl.to(meta, { y: 0, opacity: 1, duration: 0.9, stagger: 0.06 }, 0.45);
        tl.eventCallback('onComplete', () => {
          card.dataset.done = '1';
          gsap.set(link, { clearProps: 'clipPath,transform,opacity' });
          gsap.set(meta, { clearProps: 'transform,opacity' });
          if (img) gsap.set(img, { clearProps: 'transform' });
        });
      });
    };
    const triggers = ScrollTrigger.batch(cards, { start: 'top 88%', once: true, onEnter: open });
    const sweep = () => {
      const line = window.innerHeight * 0.88;
      open(cards.filter((c) => !c.dataset.opened && c.getBoundingClientRect().top < line));
    };
    ScrollTrigger.addEventListener('scrollEnd', sweep);
    off.push(() => {
      ScrollTrigger.removeEventListener('scrollEnd', sweep);
      triggers.forEach((t) => t.kill());
      cards.forEach((c) => {
        delete c.dataset.opened; delete c.dataset.done;
        const { link, img, meta } = parts(c);
        gsap.set([link, img, ...meta].filter(Boolean), { clearProps: 'all' });
      });
    });
  }

  if (finePointer()) {
    cards.forEach((card) => {
      const link = card.querySelector('.feature__link');
      if (!link) return;
      gsap.set(link, { transformPerspective: 1100 });
      const rx = gsap.quickTo(link, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      const ry = gsap.quickTo(link, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      const move = (e) => {
        if (reveals && !card.dataset.done) return; // ainda entrando
        const r = link.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        rx((0.5 - py) * 7);
        ry((px - 0.5) * 9);
        link.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        link.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      };
      const leave = () => { rx(0); ry(0); };
      link.addEventListener('pointermove', move);
      link.addEventListener('pointerleave', leave);
      off.push(() => {
        link.removeEventListener('pointermove', move);
        link.removeEventListener('pointerleave', leave);
        gsap.set(link, { clearProps: 'transform' });
      });
    });
  }

  return () => off.forEach((fn) => fn());
}
