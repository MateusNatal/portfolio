# Redesign do portfólio — documento de design

Data: 09/12/2026 · Repositório: `MateusNatal/portifolio` (GitHub Pages, branch `main`, raiz) · Site: https://mateusnatal.github.io/portifolio/

Marcações: **[decidido]** = escolhido pelo Mateus na conversa. **[decisão do Claude]** = proposta minha, que o Mateus pode corrigir.

## 1. Intenção

O portfólio atual parece um template: barra lateral, títulos sublinhados e grades de cards iguais. O objetivo é transformá-lo numa experiência com identidade própria, com qualidade de estúdio premiado (referências do Awwwards): movimento em toda a navegação, interações memoráveis e os projetos como protagonistas.

O público é duplo **[decidido]**: clientes de design gráfico, que precisam ver o trabalho, e recrutadores/empresas de desenvolvimento, que avaliam a execução técnica. O próprio site serve de prova técnica. O design gráfico aparece pelas imagens dos projetos.

## 2. Objetivos, não objetivos e antiobjetivos

**Objetivos**
- Identidade visual reconhecível, nascida da área do Mateus: a **gráfica** (retícula, marcas de registro e corte, ciano/magenta fora de registro) encontrando o **código** (pixel, grade, tipografia mono).
- Hero de impacto, com entrada cinematográfica curta.
- Motion intencional ao longo de todo o scroll, com velocidades, curvas e intensidades variadas.
- Projetos em destaque, com imagens grandes.
- Funcionar muito bem no celular, com composições próprias e não apenas encolhidas.

**Não objetivos**
- Criar conteúdo: nenhum projeto, cliente, métrica, ferramenta ou link novo. Os projetos não têm `tools` nem `links` cadastrados, então esses blocos só aparecem se o dado existir.
- Migrar para framework ou criar etapa de build.

**Antiobjetivos** (fracasso mesmo que funcione)
- Site colorido demais, poluído, ou com o mesmo efeito em todos os elementos.
- Scroll "sequestrado" ou travado: a rolagem tem que continuar natural.
- Entrada lenta que atrasa o acesso ao conteúdo.
- Texto ilegível sobre efeitos.
- Site pesado ou travando no celular.

## 3. Restrições

- **Hospedagem:** GitHub Pages, publicado a partir de `main` / raiz, sem build. Todos os caminhos são relativos (o site fica em `/portifolio/`).
- **Fluxo Git:** a pasta local foi ligada ao repositório (`git init` + `origin` + reset para `origin/main`, sem alterar arquivos). Os commits saem com a identidade Git já configurada (Mateus Natal), push para o mesmo repositório, sem criar repositório novo e sem colaborador novo.
- **Idiomas:** PT/EN continuam. O `i18n.js` troca texto por dicionário (texto PT exato → EN), então todo texto novo ou reescrito precisa de entrada nova no dicionário `EN`. Conteúdo montado por JS usa `I18N.t()` e os campos `en` de `PROJECTS`.
- **Acessibilidade:** respeitar `prefers-reduced-motion`; contraste AA; navegação completa por teclado; foco visível; `dialog` acessível no estudo de caso.
- **Sem CLS:** imagens com `width`/`height`, fontes com `display=swap` e fallback métrico.

## 4. Abordagens consideradas

1. **Site estático + GSAP/ScrollTrigger + WebGL leve (escolhida) [decidido].** HTML, CSS e JS puros com bibliotecas locais em `assets/vendor`. Mantém a publicação do Pages como está e mostra domínio técnico sem framework.
2. **Vite ou React (R3F) com build no GitHub Actions.** Descartada: muda o modo de publicação do Pages, cria uma etapa de build e reescreve tudo para ganhar pouco num site de uma página.
3. **Só CSS e JS, sem bibliotecas.** Descartada: entrega mal o storytelling de scroll pedido.

## 5. Direção de arte [decidido nos mockups]

