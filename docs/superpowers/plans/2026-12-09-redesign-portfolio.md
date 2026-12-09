# Redesign do portfólio — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** reescrever o portfólio estático com a identidade "Retícula" (hero em shader de meio-tom, projetos editoriais + índice, motion com GSAP), sem perder conteúdo, links, PT/EN nem a publicação atual do GitHub Pages.

**Architecture:** o site continua estático, publicado de `main` / raiz e sem build. O conteúdo fica no HTML estático, para SEO e para funcionar sem JS. O JS entra como módulos ES (`type="module"`), em duas camadas:
- módulos de navegador, um por responsabilidade;
- funções puras em `assets/js/lib/`, testadas no Node.

GSAP, ScrollTrigger, SplitText e Lenis são arquivos locais em `assets/vendor/`, carregados como scripts clássicos com `defer` antes de `app.js`. O `i18n.js` continua clássico, expondo `window.I18N`.

**Tech Stack:** HTML, CSS (custom properties) e JS ES2020; GSAP 3.13+ (ScrollTrigger, SplitText); Lenis 1.x; WebGL 1; Python 3 + Pillow (imagens); Node 24 (`node --test`, `html-validate`, `node-html-parser`, Lighthouse via `npx`).

**Spec:** `docs/superpowers/specs/2026-12-09-redesign-portfolio-design.md`. Referência visual em `docs/superpowers/prototypes/hero-reticula.html` e `docs/superpowers/prototypes/sistema-e-projetos.html`.

## Global Constraints

- Sem conteúdo inventado: textos, projetos, números e links vêm só do `index.html`, `site.js` e `portfolio-details.html` atuais. Nenhum campo `tools`/`links` novo.
- Caminhos sempre relativos (o site vive em `/portifolio/`). Nenhum `/` absoluto em `src`/`href`.
- IDs de seção mantidos: `#hero`, `#about`, `#portfolio`, `#skills`, `#resume`, `#services`, `#contact`. Também ficam `#main` e o `skip-link`.
- Todo texto visível ou atributo (`alt`, `aria-label`, `title`) novo ou reescrito tem entrada no dicionário `EN` de `assets/js/i18n.js`.
- Tokens: `--ink #06070A`, `--graphite #101216`, `--paper #EEEBE4`, `--mist #8C909B`, `--line rgba(238,235,228,.12)`, `--cyan #00C8FF`, `--magenta #FF2D96`, `--ok #9BFF8A`. Ciano e magenta nunca como cor de bloco.
- Fontes: Geist (400/500/700/800), Geist Mono (400/500), Instrument Serif itálico, via Google Fonts com `preconnect` e `display=swap`.
- Curvas: `--e-out: cubic-bezier(.16,1,.3,1)` (expo.out), `power3.inOut`, `sine.inOut`. Micro 0,25–0,4 s; entradas 0,9–1,4 s.
- `prefers-reduced-motion: reduce` → sem scrub, parallax, Lenis, contador de entrada ou animação contínua; hero estática.
- Cursor e Lenis só em `(hover: hover) and (pointer: fine)`.
- Só tema escuro. O botão de tema e o `data-theme` saem.
- Commits pequenos, em português, com a identidade Git já configurada, terminando com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Trabalho no branch `redesign`; `main` só recebe o merge na Task 13.

## Review Focus

1. **JS que falha ou não carrega** (módulo bloqueado, vendor 404, WebGL indisponível): o conteúdo precisa ficar visível. Os estados ocultos de revelação só existem sob `html.js-motion`. Teste na Task 2 e verificação na Task 8.
2. **Troca de idioma depois de abrir conteúdo montado por JS** (estudo de caso aberto, filtro ativo com contagem, prévia do índice, aviso "E-mail copiado", relógio): tudo deve passar para EN sem recarregar. Teste na Task 4; verificação nas Tasks 9 e 11.
3. **`portfolio-details.html` com `?p=` inválido, vazio ou ausente:** mostra "Projeto não encontrado" com link para `index.html#portfolio`, sem erro no console. Teste de `resolveSlug` na Task 3; verificação na Task 10.
4. **Âncoras antigas e links do menu sob a barra fixa e o Lenis** (`index.html#resume` vindo de fora, clique em "Contato"): o título da seção não pode ficar escondido atrás da barra, e o foco vai para a seção. Verificação na Task 5.
5. **Usuário só de teclado no índice de projetos e no estudo de caso:** Tab passa pelos nomes, Enter abre, Esc fecha e o foco volta ao item de origem, com foco visível em ciano. Verificação na Task 9.

---

## Estrutura de arquivos

