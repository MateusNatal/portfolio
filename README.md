# Portfólio pessoal – Mateus Natal

Site de portfólio com meus trabalhos em design gráfico, identidade visual, produtos personalizados e desenvolvimento web. Apresenta minha trajetória profissional, habilidades, serviços e formas de contato.

## Objetivo

Reunir em um só lugar os meus trabalhos e informações profissionais, facilitando o contato de clientes, empresas e recrutadores.

## Seções

- **Início**: nome em tipografia grande, com o N desenhado em contorno, campo de retícula em WebGL e índice das categorias.
- **Sobre**: resumo profissional e dados de contato.
- **Portfólio**: cinco destaques e o índice completo dos projetos, com filtros por categoria e estudo de caso de cada projeto (em janela ou em página própria).
- **Habilidades**: ferramentas e competências agrupadas por especialidade, em painéis que abrem e fecham.
- **Currículo**: resumo, experiência profissional e formação.
- **Serviços**: design gráfico e impressos, identidade visual, desenvolvimento de sites e aplicações e automações.
- **Contato**: WhatsApp e e-mail em destaque, redes sociais e localização em Belo Horizonte, seguidos do rodapé com a faixa animada e o relógio de Brasília.

## Funcionalidades

- Entrada curta na primeira visita e rolagem suave (Lenis), com animações ligadas ao scroll (GSAP e ScrollTrigger) e revelação de títulos linha a linha.
- Cursor próprio no computador, com rótulo sobre os elementos clicáveis.
- Barra superior que some ao descer e volta ao subir, com barra de progresso da leitura.
- Português e inglês: o botão de idioma fica na barra superior e a escolha fica salva no navegador.
- Estudo de caso em janela com galeria de imagens, navegação por teclado e foco gerenciado. Também acessível em página própria (`portfolio-details.html?p=...`).
- Imagens responsivas em WebP (800, 1600 e 2400 px) com JPG de reserva.
- Miniatura de compartilhamento (Open Graph) com a marca mn.
- Respeita a preferência de movimento reduzido do sistema: sem animações contínuas e sem rolagem suave.

## Tecnologias