**Conceito: "Retícula".** A retícula de meio-tom, os pontos que formam toda imagem impressa, vira a linguagem visual do site: um campo vivo de pontos que respira, reage ao cursor e serve de transição entre os estados. As marcas de registro e de corte aparecem como acabamento.

O caminho até aqui: a hero "Prisma", em vidro 3D, foi testada em três versões e descartada pelo Mateus. Entre três alternativas (Retícula, Tinta e Relevo), ele escolheu a Retícula. Depois preferiu a versão **sem** a esfera central, só com o campo.

### 5.1 Paleta [decidido]
| Token | Valor | Uso |
|---|---|---|
| `--ink` (Tinta) | `#06070A` | fundo |
| `--graphite` (Grafite) | `#101216` | superfícies e seções alternadas |
| `--paper` (Papel) | `#EEEBE4` | texto, retícula, botão principal, seção invertida |
| `--mist` (Névoa) | `#8C909B` | texto secundário e rótulos (AA em texto ≥ 14 px sobre Tinta) |
| `--line` | Papel a 12% | divisórias e contornos |
| `--cyan` | `#00C8FF` | só "fora de registro" e foco |
| `--magenta` | `#FF2D96` | só "fora de registro" |
| `--ok` | `#9BFF8A` | só o ponto de "disponível" |

Ciano e magenta nunca aparecem como cor de bloco. **Só tema escuro [decisão do Claude]:** a identidade é construída sobre Tinta, então o botão de tema claro sai.

### 5.2 Tipografia [decidido]
- **Geist**, 800 nos títulos, entrelinha ~.85, tracking −6%. Títulos de seção a 120–180 px no desktop. Texto corrido em Geist 400, 16–18 px, entrelinha 1,6.
- **Instrument Serif itálico:** uma palavra ou letra por título, como acento editorial (o "N" de Natal). Também é o estado de hover dos nomes no índice de projetos.
- **Geist Mono:** números, categorias, índices, coordenadas e rótulos.
- Fontes via Google Fonts com `preconnect` e `display=swap`.

### 5.3 Superfícies [decidido]
Cada superfície tem um papel; o vidro não vai em tudo.
- **Grafite:** plana, para seções e cards de conteúdo.
- **Vidro** (blur 18–22 px, borda iluminada, reflexo no topo): só em elementos que flutuam sobre movimento — índice da hero, menu aberto, estudo de caso.
- **Marca de corte:** contorno fino com cantos de corte, para habilidades, trajetória e dados.
- **Papel invertido:** momentos de destaque, como a seção de contato.

Ruído de impressão sutil (grão em SVG) sobre o site todo.

### 5.4 Cursor [decidido]
Só em desktop com ponteiro fino (`(hover: hover) and (pointer: fine)`). No touch, a interação é a nativa.
- **Forma:** marca de registro (⊕), com cruz e círculo, desenhada em `mix-blend-mode: difference`: inverte o que está embaixo e fica visível sobre qualquer fundo.
- **Anel:** um anel acompanha com atraso.
- **Sobre algo clicável:** vira um círculo cheio de 92 px que inverte o conteúdo, com rótulo contextual ("Ver", "Abrir", "Copiar").
- **Ao clicar:** o círculo central se contrai.
- **Na hero:** a retícula abre um vão limpo sob o cursor.
- **Botões e ícones:** efeito magnético discreto.

## 6. Estrutura e composição das seções

Nova ordem **[decisão do Claude]**: os projetos sobem para logo depois da apresentação, para os dois públicos verem o trabalho cedo.

`Entrada → Hero → Sobre → Projetos (destaques + índice) → Habilidades → Trajetória → Serviços → Contato → Rodapé`

### 6.0 Navegação [decisão do Claude]
- A barra lateral sai. Entra uma barra superior fina: "mn." à esquerda; links com número de seção (01–07) no centro; à direita, o botão de idioma.
- Ela some ao rolar para baixo e volta ao rolar para cima.
- No celular, um botão abre um menu de tela cheia em vidro, com links grandes que se revelam em sequência e fecha com Esc.
- No topo, uma barra de progresso fina, de 1 px, cor Papel.
- O link `skip-link` continua.