| Arquivo | Responsabilidade |
|---|---|
| `index.html` | Reescrito. Todas as seções com o conteúdo atual, na nova ordem |
| `portfolio-details.html` | Reescrito. Página do estudo de caso com o novo shell |
| `assets/css/main.css` | Tokens, base, componentes, seções e responsivo. Substitui `style.css` e `custom.css` |
| `assets/js/app.js` | Ponto de entrada do `index.html`. Detecta ambiente e chama os `init*` |
| `assets/js/details.js` | Ponto de entrada do `portfolio-details.html` |
| `assets/js/nav.js` | Barra superior, menu mobile, barra de progresso, âncoras |
| `assets/js/cursor.js` | Cursor de registro e botões magnéticos |
| `assets/js/intro.js` | Entrada "MN 000→100" |
| `assets/js/hero.js` | Shader de retícula (WebGL), reserva em canvas 2D, saída no scroll |
| `assets/js/motion.js` | Lenis, revelações, SplitText, parallax, linha do tempo, faixa de texto |
| `assets/js/projects.js` | Cards editoriais, índice, filtros, prévia que segue o cursor |
| `assets/js/case-study.js` | `<dialog>` do estudo de caso e HTML compartilhado com a página de detalhes |
| `assets/js/contact.js` | Copiar e-mail, relógio de BH, ano automático |
| `assets/js/lib/projects-data.js` | `PROJECTS` (movido do `site.js`, com o novo campo `cats`), `FEATURED`, `CATEGORIES`, `field()` |
| `assets/js/lib/util.js` | Funções puras testadas no Node |
| `assets/js/i18n.js` | Mantido; só ganha entradas novas no dicionário e `I18N.t` para conteúdo dinâmico |
| `assets/vendor/{gsap,lenis}/` + `assets/vendor/VERSIONS.md` | Bibliotecas locais com a versão registrada |
| `assets/img/portfolio/*.webp` | Geradas (`-800.webp`, `-1600.webp`) |
| `tools/otimizar-imagens.py` | Gera os WebP (reutilizável) |
| `tools/check-paths.mjs`, `tools/check-i18n.mjs` | Verificações de caminhos e de traduções |
| `tests/*.test.mjs` | Testes `node --test` |
| `package.json`, `.gitignore`, `.nojekyll` | Ferramentas de dev (sem build) e o Pages servindo os arquivos como estão |

**Saem (Task 12):** `assets/css/style.css`, `assets/css/custom.css`, `assets/js/main.js`, `assets/js/site.js` e as pastas `assets/vendor/{aos,bootstrap,bootstrap-icons,boxicons,glightbox,isotope-layout,php-email-form,purecounter,swiper,typed.js,waypoints}`. Também saem as imagens `foto1.jpg`, `profile-img.png`, `hero-bg.jpg` e `contato-foto.jpg`, se `check-paths` confirmar que nada as referencia.

---

### Task 1: Fundação — branch, ferramentas de verificação e bibliotecas

**Files:**
- Create: `package.json`, `.gitignore`, `.nojekyll`, `tools/check-paths.mjs`, `tests/check-paths.test.mjs`, `assets/vendor/gsap/{gsap.min.js,ScrollTrigger.min.js,SplitText.min.js}`, `assets/vendor/lenis/lenis.min.js`, `assets/vendor/VERSIONS.md`

**Interfaces:**
- Produces:
  - `npm test` → `node --test tests/`
  - `npm run check` → `node tools/check-paths.mjs && node tools/check-i18n.mjs && npx html-validate index.html portfolio-details.html`. O `check-i18n` passa a existir na Task 4; até lá, `check` roda só `check-paths`.
  - `export function findBrokenRefs(html: string, baseDir: string) -> string[]` em `tools/check-paths.mjs`. Retorna os `src`/`href`/`srcset`/`poster` relativos que não existem no disco. Ignora `http(s):`, `mailto:`, `tel:`, `#…` e `data:`, e remove `?query`/`#hash` antes de checar. Quando executado direto, checa `index.html` e `portfolio-details.html` e sai com código 1 se houver erro.

- [ ] **Step 1:** `git switch -c redesign`. Criar:
  - `.gitignore` com `node_modules/`.
  - `.nojekyll` vazio, para o Pages servir os arquivos como estão e não processar `docs/` com Jekyll.
  - `package.json` com `{"private":true,"type":"module","scripts":{...}}` e as devDependencies `html-validate` e `node-html-parser`.
  - Rodar `npm install`.
- [ ] **Step 2: Teste que falha** em `tests/check-paths.test.mjs`, usando uma pasta temporária com `a.jpg`:
  ```js
  assert.deepEqual(findBrokenRefs('<img src="a.jpg"><img src="b.jpg">', tmp), ['b.jpg']);
  assert.deepEqual(findBrokenRefs('<a href="https://x.com"></a><a href="#top"></a><a href="mailto:a@b.c"></a>', tmp), []);
  assert.deepEqual(findBrokenRefs('<link href="a.jpg?v=3"><img srcset="a.jpg 800w, c.webp 1600w">', tmp), ['c.webp']);
  assert.deepEqual(findBrokenRefs('<img src="/a.jpg">', tmp), ['/a.jpg']); // absoluto = erro
  ```
  `npm test` → FAIL (módulo não existe).
- [ ] **Step 3:** Implementar `findBrokenRefs` com `node-html-parser`. `npm test` → PASS. `node tools/check-paths.mjs` no site atual → sai 0.
- [ ] **Step 4:** Baixar com `npm pack gsap@^3.13 lenis@^1` numa pasta temporária da sessão, extrair e copiar os arquivos para `assets/vendor/` conforme a lista acima:
  - GSAP: `dist/gsap.min.js`, `dist/ScrollTrigger.min.js`, `dist/SplitText.min.js`
  - Lenis: `dist/lenis.min.js`

  Registrar as versões exatas e as licenças (GSAP: licença padrão gratuita; Lenis: MIT) em `VERSIONS.md`.
- [ ] **Step 5:** Commit: `Fundação do redesign: verificações de caminhos e bibliotecas locais`.

### Task 2: Imagens otimizadas

**Files:**
- Create: `tools/otimizar-imagens.py`, `tests/images.test.mjs`, `assets/img/portfolio/*-800.webp`, `*-1600.webp`, `assets/img/sobre-foto-800.webp`

