/**
 * Hero: campo de retícula (spec 6.2). WebGL 1 de tela cheia; sem WebGL, o canvas 2D do protótipo.
 * O GLSL fica em hero-shader.js. Depuração: ?debug conta quadros em window.__heroFrames;
 * ?nowebgl força a reserva 2D.
 */
import { heroGap } from './lib/util.js';
import { finePointer, onReducedMotionChange } from './lib/env.js';
import { VERTEX_SRC, FRAGMENT_SRC, UNIFORMS } from './hero-shader.js';

const MAX_DPR = 1.5;
const MAX_RIPPLES = 4;
const RIPPLE_LIFE = 2.2;
const query = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
const DEBUG = query.has('debug');
const NO_WEBGL = query.has('nowebgl');

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const sm = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export function initHero(canvas, { reduced = false } = {}) {
  const hero = canvas.closest('.hero') || canvas.parentElement;
  const fine = finePointer();
  const s = {
    W: 1, H: 1, dpr: 1, dprCap: MAX_DPR, gap: 12, text: [0, 0, 0, 0],
    t: 0, reveal: 0, out: 0, reduced,
    light: { x: 0, y: 0, tx: 0, ty: 0, active: false, placed: false },
    ripples: [], scroll: 0, tilt: { x: 0, y: 0, tx: 0, ty: 0 },
  };
  let renderer = createGL(canvas, s);
  if (!renderer) {
    if (canvas.dataset.glTried) canvas = swapCanvas(canvas);  // contexto WebGL já preso a este canvas
    renderer = create2D(canvas, s);
  }
  if (!renderer) return { setReveal() {}, setScrollOut() {}, destroy() {} };

  let raf = 0, last = 0, inView = true, live = false, destroyed = false;
  const perf = { n: 0, sum: 0, since: 0, done: false };
  const cleanups = [];
  const on = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); cleanups.push(() => target.removeEventListener(type, fn, opts)); };

  const running = () => !destroyed && !s.reduced && inView && !document.hidden && !renderer.lost;

  function wander() {
    // sem cursor, a luz passeia sozinha; no touch ela também segue o scroll e o giroscópio
    const L = s.light, t = s.t;
    L.tx = s.W * (0.64 + 0.16 * Math.cos(t * 0.4)) - s.W * 0.3 * s.scroll + s.W * 0.22 * s.tilt.x;
    L.ty = s.H * (0.34 + 0.12 * Math.sin(t * 0.53)) + s.H * 0.5 * s.scroll + s.H * 0.18 * s.tilt.y;
  }

  function step(dt, snap) {
    const L = s.light;
    s.tilt.x += (s.tilt.tx - s.tilt.x) * Math.min(1, dt * 4);
    s.tilt.y += (s.tilt.ty - s.tilt.y) * Math.min(1, dt * 4);
    if (!L.active) wander();
    const k = snap || !L.placed ? 1 : 1 - Math.pow(1 - 0.07, dt * 60);   // .07 por quadro a 60 fps
    L.x += (L.tx - L.x) * k; L.y += (L.ty - L.y) * k; L.placed = true;
    // compacta no lugar (sem alocar por quadro)
    const rp = s.ripples;
    let n = 0;
    for (let i = 0; i < rp.length; i++) if (s.t - rp[i].t0 < RIPPLE_LIFE) rp[n++] = rp[i];
    rp.length = n;
  }

  function draw(now, snap) {
    renderer.draw(s, snap);
    if (!live) { live = true; hero.classList.add('is-live'); }
    if (DEBUG) window.__heroFrames = (window.__heroFrames || 0) + 1;
    if (!snap) sampleFrame(now);
  }

  function frame(now) {
    raf = 0;
    if (!running()) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    s.t += dt;
    step(dt, false);
    draw(now, false);
    raf = requestAnimationFrame(frame);
  }

  // Um quadro avulso: movimento reduzido, pausa ou mudança de reveal/tamanho com o laço parado.
  let pending = 0;
  function invalidate() {
    if (raf || pending || destroyed || !inView || document.hidden) return;
    pending = requestAnimationFrame((now) => {
      pending = 0;
      if (raf || renderer.lost) return;
      step(0, true);
      draw(now, true);
    });
  }

  function sync() {
    if (running()) {
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    } else {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (s.reduced) invalidate();
    }
  }

  // Desempenho: se o quadro médio passar de ~30 ms depois de assentar, a resolução cai para DPR 1.
  function sampleFrame(now) {
    if (perf.done) return;
    if (!perf.since) { perf.since = now; return; }
    if (now - perf.since < 2500) return;
    const dt = now - (perf.prev || now); perf.prev = now;
    if (dt > 0 && dt < 250) { perf.n++; perf.sum += dt; }
    if (perf.n >= 90) {
      perf.done = true;
      if (perf.sum / perf.n > 30 && s.dpr > 1) { s.dprCap = 1; resize(); }
    }
  }

  function resize() {
    const W = Math.max(1, canvas.clientWidth), H = Math.max(1, canvas.clientHeight);
    s.W = W; s.H = H;
    s.dpr = Math.min(window.devicePixelRatio || 1, s.dprCap);
    s.gap = heroGap(W);
    s.text = textBox(hero);
    renderer.resize(s);
    if (!s.light.active) { s.light.placed = false; }
    if (!raf) invalidate();
  }

  // ---------- observadores ----------
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    const role = hero.querySelector('.hero-role'); if (role) ro.observe(role);   // a zona limpa segue o texto
    cleanups.push(() => ro.disconnect());
  } else on(window, 'resize', resize);
  resize();

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => { inView = entries[entries.length - 1].isIntersecting; sync(); });
    io.observe(hero); cleanups.push(() => io.disconnect());
  }
  on(document, 'visibilitychange', sync);
  cleanups.push(onReducedMotionChange((r) => { s.reduced = r; if (r) s.ripples.length = 0; sync(); }));

  // ---------- ponteiro, toque, scroll e giroscópio ----------
  const local = (e) => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  const ripple = (e) => {
    if (s.reduced) return;
    const p = local(e);
    s.ripples.push({ x: p.x, y: p.y, t0: s.t });
    if (s.ripples.length > MAX_RIPPLES) s.ripples.shift();
  };
  if (fine) {
    on(window, 'pointermove', (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const p = local(e); s.light.tx = p.x; s.light.ty = p.y; s.light.active = true;
    }, { passive: true });
    on(hero, 'pointerdown', (e) => { if (e.button === 0) ripple(e); });
  } else {
    // no touch, a onda sai no toque sem arrasto (o arrasto vira pointercancel)
    on(hero, 'pointerup', (e) => { if (e.isPrimary) ripple(e); });
    const onScroll = () => {
      const b = hero.getBoundingClientRect();
      s.scroll = clamp01(-b.top / Math.max(1, b.height));
    };
    on(window, 'scroll', onScroll, { passive: true }); onScroll();
    const DOE = window.DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission !== 'function') {
      on(window, 'deviceorientation', (e) => {
        if (e.gamma == null || e.beta == null) return;
        s.tilt.tx = Math.max(-1, Math.min(1, e.gamma / 30));
        s.tilt.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      }, { passive: true });
    }
  }

  if (renderer.onLost) renderer.onLost(sync);
  sync();

  return {
    setReveal(v) { s.reveal = v; if (!raf) invalidate(); },
    setScrollOut(v) { s.out = clamp01(v); if (!raf) invalidate(); },
    destroy() {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      if (pending) cancelAnimationFrame(pending);
      raf = pending = 0;
      cleanups.forEach((fn) => fn());
      renderer.destroy();
      hero.classList.remove('is-live');
    },
  };
}

