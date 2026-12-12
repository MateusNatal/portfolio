/**
 * N do hero: uma luz iridescente (núcleo claro → ciano → magenta) que flutua devagar por dentro da letra,
 * num caminho orgânico, e é atraída pelo cursor: quanto mais perto, mais forte e mais perto dele.
 * Sem JS ou com movimento reduzido, fica o brilho em CSS de antes (.hero-name em).
 */
import { reducedMotion, finePointer } from './lib/env.js';

const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function initHeroLight(em) {
  if (!em || reducedMotion()) return null;
  em.classList.add('is-light');
  const st = { x: 50, y: 50, i: 0.3 };
  let px = null, py = null, raf = 0, visible = true, t0 = performance.now();

  const onMove = (e) => { px = e.clientX; py = e.clientY; };
  const onLeave = () => { px = py = null; };
  if (finePointer()) {
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
  }

  const tick = (now) => {
    raf = 0;
    const t = (now - t0) / 1000;
    // caminho ocioso: duas senoides fora de fase (nunca repete igual)
    let tx = 50 + 46 * Math.sin(t * 0.41) * Math.cos(t * 0.13);
    let ty = 50 + 34 * Math.sin(t * 0.29 + 1.2);
    let ti = 0.32 + 0.08 * Math.sin(t * 0.7);
    if (px !== null) {
      const r = em.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const w = clamp(1 - Math.hypot(px - cx, py - cy) / Math.max(520, r.width * 5), 0, 1) ** 1.5;
      const mx = clamp(((px - r.left) / r.width) * 100, -20, 120);
      const my = clamp(((py - r.top) / r.height) * 100, -20, 120);
      tx = lerp(tx, mx, w * 0.9); ty = lerp(ty, my, w * 0.9); ti = lerp(ti, 1, w);
    }
    st.x = lerp(st.x, tx, 0.06); st.y = lerp(st.y, ty, 0.06); st.i = lerp(st.i, ti, 0.05);
    em.style.setProperty('--lx', st.x.toFixed(2) + '%');
    em.style.setProperty('--ly', st.y.toFixed(2) + '%');
    em.style.setProperty('--li', st.i.toFixed(3));
    if (visible) raf = requestAnimationFrame(tick);
  };

  // só anima com a hero na tela e a aba visível
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting && !document.hidden;
    if (visible && !raf) raf = requestAnimationFrame(tick);
  });
  io.observe(em);
  const onVis = () => { visible = !document.hidden; if (visible && !raf) raf = requestAnimationFrame(tick); };
  document.addEventListener('visibilitychange', onVis);
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf); io.disconnect();
    window.removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', onVis);
    em.classList.remove('is-light');
  };
}