**Interfaces:**
- Produces: para cada `X.jpg` em `assets/img/portfolio/`, os arquivos `X-800.webp` e `X-1600.webp` (qualidade 80, sem ampliar quando a original for menor; nesse caso, `-1600` recebe o tamanho original). O padrão de markup que as Tasks 6 e 9 usam é:
  ```html
  <picture><source type="image/webp" srcset="…/X-800.webp 800w, …/X-1600.webp 1600w" sizes="…"><img src="…/X.jpg" width=W height=H alt="…" loading="lazy" decoding="async"></picture>
  ```

- [ ] **Step 1: Teste que falha** em `tests/images.test.mjs`. Para cada `.jpg` em `assets/img/portfolio`, devem existir `-800.webp` e `-1600.webp`, cada um menor em bytes que o `.jpg`. Exceção: quando o `.jpg` já tem menos de 60 KB, basta existir. `npm test` → FAIL.
- [ ] **Step 2:** `python tools/otimizar-imagens.py [pasta ...]`. Sem argumentos, processa `assets/img/portfolio` e `assets/img/sobre-foto.jpg`. Pula arquivos cujo WebP já é mais novo que a fonte e imprime `largura×altura` de cada fonte, para preencher `width`/`height`. Rodar.
- [ ] **Step 3:** `npm test` → PASS.
- [ ] **Step 4:** Commit: `Gera versões WebP das imagens e script de otimização`.

### Task 3: Dados dos projetos e funções puras

**Files:**
- Create: `assets/js/lib/projects-data.js`, `assets/js/lib/util.js`, `tests/projects-data.test.mjs`, `tests/util.test.mjs`

**Interfaces:**
- Produces (`projects-data.js`):
  - `export const PROJECTS`: os 12 objetos copiados **literalmente** do `site.js` atual, cada um com o campo novo `cats: string[]`. Os valores de `cats` vêm do `data-cat` atual do `index.html`. Exemplo: `gabriel-marques → ["identidade","web"]`, `mix-economia → ["identidade"]`.
  - `export const FEATURED = ["gabriel-marques","analytica","haras-conceicao","placa-obra-floramar","convite-casamento-lilian","amendoka-embalagens"]`
  - `export const ORDER`: as 12 slugs na ordem atual do `index.html`.
  - `export const CATEGORIES = [{key:"identidade",label:"Identidade"},{key:"impressos",label:"Impressos"},{key:"placas",label:"Placas"},{key:"produtos",label:"Produtos"},{key:"embalagens",label:"Embalagens"},{key:"web",label:"Web"}]`
  - `export function field(project, name, lang: "pt"|"en") -> any`: mesma regra do `site.js` atual (usa `project.en[name]` quando `lang==="en"` e o campo existe).
- Produces (`util.js`):
  - `countByCategory(projects: {cats:string[]}[]) -> Record<string,number>`, com `"*"` = total
  - `wrapIndex(i: number, n: number) -> number`
  - `resolveSlug(search: string, projects: object) -> string|null`
  - `formatClock(date: Date, timeZone = "America/Sao_Paulo") -> "HH:MM"`
  - `shouldPlayIntro({seen: boolean, reducedMotion: boolean}) -> boolean`
  - `heroGap(width: number) -> number`

- [ ] **Step 1: Testes que falham:**
  ```js
  // projects-data.test.mjs
  assert.equal(Object.keys(PROJECTS).length, 12);
  assert.deepEqual([...ORDER].sort(), Object.keys(PROJECTS).sort());
  FEATURED.forEach(s => assert.ok(PROJECTS[s]));
  for (const p of Object.values(PROJECTS)) {
    assert.ok(p.cats.length && p.cats.every(c => CATEGORIES.some(k => k.key === c)));
    p.images.forEach(src => assert.ok(existsSync(src), src));
    assert.ok(!('tools' in p) && !('links' in p)); // não inventar
  }
  assert.equal(field(PROJECTS['gabriel-marques'], 'title', 'en'), 'Gabriel Marques English School');
  assert.equal(field(PROJECTS['mix-economia'], 'title', 'en'), 'Mix Economia');
  assert.deepEqual(countByCategory(Object.values(PROJECTS)),
    {'*':12, identidade:4, impressos:3, placas:2, produtos:2, embalagens:2, web:2});
  // util.test.mjs
  assert.equal(wrapIndex(-1, 12), 11); assert.equal(wrapIndex(12, 12), 0);
  assert.equal(resolveSlug('?p=analytica', PROJECTS), 'analytica');
  for (const s of ['', '?p=', '?p=nada', '?p=__proto__', '?p=constructor']) assert.equal(resolveSlug(s, PROJECTS), null);
  assert.equal(formatClock(new Date('2026-12-09T15:07:00Z')), '12:07');
  assert.equal(shouldPlayIntro({seen:false, reducedMotion:false}), true);
  assert.equal(shouldPlayIntro({seen:true, reducedMotion:false}), false);
  assert.equal(shouldPlayIntro({seen:false, reducedMotion:true}), false);
  assert.equal(heroGap(1440), 12.2); assert.equal(heroGap(3000), 14); assert.equal(heroGap(390), 10);
  ```
  As contagens por categoria acima precisam bater com o `data-cat` real. Se não baterem, o teste deve refletir os dados reais, e o mesmo vale para as contagens exibidas nos filtros.

  `npm test` → FAIL.
- [ ] **Step 2:** Implementar. `heroGap`: `width < 600 ? 10 : round1(clamp(width/118, 8, 14))`. `resolveSlug` usa `hasOwnProperty`. `npm test` → PASS.
- [ ] **Step 3:** Commit: `Move os dados dos projetos para módulo e adiciona funções utilitárias testadas`.

### Task 4: Verificação de traduções

**Files:**
- Create: `tools/check-i18n.mjs`, `tests/check-i18n.test.mjs`