/* =========================================================================
   Saída no scroll (spec 6.2 / revisão 14.2): as informações da hero saem da tela
   ========================================================================= */
// [seletor, dx, dy] em frações da viewport para v = 1; cada peça com velocidade e direção próprias.
const OUT_PARTS = [
  ['.hero-coords--start', -0.1, -0.25],
  ['.hero-coords--end', 0.1, -0.25],
  ['.hero-role .status', -0.4, -0.18],
  ['.hero-role__text', -0.3, -0.1],
  ['.hero-name .line:not(.line--2)', -0.12, -0.32],
  ['.hero-name .line--2', 0.08, -0.26],
  ['.hero-index', 0.6, 0],
  ['.scroll-hint', 0, 0.2],
];

/**
 * Desloca as peças da hero para fora conforme v (0 → 1). Usa a propriedade `translate`, que não
 * briga com o `transform` da entrada. Nada fica oculto: em v = 0 os estilos inline somem.
 */
export function heroScrollOut(heroEl, v) {
  if (!heroEl) return;
  const k = clamp01(v), W = window.innerWidth, H = window.innerHeight;
  for (const [sel, fx, fy] of OUT_PARTS) {
    heroEl.querySelectorAll(sel).forEach((el) => {
      el.style.translate = k > 0 ? `${(fx * k * W).toFixed(1)}px ${(fy * k * H).toFixed(1)}px` : '';
    });
  }
}