### 6.1 Entrada [decidido no protótipo]
- Contador "MN 000→100" com uma barra de 1 px, por no máximo ~0,8 s.
- Em seguida o campo de retícula nasce numa onda diagonal, o nome sobe linha a linha e o índice de vidro desliza para dentro.
- Só aparece na primeira visita da sessão (`sessionStorage`). Pode ser pulada com clique ou tecla.
- O conteúdo HTML já está no DOM desde o início (bom para SEO e leitores de tela).
- Com `prefers-reduced-motion`, não há contador: aparece direto.

### 6.2 Hero [decidido — protótipo `hero-reticula-v3`]
- **Campo de retícula** a 45°, com a área de cada ponto proporcional à "luz".
- **Ondas orgânicas:** distorção de domínio, sem repetição aparente.
- **Faixa de luz:** de tempos em tempos, uma faixa atravessa o campo na diagonal.
- **Cursor como lanterna:** perto dele, o ciano e o magenta saem de registro.
- **Clique:** dispara uma onda.
- **Área do texto limpa:** a retícula recua atrás do texto, também no celular.
- **Conteúdo (o atual):**
  - Selo "Disponível para freelance · BH".
  - Apresentação: "Designer gráfico & desenvolvedor web. Transformo ideias em identidades visuais, experiências digitais e soluções funcionais."
  - Nome monumental "Mateus / *N*atal".
  - Índice de vidro com as contagens reais por categoria.
  - Coordenadas de BH e "Portfólio · 2026".
  - Marcas de corte nos cantos e o indicador "Role".
- **Implementação [decisão do Claude]:** shader WebGL de tela cheia, com WebGL puro e sem Three.js, já que um único shader de fragmento não justifica a biblioteca.
  - Os pontos são calculados na GPU.
  - Resolução limitada (DPR ≤ 1,5).
  - Pausa quando sai da tela (IntersectionObserver) ou quando a aba fica oculta.
  - Sem WebGL, usa um canvas 2D com menos pontos. Com movimento reduzido, fica um quadro estático.
- **Celular:** grade maior. A "luz" segue o scroll e, se houver permissão, o giroscópio. O toque dispara a onda.
- **Saída no scroll:** o campo perde densidade, o nome sobe mais devagar que o resto (parallax) e o índice sai pela direita.

### 6.3 Sobre [decisão do Claude]
- Composição assimétrica: um manifesto grande em tipografia cinética, com a frase "Acredito que a tecnologia deve servir à arte e que o design deve guiar a função…". As palavras acendem conforme o scroll.
- A foto (`sobre-foto.jpg`) aparece da retícula para a foto ao entrar na tela.
- Os dados atuais (cidade, aniversário, formação, freelance, e-mail, WhatsApp e GitHub) viram uma ficha técnica com marcas de corte e rótulos mono.
- Os textos atuais são mantidos.