**Interfaces:**
- Produces:
  - `export function missingTranslations(html: string, dict: Record<string,string>, allow: string[]) -> string[]`. Percorre os nós de texto visíveis (fora de `script`/`style`/`[lang="en"]`/`[translate="no"]`) e os atributos `alt`/`aria-label`/`title`. Aplica a mesma normalização de espaços que o `norm()` do `i18n.js` e retorna os textos sem entrada.
  - Os textos que não precisam de tradução ficam na allowlist `tools/i18n-allow.json`: nomes próprios, números, e-mail, `@mateusdiasnatal`, "mn.", siglas.
  - O `i18n.js` não muda para isso. O `check-i18n` lê o arquivo, extrai o literal `var EN = { … };` com regex e o avalia com `vm.runInNewContext("(" + literal + ")")`.

- [ ] **Step 1: Teste que falha:**
  ```js
  assert.deepEqual(missingTranslations('<p>Olá</p><p translate="no">mn.</p><img alt="Foto">', {'Olá':'Hi'}, []), ['Foto']);
  assert.deepEqual(missingTranslations('<p>  Olá\n  mundo </p>', {'Olá mundo':'Hello world'}, []), []);
  ```
  FAIL.
- [ ] **Step 2:** Implementar. Rodar contra o `index.html` atual: o resultado deve ser `[]`, ou só textos que já estão sem tradução hoje. Esses vão para a allowlist com um comentário no commit. PASS.
- [ ] **Step 3:** Incluir `check-i18n` em `npm run check`. Commit: `Verificação automática de traduções PT/EN`.

### Task 5: CSS base, shell e navegação

**Files:**
- Create: `assets/css/main.css`, `assets/js/app.js`, `assets/js/nav.js`, `assets/js/lib/env.js`, `tests/css.test.mjs`
- Modify: `index.html` (troca `<head>`, cabeçalho e rodapé de scripts; as seções ainda com o markup antigo dentro do novo `<main>`), `assets/js/i18n.js`

**Interfaces:**
- Produces:
  - `env.js`: `reducedMotion(): boolean`, `finePointer(): boolean`, `onReducedMotionChange(fn)`
  - `nav.js`: `export function initNav({lenis?: Lenis}) -> void`
  - Classes de estado no `<html>`, definidas por um script inline no `<head>`:
    - `js` sempre que houver JS;
    - `js-motion` quando houver JS e `!reducedMotion()`;
    - `is-touch` quando não houver ponteiro fino.
  - Markup do nav: `<header class="topbar" data-topbar>` com `.brand` ("mn."), `<nav aria-label="Seções do site">` com os links `01 Sobre · 02 Projetos · 03 Habilidades · 04 Trajetória · 05 Serviços · 06 Contato` (ordem da seção 6 do spec), o botão `[data-lang-toggle]` e o botão `.menu-toggle` (`aria-expanded`, `aria-controls="menu"`).
  - `<div class="progress" data-progress>`: barra de 1 px em `--paper`, escala X = progresso.

- [ ] **Step 1: Teste que falha** em `tests/css.test.mjs`, lendo o `main.css`:
  - todo seletor cuja regra contém `opacity:0` ou `visibility:hidden`/`clip-path` de revelação começa com `.js-motion ` ou é `[hidden]`, `.menu:not(.is-open)`, `.sr-only` ou `dialog:not([open])` (Review Focus 1);
  - existe `scroll-margin-top` em `section[id]`;
  - existe um bloco `@media (prefers-reduced-motion: reduce)`;
  - os oito tokens globais estão definidos em `:root` com os valores exatos.

  FAIL.
- [ ] **Step 2:** Escrever o `main.css`:
  - tokens, reset e tipografia (`clamp`), grão SVG em `body::after`;
  - estilos dos botões: principal com sombra fora de registro `3px 3px 0 var(--cyan), -3px -3px 0 var(--magenta)`, que volta a 0 no hover; vidro;
  - superfícies (grafite, vidro, marca de corte e papel), conforme o spec 5.3 e o protótipo `sistema-e-projetos.html`;
  - `:focus-visible { outline: 2px solid var(--cyan); outline-offset: 3px }`;
  - `section[id] { scroll-margin-top: 80px }`;
  - pontos de quebra 600, 1024 e 1600.
- [ ] **Step 3:** Implementar o `nav.js`:
  - a barra esconde ao rolar para baixo depois de 120 px e volta ao rolar para cima;
  - menu mobile em tela cheia (vidro), com Esc, foco preso, `inert` no `<main>` enquanto aberto e foco devolvido ao botão;
  - clique em âncora: com `lenis`, usa `lenis.scrollTo(target, {offset:-72})`; sem ele, o scroll nativo; depois, foco na seção com `tabindex=-1` (Review Focus 4);
  - barra de progresso.

  O `app.js` importa `initNav` e o chama. Adicionar as entradas EN novas no `i18n.js`.
- [ ] **Step 4:** `npm test && npm run check` → PASS. No navegador, em 1280 px e 375 px:
  - a barra some e volta;
  - o menu abre e fecha com Esc;
  - `index.html#resume` aberto direto mostra o título "Trajetória" abaixo da barra.
- [ ] **Step 5:** Commit: `Novo shell: tokens, tipografia, barra superior e menu`.

### Task 6: Seções em HTML (conteúdo real, nova composição, sem JS)

**Files:**
- Modify: `index.html`, `assets/css/main.css`, `assets/js/i18n.js`