/**
 * Motor provisório da saída: scroll passivo, um cálculo por quadro. A Task 8 troca por ScrollTrigger
 * (chamando heroScrollOut e field.setScrollOut) e usa a função devolvida para desligar este.
 */
export function bindHeroScroll(heroEl, field, { isReduced = () => false } = {}) {
  if (!heroEl) return () => {};
  let ticking = 0;
  const update = () => {
    ticking = 0;
    const b = heroEl.getBoundingClientRect();
    const v = isReduced() ? 0 : clamp01(-b.top / Math.max(1, b.height));
    heroScrollOut(heroEl, v);
    field?.setScrollOut(v);
  };
  const onScroll = () => { if (!ticking) ticking = requestAnimationFrame(update); };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  const offReduced = onReducedMotionChange(onScroll);
  update();
  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    offReduced();
    if (ticking) cancelAnimationFrame(ticking);
    heroScrollOut(heroEl, 0);
  };
}

// Caixa do selo + apresentação em px CSS relativos à hero (offsets ignoram o translate da saída no scroll).
function textBox(hero) {
  const role = hero.querySelector('.hero-role');
  if (!role || !role.offsetHeight) return [0, 0, 0, 0];
  let x = 0, y = 0;
  for (let el = role; el && el !== hero; el = el.offsetParent) { x += el.offsetLeft; y += el.offsetTop; }
  const pad = 8;
  return [x - pad, y - pad, x + role.offsetWidth + pad, y + role.offsetHeight + pad];
}

/* =========================================================================
   WebGL
   ========================================================================= */