- HTML5, CSS3 e JavaScript em módulos ES, sem framework
- [GSAP](https://gsap.com/) com ScrollTrigger e SplitText
- [Lenis](https://lenis.darkroom.engineering/) (rolagem suave)
- WebGL 1 no campo de retícula da hero (com alternativa em canvas 2D)
- Fontes Google: Geist, Geist Mono e Instrument Serif

Não há etapa de build: o site é estático e roda diretamente nos arquivos. O Node.js só é usado para os testes e as checagens.

## Estrutura do projeto

```
index.html                  Página principal (inclui a janela do estudo de caso)
portfolio-details.html      Página de detalhes dos projetos (preenchida por JavaScript)
assets/
  css/main.css              Todo o visual do site
  js/app.js                 Inicialização: carrega os demais módulos
  js/lib/projects-data.js   Dados dos projetos (PROJECTS), ordem (ORDER), destaques (FEATURED) e categorias
  js/case-study.js          HTML e comportamento do estudo de caso
  js/details.js             Página de detalhes
  js/i18n.js                Idioma: dicionário português → inglês e troca de idioma
  js/hero*.js, intro.js, motion*.js, nav.js, cursor.js, projects.js, ...   Hero, entrada, movimento, navegação, cursor e índice
  img/                      Foto de perfil, miniatura de compartilhamento e favicon
  img/portfolio/            Imagens dos projetos (X.jpg e X-800/-1600/-2400.webp)
  vendor/                   Bibliotecas de terceiros (GSAP e Lenis em uso)
tools/
  check-paths.mjs           Confere se todos os caminhos do HTML existem
  check-i18n.mjs            Confere se todo texto visível tem tradução
  check-images.mjs          Confere as variantes das imagens e barra artes ampliadas além do limite
  pranchas/boards.py        Gera as pranchas dos projetos gráficos a partir dos originais
  otimizar-imagens.py       Gera as variantes WebP a partir de um JPG
tests/                      Testes (node --test)
```

Os arquivos `js/main.js`, `js/site.js`, `css/style.css`, `css/custom.css` e as demais pastas de `vendor/` são da versão anterior do site e não são mais carregados.

## Como executar localmente

Pré-requisitos: um navegador moderno e, para servir a pasta, Node.js ou Python. Os módulos ES não carregam abrindo o `index.html` direto do disco, então use um servidor local:

```bash
# na pasta do projeto
npx serve .
# ou, se tiver Python instalado
python -m http.server 8000
```

Depois acesse `http://localhost:3000` (serve) ou `http://localhost:8000` (Python).

## Testes e checagens

```bash
npm install
npm test          # testes unitários
npm run check     # caminhos, traduções, imagens e validação do HTML
```

## Imagens dos projetos

Cada imagem `X` existe como `X.jpg` (reserva, 1600 px) e `X-800.webp`, `X-1600.webp` e `X-2400.webp` (qualidade 88).

- Nos projetos gráficos, as pranchas são geradas por `tools/pranchas/boards.py` a partir dos arquivos originais, com uma única reamostragem por tamanho. O script também atualiza `tools/pranchas/manifesto.json` com a escala de cada arte.
- Use sempre o original de maior resolução disponível. O `npm run check` falha quando falta uma variante ou quando uma arte é ampliada além do limite (até 1,8x na versão de 2400 px e sem ampliar na de 1600 px). As poucas exceções, com originais pequenos, estão listadas em `tools/check-images.mjs`.

## Adicionando um projeto

1. Gere as imagens em `assets/img/portfolio/` (veja a seção acima), com nomes descritivos em minúsculas e sem espaços, por exemplo `cliente-logo`.
2. Adicione uma entrada em `PROJECTS`, em `assets/js/lib/projects-data.js`, com a chave usada no parâmetro `?p=` e o objeto `en` (título, categoria, descrição e contribuição em inglês). Inclua a chave em `ORDER` e, se for destaque, em `FEATURED`.
3. Adicione um item `<li data-project="..." data-cat="...">` ao índice do portfólio em `index.html`, com a miniatura `-800.webp`. O `data-cat` usa as categorias `identidade`, `web`, `impressos`, `placas`, `produtos` ou `embalagens`.
4. Traduza os textos novos em `assets/js/i18n.js` e rode `npm test` e `npm run check`.

Campos de cada projeto em `PROJECTS`:

- **Obrigatórios:** `title`, `category`, `images` (lista de caminhos), `description` (contexto e objetivo) e `role` (minha contribuição).
- **Opcionais** (o bloco só aparece no estudo de caso quando preenchido): `problem` (problema ou necessidade), `solution` (conceito e solução), `process` (lista de etapas), `tools` (lista de ferramentas), `results` (resultado), `learnings` (aprendizados) e `links` (lista de `{ label, url }` para o projeto ou o código).

Preencha apenas informações verdadeiras. Campos ausentes simplesmente não são exibidos.

## Publicação no GitHub Pages

O GitHub Pages publica a pasta raiz da branch `main` (Settings → Pages → Deploy from a branch), sem processamento adicional. O arquivo `.nojekyll` desativa o Jekyll.

Para atualizar o site publicado:

```bash
npm test && npm run check
git push origin main
```

Após o `push`, aguarde alguns minutos e confira em https://mateusnatal.github.io/portifolio/.

Os caminhos usados no site são relativos (por exemplo, `assets/css/main.css`), então o site funciona tanto na raiz de um domínio quanto em um subcaminho do GitHub Pages.

## Contato

- E-mail: mateusnataldesign@gmail.com
- WhatsApp: +55 (31) 9 9507-6206
- Instagram: [@mateusdiasnatal](https://www.instagram.com/mateusdiasnatal/)
- GitHub: [github.com/MateusNatal](https://github.com/MateusNatal)
- LinkedIn: [linkedin.com/in/mateus-natal](https://www.linkedin.com/in/mateus-natal/)
- Spotify: [Mateus Natal](https://open.spotify.com/user/gl5842yqh6wpzvgr99jpq20lp)