**Interfaces:**
- Produces os ganchos de markup que as tarefas de JS usam (nomes exatos):
  - **Hero:**
    - `#hero` com `<canvas class="hero-canvas" aria-hidden="true">`;
    - `.hero-name` com duas linhas `.line` ("Mateus", "<em>N</em>atal"), selo `.status`, `.hero-role`, `.hero-index` em vidro com `a[data-filter-link="identidade"]` etc.;
    - `.hero-coords`, `.scroll-hint`, marcas de corte `.crop`.
  - `[data-split]`: títulos que recebem SplitText; o valor é `lines`, `words` ou `chars`.
  - `[data-reveal]`: blocos que entram com fade/translate.
  - `[data-reveal="halftone"]`: imagens que passam da retícula para a foto (máscara CSS `radial-gradient` animando `--dot`).
  - `[data-speed="0.8"]`: parallax.
  - **Sobre:** `.manifesto` com `[data-words]`, que acende palavra a palavra; ficha `.spec-sheet` com marcas de corte.
  - **Projetos:**
    - `.featured` com `article.feature[data-project][data-cat]` (os 6 de `FEATURED`), cada um com `<a href="portfolio-details.html?p=SLUG" data-project=SLUG>`;
    - `.project-index` com `[data-filters]` (botões `data-filter="*"|key`, `aria-pressed`, `<sup data-count>`);
    - `ol.index-list > li[data-project][data-cat]`, as 12 em `ORDER`, cada uma com `<a>` contendo `.n`, `.name`, `.cat`, `.arrow` e `<img class="thumb">` (miniatura só no touch);
    - `<div class="index-preview" aria-hidden="true"><img></div>`.
  - **Habilidades:** `.skills > details.skill` (nativo, abre por toque e teclado). Dentro, `.chips` e `a[data-filter-link]` quando houver categoria: Design → `identidade`; Web → `web`.
  - **Trajetória:** `.timeline[data-timeline]` com duas trilhas `.track` (Experiência, Formação) e `li.event` com `.year`, mais `<svg class="timeline-line"><path pathLength="1"></svg>`.
  - **Serviços:** `ol.services > li.service` com descrição e chips.
  - **Contato:** `#contact.invert` com `.contact-title` ("Vamos <em>conversar</em>"), `a.magnetic` WhatsApp/e-mail, `button[data-copy-email]`, `<p class="toast" role="status" aria-live="polite">`, redes e o link "Abrir no Google Maps" (mesma URL do mapa atual, como link e não iframe).
  - **Rodapé:** `.footer-mark` ("mn."), `[data-clock]`, `.marquee` com faixa duplicada (`aria-hidden` na cópia), `[data-year]`, `a.magnetic[href="#hero"]` "Voltar ao topo".
  - **Dialog:** `<dialog id="case-modal" aria-labelledby="case-title">` mantido.

- [ ] **Step 1:** Reescrever o markup de todas as seções na ordem `hero → about → portfolio → skills → resume → services → contact → footer`, com o texto copiado do `index.html` antigo, e o CSS de cada seção conforme o spec 6.2–6.9 e os protótipos.
  - Sai: subtítulo digitado, carrossel Swiper, iframe do mapa e botão de tema. Os ícones Bootstrap viram SVG inline.
  - Projetos usam o padrão `<picture>` da Task 2.
  - Hero: o layout de celular (≤ 600) segue o spec 9.
- [ ] **Step 2:** Adicionar ao `i18n.js` as traduções EN dos textos novos: rótulos, "Vamos conversar", "Copiar e-mail", "E-mail copiado", "Abrir no Google Maps", "Voltar ao topo", "Ver estudo", "Projeto anterior", "Próximo projeto", nomes das categorias etc.
- [ ] **Step 3:** `npm test && npm run check` → PASS, com zero caminhos quebrados, zero traduções faltando e `html-validate` limpo.
- [ ] **Step 4:** No navegador, **com JS desativado** (remover o `<script type=module>` temporariamente, ou usar uma aba sem JS), em 375, 768, 1280 e 1920 px: todo o conteúdo está legível, os links de projeto levam a `portfolio-details.html?p=…` e não há sobreposição nem rolagem horizontal (`document.documentElement.scrollWidth === innerWidth`).
- [ ] **Step 5:** Commit: `Reescreve as seções com a nova composição e o conteúdo atual`.

### Task 7: Hero — shader de retícula e entrada

**Files:**
- Create: `assets/js/hero.js`, `assets/js/intro.js`
- Modify: `assets/js/app.js`, `index.html` (overlay `.intro` com `.intro-count` e `.intro-bar`, `aria-hidden`), `assets/css/main.css`

**Interfaces:**
- Consumes: `heroGap`, `shouldPlayIntro` (Task 3); `reducedMotion`, `finePointer` (Task 5); `.hero-canvas` (Task 6).
- Produces:
  - `export function initHero(canvas: HTMLCanvasElement, {reduced: boolean}) -> {setReveal(v: number): void, setScrollOut(v: number): void, destroy(): void}`
  - `export function runIntro({onDone: () => void}) -> void`: grava `sessionStorage["mn-intro-seen"]="1"` e pode ser pulada com clique, Esc, Enter ou espaço.