function createGL(canvas, s) {
  if (NO_WEBGL) return null;
  const attrs = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false };
  let gl = null;
  canvas.dataset.glTried = '1';
  try { gl = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs); } catch { gl = null; }
  if (!gl) { delete canvas.dataset.glTried; return null; }

  let prog = null, loc = {}, buf = null;
  const ripples = new Float32Array(MAX_RIPPLES * 3);
  const r = { lost: false, onLostCb: null };

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      console.warn('[hero] shader:', gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }
  function setup() {
    const vs = compile(gl.VERTEX_SHADER, VERTEX_SRC), fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SRC);
    if (!vs || !fs) return false;
    prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, 'aPos');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);  // triângulo que cobre a tela
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    loc = {};
    for (const name of UNIFORMS) loc[name] = gl.getUniformLocation(prog, name === 'uRipples' ? 'uRipples[0]' : name);
    return true;
  }
  if (!setup()) {
    const ext = gl.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();
    return null;
  }

  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  function onLost(e) { e.preventDefault(); r.lost = true; if (r.onLostCb) r.onLostCb(); }
  function onRestored() { r.lost = !setup(); if (!r.lost) { r.resize(s); } if (r.onLostCb) r.onLostCb(); }

  r.onLost = (cb) => { r.onLostCb = cb; };
  r.resize = (st) => {
    canvas.width = Math.round(st.W * st.dpr);
    canvas.height = Math.round(st.H * st.dpr);
    if (!r.lost) gl.viewport(0, 0, canvas.width, canvas.height);
  };
  r.draw = (st) => {
    if (r.lost) return;
    ripples.fill(-1);
    for (let i = 0; i < st.ripples.length; i++) {
      const rp = st.ripples[i];
      ripples[i * 3] = rp.x; ripples[i * 3 + 1] = rp.y; ripples[i * 3 + 2] = rp.t0;
    }
    // dpr efetivo: o canvas arredonda para pixels inteiros
    gl.uniform3f(loc.uRes, st.W, st.H, canvas.width / st.W);
    gl.uniform1f(loc.uTime, st.t);
    gl.uniform2f(loc.uMouse, st.light.x, st.light.y);
    gl.uniform2f(loc.uLamp, 1, 1);
    gl.uniform1f(loc.uGap, st.gap);
    gl.uniform1f(loc.uWide, st.W / st.H > 1.1 ? 1 : 0);
    gl.uniform1f(loc.uReveal, st.reveal);
    gl.uniform1f(loc.uOut, st.out);
    gl.uniform3fv(loc.uRipples, ripples);
    gl.uniform4f(loc.uText, st.text[0], st.text[1], st.text[2], st.text[3]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  r.destroy = () => {
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.removeEventListener('webglcontextrestored', onRestored);
    if (!r.lost) { gl.deleteBuffer(buf); gl.deleteProgram(prog); }
  };
  return r;
}

// Um canvas que já entregou um contexto WebGL não aceita um 2D: troca por um clone.
function swapCanvas(canvas) {
  const fresh = canvas.cloneNode(false);
  delete fresh.dataset.glTried;
  canvas.replaceWith(fresh);
  return fresh;
}

/* =========================================================================
   Reserva 2D: a função de quadro do protótipo, com a rede 40% mais aberta
   ========================================================================= */
// Chapas fora de registro do 2D: cor e deslocamento em frações de off (= gap · .38).
const PLATES_2D = [['rgba(0,200,255,.85)', 1, 0.35], ['rgba(255,45,150,.85)', -0.8, -0.5]];

function create2D(canvas, s) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  let dots = [], gap = 12;
  const r = { lost: false };

  r.resize = (st) => {
    canvas.width = Math.round(st.W * st.dpr);
    canvas.height = Math.round(st.H * st.dpr);
    ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
    gap = st.gap * 1.4;
    const ca = Math.SQRT1_2, sa = Math.SQRT1_2, n = Math.ceil(Math.hypot(st.W, st.H) / gap) + 2;
    dots = [];
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const gx = i * gap, gy = j * gap, x = st.W / 2 + gx * ca - gy * sa, y = st.H / 2 + gx * sa + gy * ca;
      if (x < -gap || x > st.W + gap || y < -gap || y > st.H + gap) continue;
      dots.push({ x, y, r: 0, c: 0 });
    }
  };

  r.draw = (st, snap) => {
    const { W, H, t } = st, L = st.light, wide = W / H > 1.1;
    ctx.fillStyle = '#06070A'; ctx.fillRect(0, 0, W, H);
    const maxR = gap * 0.62, sweep = (t * 0.06) % 1.6 - 0.3, sg = Math.min(W, H) * 0.11;
    const kr = snap ? 1 : 0.22, kc = snap ? 1 : 0.15, tb = st.text;
    for (const d of dots) {
      const u = d.x / W, v = d.y / H;
      const wx = u + 0.07 * Math.sin(v * 5.3 + t * 0.31) + 0.03 * Math.sin(v * 13.1 - t * 0.5);
      const wy = v + 0.07 * Math.sin(u * 4.7 - t * 0.26) + 0.03 * Math.cos(u * 11.3 + t * 0.42);
      const w1 = Math.sin(wx * 6.4 + t * 0.38) * Math.sin(wy * 4.6 - t * 0.29);
      const w2 = Math.sin((wx * 0.8 + wy) * 8.7 - t * 0.55);
      const w3 = Math.sin((wx - wy * 0.6) * 15.0 + t * 0.7);
      const val = 0.5 + 0.36 * w1 + 0.12 * w2 + 0.05 * w3;
      let lum = Math.pow(clamp01(val), 3.4) * 0.62;
      const sd = (u * 0.8 + v * 0.45) - sweep * 1.4;
      lum += 0.18 * Math.exp(-sd * sd * 80) * lum * 2.2;
      const edge = sm(0.55, 0.8, val) * 0.25;
      const clear = sm(0.2, 0.62, u) * (1 - 0.7 * sm(0.55, 1, v) * sm(0.6, 0.15, u)) * sm(0.04, 0.25, v);
      const bn = (v - 0.24) / 0.09;
      const clearN = sm(0.02, 0.2, v) * (1 - 0.85 * Math.exp(-bn * bn)) * (1 - 0.8 * sm(0.62, 0.8, v));
      lum *= wide ? 0.03 + 0.97 * clear : 0.05 + 0.95 * clearN;
      const cdx = d.x - L.x, cdy = d.y - L.y, cd2 = cdx * cdx + cdy * cdy;
      const lamp = Math.exp(-cd2 / (2 * sg * sg));
      lum += lamp * 0.42 * (wide ? 0.35 + 0.65 * clear : 1);
      lum *= 1 - 0.92 * Math.exp(-cd2 / 512);
      if (tb[2] > tb[0]) {
        const bx = Math.max(tb[0] - d.x, d.x - tb[2], 0), by = Math.max(tb[1] - d.y, d.y - tb[3], 0);
        lum *= 1 - 0.98 * (1 - sm(0, 56, Math.hypot(bx, by)));
      }
      for (let ri = 0; ri < st.ripples.length; ri++) {
        const rp = st.ripples[ri];
        const age = t - rp.t0, dd = Math.hypot(d.x - rp.x, d.y - rp.y) - age * 620;
        lum += Math.exp(-dd * dd / 900) * (1 - age / RIPPLE_LIFE) * 0.7;
      }
      lum *= sm(st.reveal, st.reveal - 0.25, 1 - u + v * 0.2);
      lum *= 1 - st.out;
      d.r += (maxR * Math.sqrt(clamp01(lum)) - d.r) * kr;
      d.c += (clamp01(edge * 0.6 + lamp) - d.c) * kc;
    }
    // ponto cinza (#B3B4B8); a lâmpada clareia até o papel com um brilho radial por cima
    ctx.fillStyle = '#B3B4B8';
    ctx.beginPath();
    for (const d of dots) { if (d.r < 0.3) continue; ctx.moveTo(d.x + d.r, d.y); ctx.arc(d.x, d.y, d.r, 0, 6.2832); }
    ctx.fill();
    ctx.save();
    ctx.clip();
    const glow = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, sg * 2);
    glow.addColorStop(0, 'rgba(238,235,228,1)'); glow.addColorStop(1, 'rgba(238,235,228,0)');
    ctx.fillStyle = glow; ctx.fillRect(L.x - sg * 2, L.y - sg * 2, sg * 4, sg * 4);
    ctx.restore();
    ctx.globalCompositeOperation = 'screen';
    const off = gap * 0.38;
    for (let pi = 0; pi < PLATES_2D.length; pi++) {
      const pl = PLATES_2D[pi], col = pl[0], ox = off * pl[1], oy = off * pl[2];
      ctx.fillStyle = col; ctx.beginPath();
      for (const d of dots) {
        if (d.c < 0.06 || d.r < 0.4) continue;
        const rr = d.r * Math.min(1, d.c * 1.2), x = d.x + ox * d.c, y = d.y + oy * d.c;
        ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, 6.2832);
      }
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  };
  r.destroy = () => { dots = []; };
  return r;
}
