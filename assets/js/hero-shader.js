/**
 * Fontes GLSL (WebGL 1) do campo de retícula da hero.
 * Porta na GPU a função de quadro do protótipo docs/superpowers/prototypes/hero-reticula.html.
 * Tudo é calculado em pixels CSS (como no protótipo) e convertido para pixels do dispositivo
 * só no antisserrilhado. Um único passe: papel + ciano + magenta em "screen".
 */

export const VERTEX_SRC = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAGMENT_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec3 uRes;         // largura e altura em px CSS, dpr
uniform float uTime;       // relógio do campo (s), parado com movimento reduzido
uniform vec2 uMouse;       // posição suavizada da luz (px CSS, origem no topo)
uniform vec2 uLamp;        // x: força da lâmpada · y: força do vão sob o cursor
uniform float uGap;        // espaçamento da rede (px CSS)
uniform float uWide;       // 1 = paisagem (W/H > 1.1), 0 = retrato
uniform float uReveal;     // onda de nascimento, 0 → 1.5
uniform float uOut;        // saída no scroll, 0 → 1 (o campo perde densidade)
uniform vec3 uRipples[4];  // ondas de clique: x, y (px CSS), t0 (s; < 0 = vazia)
uniform vec4 uText;        // caixa do selo + apresentação (x0, y0, x1, y1 em px CSS): a retícula some atrás dela

const vec3 INK = vec3(0.0235, 0.0275, 0.0392);     // #06070A
const vec3 PAPER = vec3(0.933, 0.922, 0.894);      // #EEEBE4 (só na lâmpada)
const vec3 DOT = vec3(0.702, 0.706, 0.722);        // #B3B4B8: ponto cinza, mais suave que o texto branco
const vec3 CYAN = vec3(0.0, 0.784, 1.0);           // rgba(0,200,255,.85)
const vec3 MAGENTA = vec3(1.0, 0.176, 0.588);      // rgba(255,45,150,.85)
const float C45 = 0.70710678;