- [ ] **Step 1:** Portar o campo do protótipo `docs/superpowers/prototypes/hero-reticula.html` (função de quadro) para um fragment shader WebGL 1 de tela cheia. O algoritmo, que o protótipo não deixa óbvio para GPU:
  1. Converter `gl_FragCoord` para a rede girada a 45° com espaçamento `uGap*dpr`, achar o centro da célula e calcular `lum` **no centro da célula**, com as mesmas fórmulas do protótipo: domínio distorcido `wx, wy`, ondas `w1..w3`, `pow(val, 3.4)*.62`, faixa de luz, máscaras `clear`/`clearN`, lâmpada `exp(-d²/2σ²)`, vão sob o cursor e até 4 ondas de clique em `uniform vec3 uRipples[4]` (x, y, t₀), e o nascimento pela onda `uReveal`.
  2. Raio `r = uGap*.62*sqrt(lum)`, desenhado com `smoothstep(r+.75, r-.75, dist)` para o antisserrilhado.
  3. Fora de registro: avaliar a cobertura também nos deslocamentos `±uGap*.38*c` (com `c = clamp(edge*.6 + lamp)`). Compor o papel `#EEEBE4` e somar ciano e magenta com blend "screen", tudo num único passe.

  Uniforms: `uRes`, `uTime`, `uMouse`, `uLamp`, `uGap`, `uWide`, `uReveal`, `uOut`, `uRipples`.
- [ ] **Step 2:** Comportamento do `initHero`:
  - DPR limitado a 1,5;
  - `IntersectionObserver` pausa o loop fora da tela, e `visibilitychange` pausa com a aba oculta;
  - `ResizeObserver` reajusta o canvas;
  - sem ponteiro fino, a "luz" segue o progresso do scroll e o toque dispara uma onda. O giroscópio entra **só** quando `DeviceOrientationEvent` não exige permissão; não pedir permissão;
  - sem WebGL, cair para o canvas 2D do protótipo com o `heroGap` +40%;
  - com `reduced`, desenha um quadro estático e para.
- [ ] **Step 3:** `runIntro`, do protótipo: contador até 100 em ≤ 0,8 s, barra de 1 px, depois `onDone`. O `app.js` chama `runIntro` só se `shouldPlayIntro(...)`. Em `onDone` (ou imediatamente, se não houver intro):
  - o reveal do shader de 0 a 1,5 em 1,8 s;
  - o nome linha a linha (`yPercent 110→0`, stagger .12, expo.out);
  - o índice de vidro desliza da direita.
- [ ] **Step 4:** Verificar no navegador em 1440×860 e 375×812:
  - a retícula aparece, a área do texto fica limpa e o cursor abre o vão;
  - o clique gera a onda;
  - `window.__heroFrames` (contador de debug só com `?debug`) para de subir quando a hero sai da tela;
  - a entrada roda só na primeira visita;
  - com `prefers-reduced-motion` emulado, não há intro e o quadro fica estático;
  - forçando `getContext` a retornar `null` (via `?nowebgl`, só para teste), a reserva 2D aparece;
  - console sem erros.
- [ ] **Step 5:** Commit: `Hero com shader de retícula em WebGL e entrada`.

### Task 8: Motion no scroll e cursor

**Files:**
- Create: `assets/js/motion.js`, `assets/js/cursor.js`
- Modify: `assets/js/app.js`, `assets/css/main.css`, `index.html` (scripts `defer` dos vendors)

**Interfaces:**
- Consumes: os ganchos `data-*` da Task 6; `initHero().setScrollOut` (Task 7); `initNav({lenis})` (Task 5).
- Produces:
  - `export function initMotion() -> {lenis: Lenis|null}`, que cria o Lenis (só com `finePointer() && !reducedMotion()`), liga ao `ScrollTrigger.update` e ao `gsap.ticker`, e registra tudo abaixo.
  - `export function initCursor() -> void`.
  - `export function magnetic(el: HTMLElement, strength = .35) -> void`.

- [ ] **Step 1:** `motion.js`, com as faixas do spec 7:
  - `[data-split]` → SplitText com máscara (`mask: "lines"`), entrando de `yPercent:110` com stagger entre .04 e .14 conforme o tipo;
  - `[data-reveal]` → `y:40, opacity:0` → 0/1;
  - `[data-reveal="halftone"]` → `--dot` de 0 a 1 com scrub;
  - `[data-speed]` → `yPercent` com scrub;
  - `.manifesto [data-words]` → opacidade .18→1 por palavra, com scrub;
  - `.timeline-line path` → `strokeDashoffset` 1→0 com scrub, e `.year` com `position: sticky` no CSS;
  - varredura de retícula no título de cada seção;
  - `.marquee` com `xPercent` contínuo, velocidade multiplicada pela velocidade do scroll (`ScrollTrigger` `getVelocity`) e limitada a 3×;
  - letras de "Vamos conversar" em parallax;
  - saída da hero (`setScrollOut`, nome `yPercent` -20, índice `x` +40%).

  Tudo dentro de `gsap.matchMedia()` com `(prefers-reduced-motion: no-preference)`. No ramo `reduce`, só fades de 0,3 s. Nenhum `pin`.
- [ ] **Step 2:** `cursor.js`, a partir do protótipo:
  - marca ⊕ em `mix-blend-mode: difference` e anel com atraso (lerp .18);
  - estado `.big` sobre `a, button, [data-cursor]`, com o rótulo vindo de `data-cursor` (`"Ver"`, `"Abrir"`, `"Copiar"`) traduzido por `I18N.t`;
  - estado `.down` ao clicar;
  - esconde ao sair da janela;
  - `magnetic()` aplicado em `.magnetic`, `.btn` e nos ícones de rede;
  - só roda quando `finePointer()`; caso contrário, não cria nada. `cursor: none` só sob `html.has-cursor`.