### 6.4 Projetos [decidido: A + B]
- **Título:** "Proje*tos*" monumental.
- **A — Destaques editoriais:** os 6 projetos com `data-featured` (Gabriel Marques, Analytica, Haras Conceição, Placa de obra, Convite de casamento, Amendo'Ká).
  - Grade de 12 colunas assimétrica, com proporções e alturas diferentes.
  - Número, título e categoria em cada projeto.
  - Parallax leve na imagem dentro da moldura.
  - Revelação por `clip-path` e retícula → foto.
  - Hover com zoom suave, mais o cursor "Ver".
- **B — Índice tipográfico:** todos os 12 projetos, com número, nome grande, categoria e seta.
  - Filtros por categoria com contagem: Todos 12, Identidade 4, Impressos 3, Placas 2, Produtos 2, Embalagens 2, Web 2. Os filtros e categorias atuais ficam.
  - No hover, o nome vira itálico serifado, os outros apagam, e uma prévia da imagem segue o cursor com inércia e se revela da retícula para a foto.
  - No celular, cada linha ganha uma miniatura.
- **Estudo de caso:** continua o `<dialog>` atual, agora em tela cheia e em vidro.
  - Galeria com scroll-snap nativo e botões, sem Swiper **[decisão do Claude]**.
  - Projeto anterior/próximo.
  - Os campos opcionais de `PROJECTS` aparecem só quando preenchidos.
  - `portfolio-details.html?p=…` continua funcionando com o novo visual (links diretos e SEO).
- **O carrossel "Destaques" (Swiper) sai** **[decisão do Claude]**: ele é substituído pela parte A.

### 6.5 Habilidades [decisão do Claude]
- As três especialidades atuais viram três linhas grandes e expansíveis: Design gráfico e branding / Desenvolvimento web / Automação e dados.
- Ao abrir (hover no desktop, toque no celular), cada linha mostra as ferramentas atuais em "chips", as competências atuais e o "onde aparece".
- O "onde aparece" é um link que leva ao índice de projetos já filtrado: Design → Identidade; Web → Web. Automação e dados não tem categoria própria, então ali fica só o texto.

### 6.6 Trajetória [decisão do Claude]
Experiência (Rei das Canecas BH 2024–2026; Criativa Digital BH 2019–2022) e formação (UNIAMÉRICA, SENAC Finanças, SENAC Design), com os textos atuais.
- Linha do tempo vertical.
- A linha se desenha com o progresso do scroll.
- Os anos aparecem grandes em mono e ficam fixos (sticky) enquanto o item correspondente passa.
- No desktop são duas trilhas lado a lado: Experiência e Formação.
- Os números já presentes no currículo (40%, 20%, 30%, 50 pedidos/semana) ficam como estão, sem números novos.
- Sem fixar a página: o scroll continua livre.

### 6.7 Serviços [decisão do Claude]
- Os 4 serviços atuais viram linhas numeradas grandes.
- No hover, a descrição e os chips se revelam e aparece o ícone em retícula.
- No celular, as linhas ficam sempre abertas.

### 6.8 Contato [decisão do Claude]
- Seção invertida, com fundo Papel e texto Tinta.
- "Vamos *conversar*" gigante, com letras que se deslocam em parallax com o scroll.
- Dois botões grandes e magnéticos: WhatsApp e e-mail.
- Um botão "copiar e-mail" com aviso de confirmação.
- As redes atuais (Instagram, GitHub, LinkedIn e Spotify) em linha.
- **O mapa do Google sai** **[decisão do Claude]**: ele pesa (iframe) e não acrescenta nada para quem quer falar com você. Fica "Belo Horizonte, MG" com o link "Abrir no Google Maps".

### 6.9 Rodapé [decisão do Claude]
- "mn." monumental, cortado na base da tela.
- Hora local de BH ao vivo, as coordenadas, os links de redes e "Voltar ao topo" magnético.
- © com ano automático.
- Faixa de texto em rolagem infinita com as áreas (Identidade · Impressos · Web · Automação), com velocidade ligada ao scroll.

## 7. Linguagem de movimento

- **Curvas:** `expo.out` (cubic-bezier .16,1,.3,1) para entradas, `power3.inOut` para transições e `sine.inOut` para movimentos contínuos.
- **Durações:** micro 0,25–0,4 s · entradas 0,9–1,4 s · contínuos 6–20 s. Escalonamento de 0,04 a 0,14 s, variando por seção.
- **Vinculado ao scroll (ScrollTrigger com scrub):** parallax em camadas com velocidades diferentes, escala e rotação leves nas imagens, palavras do manifesto acendendo, linha do tempo se desenhando, faixa de texto do rodapé, saída da hero e barra de progresso.
- **Contínuo:** campo de retícula, grão, ponto "disponível" pulsando e faixa de luz da hero.
- **Microinterações:**
  - Botões magnéticos.
  - Sombra "fora de registro" do botão principal (ciano e magenta deslocados), que se alinha no hover.
  - Links sublinhados que entram da esquerda e saem pela direita.
  - Cards com zoom suave.
  - Cursor contextual.
- **Tipografia cinética:** títulos divididos em linhas, palavras ou letras (divisão própria, sem SplitText pago) e revelados por máscara. Nomes do índice passam para itálico.
- **Transição entre seções:** o título de cada seção entra com uma varredura de retícula (máscara de pontos que cresce) antes do texto aparecer.
- **Movimento reduzido:** sem scrub, parallax, contador ou animação contínua. A hero fica estática e as entradas viram um fade curto.

## 8. Tecnologia [decisão do Claude, dentro da abordagem 1]

- **GSAP 3 + ScrollTrigger** (gratuitos), versões fixas em `assets/vendor/gsap/`.
- **Lenis** para suavizar o scroll, em `assets/vendor/lenis/`. Só no desktop com ponteiro fino e sem movimento reduzido; no touch, o scroll é o nativo. Fica integrado ao ScrollTrigger.
- **WebGL puro** no shader da hero. Sem Three.js.
- **Saem:** Bootstrap, Bootstrap Icons (os ícones viram SVG inline, só os usados), Swiper, Typed.js e as pastas de `vendor` que sobraram do template sem uso: aos, boxicons, glightbox, isotope, php-email-form, purecounter e waypoints.
- **JS em módulos** (`type="module"`, compatível com o Pages):
  - `assets/js/app.js` (inicialização)
  - `hero.js`
  - `cursor.js`
  - `motion.js`
  - `projects.js` (dados `PROJECTS`, índice, filtros, estudo de caso e página de detalhes; a lógica de `site.js` sai daqui)
  - `nav.js`
  - `i18n.js` (mantido e atualizado)
- **CSS:** `assets/css/main.css`, com tokens, base e seções, substitui `style.css` e `custom.css`.
- **Imagens:** conversão única para WebP em duas larguras (~800 e ~1600 px), com `<picture>` e JPG de reserva. Tudo com `loading="lazy"` e `decoding="async"`, menos acima da dobra, e com `width`/`height`. Os arquivos gerados vão para o repositório. As imagens sem uso (`foto1.jpg`, `profile-img.png`, `hero-bg.jpg`, `contato-foto.jpg`) saem só se nenhuma página as referenciar.
- **Metadados:** metas Open Graph e Twitter, `theme-color` Tinta, favicon atual.

## 9. Performance e responsividade

- **Metas (Lighthouse, celular):** Desempenho ≥ 85, Acessibilidade ≥ 95, Boas práticas ≥ 95, SEO ≥ 95. CLS < 0,05. Hero visível em < 1,5 s numa conexão boa.
- **Shader:** pausa fora da tela; DPR ≤ 1,5; grade maior no celular.
- **Pontos de quebra:**
  - ≤ 600: composição própria — nome em 2 linhas a ~22vw, índice da hero vira uma linha de contagens, projetos em coluna única com proporções alternadas.
  - 601–1024: tablet.
  - ≥ 1025: desktop.
  - ≥ 1600: largura máxima e tipografia limitada por `clamp`.
- **Touch:** sem cursor. O hover do índice vira miniatura. Habilidades e serviços abrem por toque.

## 10. Testes e publicação

- **Sem build, lint ou testes no projeto hoje.** Validações que vou rodar:
  - `html-validate` via `npx` nas duas páginas.
  - Verificador de links e caminhos locais (script Node que confere se todo `src`/`href` relativo existe).
  - Lighthouse via `npx` (celular e desktop).
- **Navegador:** testes em 375, 768, 1280 e 1920 px. Conferir navegação, menu, idioma PT/EN, filtros, estudo de caso (teclado, Esc, foco), `portfolio-details.html?p=…` para os 12 projetos, movimento reduzido e ausência de erros no console.
- **Publicação:** trabalho num branch `redesign` com commits por etapa. No fim, merge em `main` e push para `origin`. Depois, conferir a URL publicada.
- **Limite honesto:** o navegador de prévia desta sessão roda WebGL muito devagar, então a fluidez final precisa ser confirmada pelo Mateus no navegador dele.

## 11. Decisões de construção já fechadas (revisão do construtor)

- **IDs de seção mantidos** (`#hero`, `#about`, `#portfolio`, `#skills`, `#resume`, `#services`, `#contact`), para não quebrar links antigos.
- **Índice de vidro da hero clicável:** cada linha rola até o índice de projetos com o filtro daquela categoria.
- **`portfolio-details.html`:** usa a mesma barra superior. O "voltar" leva a `index.html#portfolio`.
- **Subtítulo digitado ("Trabalho com design gráfico / front-end / back-end / interfaces web") sai** junto com o Typed.js. A apresentação fixa da hero diz o mesmo de forma mais clara.
- **`profile-img.jpg`** deixa de aparecer na página, porque a barra lateral sai, e passa a ser a imagem do Open Graph.
- **Conversão de imagens:** script Python (Pillow, já instalado) em `tools/otimizar-imagens.py`. Ele fica no repositório para reuso ao adicionar projetos, e o README passa a explicar o uso.
- **Pasta `docs/`:** como o Pages publica a raiz, os documentos e protótipos ficam acessíveis por URL. Não há nada sensível neles.
- **README:** atualizado com a nova estrutura, as tecnologias e o passo a passo de "Adicionando um projeto".

## 12. Fica para quem constrói decidir

Valores exatos de easing e duração dentro das faixas acima; posição fina de cada card na grade editorial; textos de interface curtos que ainda não existem (como "Copiar e-mail", "E-mail copiado", "Projeto anterior/próximo") e as traduções EN deles; nomes internos de classes e arquivos menores.

## 13. Referências

Protótipos aprovados, copiados para `docs/superpowers/prototypes/`: `hero-reticula.html` (hero, entrada e cursor) e `sistema-e-projetos.html` (paleta, tipografia, superfícies e projetos A + B). São a referência visual. O código final é reescrito, não copiado.

## 14. Revisões pedidas pelo Mateus depois de ver as Tarefas 5–6 [decidido]

1. **Formação:** a ficha técnica deixa "Bacharelado em andamento" e passa a "Formação acadêmica", com três itens: Tecnólogo em Análise e Desenvolvimento de Sistemas — Concluído; Técnico em Design — Concluído; Técnico em Finanças — Concluído. A trajetória acompanha: o tecnólogo da UNIAMÉRICA aparece como concluído.
2. **Hero:**
   - A retícula fica mais cinza e mais suave, para o texto branco se destacar.
   - O "N" usa só as cores da paleta: Papel, Ciano e Magenta.
   - Selo e apresentação ficam mais legíveis sobre qualquer fundo.
   - Selo: "Disponível para freelance e vaga fixa".
   - Ao rolar, as informações da hero saem da tela.
3. **Favicon "mn."** e uma imagem quadrada "mn." com fundo, para foto de perfil.
4. **Hover nos textos:** onde o texto muda no hover (índice de projetos, habilidades, serviços, redes), a troca vira uma animação de "digitação": apaga as letras antigas e escreve as novas, de forma fluida. Funciona com teclado e respeita o movimento reduzido.
5. **Habilidades:** nova área "Inteligência artificial", com experiência em Claude, ChatGPT, Gemini e Tripo. Inclui prototipagem rápida, geração de modelos (3D), criação de skills e fluxos com IA, e textos mais ricos.
6. **Redimensionamento suave:** ao mudar o tamanho da janela, o layout transita com suavidade, com tipografia e espaçamentos fluidos (`clamp`) em vez de saltos entre pontos de quebra.
7. **Experiência profissional:** os textos ficam com menos números e porcentagens. São reescritos de forma qualitativa, sem afirmações novas.
8. **Projetos:** a seção ganha um visual mais rico e organizado, com mais vidro, no estilo do índice da hero, e sem elementos "jogados".
9. **E-mail:** passa a ser `mateusnataldesign@gmail.com` em todo o site.
10. **Índice da hero:** cada linha leva a um lugar diferente. Rola até o índice de projetos com aquela categoria filtrada e destacada, e o endereço ganha um hash próprio (`#projetos-identidade` etc.).