// smooth() do protótipo: aceita a > b (o smoothstep do GLSL não define esse caso)
float sm(float a, float b, float x) {
  float t = clamp((x - a) / (b - a), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

// rede girada a 45° em torno do centro, como build() do protótipo
vec2 toGrid(vec2 p) {
  vec2 q = p - 0.5 * uRes.xy;
  return vec2(q.x * C45 + q.y * C45, -q.x * C45 + q.y * C45);
}
vec2 toScreen(vec2 g) {
  return 0.5 * uRes.xy + vec2(g.x * C45 - g.y * C45, g.x * C45 + g.y * C45);
}

// Campo no centro da célula d. Devolve (raio em px CSS, fora de registro c, lâmpada).
vec3 field(vec2 d) {
  float t = uTime;
  float u = d.x / uRes.x, v = d.y / uRes.y;
  // ondas com distorção de domínio
  float wx = u + 0.07 * sin(v * 5.3 + t * 0.31) + 0.03 * sin(v * 13.1 - t * 0.5);
  float wy = v + 0.07 * sin(u * 4.7 - t * 0.26) + 0.03 * cos(u * 11.3 + t * 0.42);
  float w1 = sin(wx * 6.4 + t * 0.38) * sin(wy * 4.6 - t * 0.29);
  float w2 = sin((wx * 0.8 + wy) * 8.7 - t * 0.55);
  float w3 = sin((wx - wy * 0.6) * 15.0 + t * 0.7);
  float val = 0.5 + 0.36 * w1 + 0.12 * w2 + 0.05 * w3;
  float lum = pow(clamp(val, 0.0, 1.0), 3.4) * 0.62;
  // faixa de luz na diagonal
  float sweep = mod(t * 0.06, 1.6) - 0.3;
  float sd = (u * 0.8 + v * 0.45) - sweep * 1.4;
  lum += 0.18 * exp(-sd * sd * 80.0) * lum * 2.2;
  float edge = sm(0.55, 0.8, val) * 0.25;
  // o texto respira: zonas limpas (paisagem) e faixas limpas (retrato)
  float clear = sm(0.2, 0.62, u) * (1.0 - 0.7 * sm(0.55, 1.0, v) * sm(0.6, 0.15, u)) * sm(0.04, 0.25, v);
  float bn = (v - 0.24) / 0.09;
  float clearN = sm(0.02, 0.2, v) * (1.0 - 0.85 * exp(-bn * bn)) * (1.0 - 0.8 * sm(0.62, 0.8, v));
  lum *= mix(0.05 + 0.95 * clearN, 0.03 + 0.97 * clear, uWide);
  // lâmpada do cursor e vão limpo sob ele
  vec2 cdv = d - uMouse;
  float cd2 = dot(cdv, cdv);
  float sg = min(uRes.x, uRes.y) * 0.11;
  float lamp = exp(-cd2 / (2.0 * sg * sg)) * uLamp.x;
  lum += lamp * 0.42 * mix(1.0, 0.35 + 0.65 * clear, uWide);
  lum *= 1.0 - 0.92 * exp(-cd2 / 512.0) * uLamp.y;
  // legibilidade: atrás do selo e da apresentação a retícula some (borda suave de 56 px)
  if (uText.z > uText.x) {
    float bd = length(max(max(uText.xy - d, d - uText.zw), 0.0));
    lum *= 1.0 - 0.98 * (1.0 - sm(0.0, 56.0, bd));
  }
  // ondas de clique: anel a 620 px/s que some em 2,2 s
  for (int i = 0; i < 4; i++) {
    vec3 r = uRipples[i];
    float age = t - r.z;
    if (r.z >= 0.0 && age >= 0.0 && age < 2.2) {
      float dd = length(d - r.xy) - age * 620.0;
      lum += exp(-dd * dd / 900.0) * (1.0 - age / 2.2) * 0.7;
    }
  }
  // nascimento: onda diagonal da direita para a esquerda
  lum *= sm(uReveal, uReveal - 0.25, 1.0 - u + v * 0.2);
  lum *= 1.0 - uOut;
  float r = uGap * 0.62 * sqrt(clamp(lum, 0.0, 1.0));   // área ∝ luz
  float c = clamp(edge * 0.6 + lamp, 0.0, 1.0);         // fora de registro: borda + cursor
  return vec3(r, c, lamp);
}

// cobertura antisserrilhada (±0,75 px do dispositivo) do ponto de raio r a distância dist (px CSS)
float cover(float dist, float r, float minR) {
  if (r < minR) return 0.0;
  return 1.0 - smoothstep(r * uRes.z - 0.75, r * uRes.z + 0.75, dist * uRes.z);   // bordas em ordem (GLSL ES 1.00)
}

// camada deslocada (ciano ou magenta): acha a célula cujo ponto deslocado cobre p
float plate(vec2 p, vec2 off, float cGuess) {
  vec2 g = toGrid(p - off * cGuess);
  vec2 cell = floor(g / uGap + 0.5) * uGap;
  vec2 ctr = toScreen(cell);
  vec3 f = field(ctr);
  if (f.y < 0.06) return 0.0;
  float rr = f.x * min(1.0, f.y * 1.2);
  if (f.x < 0.4) return 0.0;
  return cover(length(p - (ctr + off * f.y)), rr, 0.0);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uRes.z - gl_FragCoord.y) / uRes.z;
  vec2 g = toGrid(p);
  vec2 cell = floor(g / uGap + 0.5) * uGap;
  vec2 ctr = toScreen(cell);
  vec3 f = field(ctr);

  // ponto cinza; perto da lâmpada ele clareia até o papel (o destaque continua sendo a luz)
  vec3 dotCol = mix(DOT, PAPER, clamp(f.z * 1.4, 0.0, 1.0));
  vec3 col = mix(INK, dotCol, cover(length(p - ctr), f.x, 0.3));

  // fora de registro: só onde há borda do volume ou lâmpada por perto
  if (f.y > 0.02) {
    float off = uGap * 0.38;
    float cy = plate(p, vec2(off, off * 0.35), f.y) * 0.85;
    float mg = plate(p, vec2(-off * 0.8, -off * 0.5), f.y) * 0.85;
    col += cy * (CYAN - col * CYAN);       // screen com alfa
    col += mg * (MAGENTA - col * MAGENTA);
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

/** Nomes dos uniforms que hero.js liga (e o teste confere no GLSL). */
export const UNIFORMS = ['uRes', 'uTime', 'uMouse', 'uLamp', 'uGap', 'uWide', 'uReveal', 'uOut', 'uRipples', 'uText'];