- [ ] **Step 3:** No navegador, em 1280 px:
  - os títulos se revelam e o manifesto acende ao rolar;
  - a linha do tempo se desenha;
  - o rodapé e a faixa reagem à velocidade;
  - o cursor fica visível sobre a hero, sobre a seção Papel invertida e sobre as imagens;
  - âncoras do menu com Lenis param abaixo da barra (Review Focus 4);
  - **Review Focus 1:** bloquear `assets/vendor/gsap/gsap.min.js` (renomear temporariamente) e recarregar. Todo o conteúdo deve continuar visível, porque o `app.js` só adiciona `js-motion` depois de confirmar `window.gsap`; caso contrário, remove a classe. Restaurar o arquivo.
  - Em 375 px: sem cursor, sem Lenis e com o scroll nativo.
- [ ] **Step 4:** `npm test && npm run check` → PASS. Commit: `Motion de scroll com GSAP e cursor de registro`.

### Task 9: Projetos — destaques, índice, filtros e estudo de caso

**Files:**
- Create: `assets/js/projects.js`, `assets/js/case-study.js`, `tests/case-study.test.mjs`
- Modify: `assets/js/app.js`, `assets/css/main.css`, `assets/js/i18n.js`

**Interfaces:**
- Consumes: `PROJECTS`, `ORDER`, `field`, `countByCategory`, `wrapIndex` (Task 3); markup da Task 6.
- Produces:
  - `case-study.js`:
    - `export function buildCaseHtml(slug: string, project, lang: "pt"|"en", t: (s: string) => string, mode: "modal"|"page") -> string`, que inclui os blocos opcionais (`process`, `tools`, `results`, `learnings`, `links` etc.) **só quando preenchidos**, escapando HTML como no `site.js` atual;
    - `export function initCaseDialog() -> {open(slug: string, trigger: HTMLElement): void}`.
  - `projects.js`: `export function initProjects({openCase}) -> {setFilter(key: string): void}`.

- [ ] **Step 1: Teste que falha:**
  ```js
  const html = buildCaseHtml('analytica', PROJECTS.analytica, 'en', s => s, 'modal');
  assert.match(html, /Visual identity · Web/);
  assert.doesNotMatch(html, /case-links|Ferramentas|Tools/); // sem campos vazios
  assert.match(buildCaseHtml('x', {...PROJECTS.analytica, title:'<b>'}, 'pt', s=>s, 'page'), /&lt;b&gt;/);
  ```
  FAIL → implementar `buildCaseHtml` → PASS.
- [ ] **Step 2:** `initCaseDialog`:
  - `<dialog>` em tela cheia, em vidro;
  - galeria com `scroll-snap-type: x mandatory`, botões anterior/próximo e as setas ←/→ do teclado;
  - contador "03 / 08";
  - imagens com o padrão `<picture>`;
  - "Projeto anterior / Próximo projeto" usa `wrapIndex` sobre `ORDER`;
  - abre com um clip-path de baixo para cima;
  - Esc e clique fora fecham, e o foco volta ao `trigger`;
  - `?p=` não muda na URL;
  - `I18N.onChange` re-renderiza o conteúdo aberto (Review Focus 2).
- [ ] **Step 3:** `initProjects`:
  - clique em `a[data-project]` (destaque ou índice) faz `preventDefault` e chama `openCase`. Com Ctrl/Cmd/botão do meio, segue o link normal;
  - filtros:
    - `aria-pressed` e contagens `<sup data-count>` preenchidas por `countByCategory`;
    - os itens fora do filtro recebem `hidden`, com fade/height simples via GSAP (sem o plugin Flip);
    - `a[data-filter-link]` (índice da hero e habilidades) rola até `.project-index` e chama `setFilter`;
  - índice, só com ponteiro fino:
    - hover ou foco no `li` acrescenta `.is-active` no item e `.has-active` na lista (os outros apagam, o nome vira itálico);
    - `.index-preview` segue o cursor com `gsap.quickTo` (duração .6, `power3`) e troca a imagem pela capa do projeto (`images[0]`, versão `-800.webp`), revelada da retícula para a foto;
    - no foco por teclado, a prévia se posiciona ao lado do item;
  - no touch, as `.thumb` ficam visíveis e não há prévia.
- [ ] **Step 4:** Verificar no navegador:
  - Tab percorre o índice e Enter abre o estudo de caso;
  - ←/→ trocam as imagens, Esc fecha e o foco volta (Review Focus 5);
  - com o estudo de caso aberto, trocar para EN traduz o conteúdo (Review Focus 2);
  - o filtro "Placas" mostra 2 itens e "Todos" mostra 12;
  - "Identidade visual" no índice da hero rola e filtra;
  - Ctrl+clique abre `portfolio-details.html?p=…` em nova aba;
  - 375 px: miniaturas visíveis e o estudo de caso usável no celular.
- [ ] **Step 5:** `npm test && npm run check` → PASS. Commit: `Projetos: destaques editoriais, índice com filtros e estudo de caso`.

### Task 10: Página de detalhes do projeto

**Files:**
- Create: `assets/js/details.js`
- Modify: `portfolio-details.html`

**Interfaces:**
- Consumes: `resolveSlug`, `PROJECTS`, `field` (Task 3); `buildCaseHtml(..., "page")` (Task 9); `initNav` (Task 5); `initCursor` (Task 8).

- [ ] **Step 1:** Reescrever o `portfolio-details.html` com o mesmo `<head>` (metas, fontes, `main.css`), a barra superior com "← Projetos" apontando para `index.html#portfolio`, um `<main id="main">` com `#case-content` e um rodapé curto. Sem Lenis e sem hero.
- [ ] **Step 2:** `details.js`:
  - `resolveSlug(location.search, PROJECTS)`;
  - com projeto: renderiza `buildCaseHtml` em modo `page`, define `document.title = title + " | Mateus Natal"` e a meta description;
  - com `null`: mostra "Projeto não encontrado" e o link "Ver todos os projetos" para `index.html#portfolio`;
  - re-renderiza em `I18N.onChange`.
- [ ] **Step 3:** Testar no navegador:
  - as 12 slugs (`?p=` de cada uma em `ORDER`) carregam com as imagens;
  - `?p=nada`, `?p=` e sem parâmetro mostram a mensagem;
  - console sem erros (Review Focus 3);
  - EN funciona;
  - `npm run check` → PASS.
- [ ] **Step 4:** Commit: `Página de detalhes do projeto no novo visual`.

### Task 11: Contato, rodapé e metadados

**Files:**
- Create: `assets/js/contact.js`
- Modify: `assets/js/app.js`, `index.html` (`<head>`), `portfolio-details.html` (`<head>`)

**Interfaces:**
- Consumes: `formatClock` (Task 3); `magnetic` (Task 8).
- Produces: `export function initContact() -> void`.

- [ ] **Step 1:** `initContact`:
  - `[data-copy-email]` → `navigator.clipboard.writeText` (com reserva via `execCommand` numa `textarea` oculta). A `.toast` mostra `I18N.t("E-mail copiado")` por 2,4 s; se falhar, mostra o próprio e-mail selecionável;
  - `[data-clock]` → `formatClock(new Date())` + " BRT", atualizado a cada 30 s;
  - `[data-year]` → ano atual.
- [ ] **Step 2:** Nas duas páginas:
  - metas Open Graph e Twitter (`og:title`, `og:description` com o texto atual da apresentação, `og:image` = URL absoluta `https://mateusnatal.github.io/portifolio/assets/img/profile-img.jpg`, `og:url`, `twitter:card=summary_large_image`);
  - `theme-color #06070A`;
  - o favicon atual;
  - o script inline do idioma no `<head>`, como já existe hoje.
- [ ] **Step 3:** Verificar:
  - copiar e-mail funciona e o aviso é anunciado;
  - o relógio mostra a hora de BH;
  - em EN, o aviso e os rótulos traduzem;
  - `npm test && npm run check` → PASS.
- [ ] **Step 4:** Commit: `Contato, rodapé e metadados de compartilhamento`.

### Task 12: Limpeza e documentação

**Files:**
- Delete: os arquivos e pastas listados em "Saem" acima
- Modify: `README.md`, `docs/superpowers/specs/2026-12-09-redesign-portfolio-design.md`

- [ ] **Step 1:** Apagar com `git rm -r`:
  - `style.css`, `custom.css`, `main.js`, `site.js`;
  - as 11 pastas de `assets/vendor`.

  Para cada imagem candidata a remoção (`foto1.jpg`, `profile-img.png`, `hero-bg.jpg`, `contato-foto.jpg`), rodar `git grep -n NOME -- . ':!docs'`. Só remover quando não houver resultado.
- [ ] **Step 2:** `npm test && npm run check` → PASS, com zero referências quebradas. Recarregar as duas páginas: console sem 404.
- [ ] **Step 3:** Reescrever o README:
  - estrutura nova e tecnologias;
  - como rodar localmente: `npx serve .` (módulos ES não funcionam via `file://`);
  - `npm test` / `npm run check`;
  - "Adicionando um projeto": entrada em `projects-data.js` com `cats`, rodar `python tools/otimizar-imagens.py`, adicionar o `li` no índice (e o `article`, se for destaque) e as traduções.

  No spec, atualizar a linha "divisão própria, sem SplitText pago" para "SplitText do GSAP (gratuito desde a 3.13)".
- [ ] **Step 4:** Commit: `Remove bibliotecas e estilos antigos e atualiza a documentação`.

### Task 13: Verificação final e publicação

**Files:** nenhum novo. Correções eventuais nos arquivos das tarefas anteriores.

- [ ] **Step 1:** Servir com `npx serve -l 5173 .` e rodar Lighthouse (`npx lighthouse http://localhost:5173/ --preset=desktop` e o mobile padrão), salvando os relatórios na pasta temporária da sessão.
  - Metas: Desempenho ≥ 85 (mobile), Acessibilidade ≥ 95, Boas práticas ≥ 95, SEO ≥ 95, CLS < 0,05.
  - Corrigir o que estiver abaixo e registrar os números.
- [ ] **Step 2:** Passada de navegador em 375, 768, 1280 e 1920 px, nas duas páginas e em PT e EN:
  - os cinco itens da Review Focus;
  - movimento reduzido emulado;
  - nenhuma rolagem horizontal;
  - console sem erros.

  Anotar o limite: a fluidez do WebGL precisa ser confirmada pelo Mateus no navegador dele.
- [ ] **Step 3:** `git switch main && git merge --no-ff redesign`. Rodar `npm test && npm run check` em `main`.
- [ ] **Step 4:** **Pedir confirmação explícita ao Mateus antes do push.** Depois: `git push origin main`, e também `git push origin redesign` para preservar o histórico do trabalho.
- [ ] **Step 5:** Conferir a publicação:
  - `gh api repos/MateusNatal/portifolio/pages/builds/latest --jq .status` até `built`;
  - abrir https://mateusnatal.github.io/portifolio/ e `…/portfolio-details.html?p=analytica` no navegador e checar que as páginas carregam, que os assets não dão 404 e que o console está limpo.
- [ ] **Step 6:** Relatório final: resumo das alterações, tecnologias, funcionalidades, testes e resultados (com os números do Lighthouse), confirmação do push (hash do commit) e o link do site.
