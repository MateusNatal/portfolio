/*
 * Dados dos projetos. A chave é o parâmetro ?p= usado nos links.
 * Campos: title, category, images, description, role, en (traduções), cats (filtros).
 * Não preencha campos com informações que não sejam verdadeiras.
 */
export const PROJECTS = {
  "marca-mn": {
    cats: ["identidade"],
    title: "Marca pessoal mn.",
    category: "Identidade visual · Marca pessoal",
    images: [
      "assets/img/portfolio/marca-mn-01.jpg",
      "assets/img/portfolio/marca-mn-02.jpg",
      "assets/img/portfolio/marca-mn-03.jpg",
      "assets/img/portfolio/marca-mn-04.jpg",
      "assets/img/portfolio/marca-mn-05.jpg",
      "assets/img/portfolio/marca-mn-06.jpg",
      "assets/img/portfolio/marca-mn-07.jpg",
      "assets/img/portfolio/marca-mn-08.jpg",
      "assets/img/portfolio/marca-mn-09.jpg"
    ],
    description: "“mn.” são as minhas iniciais, Mateus Natal. Criei a marca para representar quem eu sou como profissional: alguém que une o rigor do design gráfico à experimentação digital, com clareza e proximidade. A assinatura usa as letras minúsculas com um pequeno bloco ciano, um desenho compacto e direto que funciona em avatar, favicon e espaços reduzidos. O manual reúne posicionamento, atributos (precisa, contemporânea, experimental e confiável), grade de construção, versões para fundo escuro e claro, a paleta Tinta, Papel e as cores de registro, a tipografia Geist, Geist Mono e Instrument Serif, a retícula e as marcas de registro como linguagem gráfica, regras de uso e mockups.",
    role: "Criação do conceito, da assinatura e do manual de identidade visual: grade de construção, paleta, tipografia, linguagem gráfica, regras de aplicação e mockups.",
    en: {
      title: "Personal brand mn.",
      category: "Visual identity · Personal brand",
      description: "“mn.” are my initials, Mateus Natal. I created the brand to represent who I am as a professional: someone who combines the rigor of graphic design with digital experimentation, with clarity and approachability. The signature uses the lowercase letters with a small cyan block, a compact, direct mark that works as an avatar, favicon and in small spaces. The manual covers positioning, attributes (precise, contemporary, experimental and reliable), the construction grid, versions for dark and light backgrounds, the Ink, Paper and registration-color palette, the Geist, Geist Mono and Instrument Serif typefaces, halftone and registration marks as graphic language, usage rules and mockups.",
      role: "Concept, signature and visual identity manual: construction grid, palette, typography, graphic language, usage rules and mockups."
    }
  },
  "gabriel-marques": {
    cats: ["identidade","web"],
    title: "Gabriel Marques Escola de Inglês",
    category: "Identidade visual · Web · Produtos",
    images: [
      "assets/img/portfolio/gm-capa.jpg",
      "assets/img/portfolio/gm-manual-02.jpg",
      "assets/img/portfolio/gm-manual-03.jpg",
      "assets/img/portfolio/gm-manual-04.jpg",
      "assets/img/portfolio/gm-manual-05.jpg",
      "assets/img/portfolio/gm-manual-06.jpg",
      "assets/img/portfolio/gm-manual-07.jpg",
      "assets/img/portfolio/gm-manual-08.jpg",
      "assets/img/portfolio/gm-manual-09.jpg",
      "assets/img/portfolio/gm-site-inicial.jpg",
      "assets/img/portfolio/gm-sala-de-aula.jpg",
      "assets/img/portfolio/gm-manual-10.jpg"
    ],
    description: "Identidade visual da Gabriel Marques Escola de Inglês, com logotipo que combina as iniciais GM e a bandeira dos Estados Unidos, variações de cor e aplicações em site, uniformes, banner de curso e sala de aula.",
    role: "Criação da identidade visual e do logotipo, das variações de cor e das aplicações em site, uniformes, banner de curso e sala de aula.",
    en: {
      title: "Gabriel Marques English School",
      category: "Visual identity · Web · Products",
      description: "Visual identity for Gabriel Marques English School, with a logo that combines the initials GM and the United States flag, color variations and applications on the website, uniforms, course banner and classroom.",
      role: "Creation of the visual identity and logo, color variations and applications on the website, uniforms, course banner and classroom."
    }
  },
  "mix-economia": {
    cats: ["identidade"],
    title: "Mix Economia",
    category: "Identidade visual",
    images: [
      "assets/img/portfolio/mix-economia-capa.jpg",
      "assets/img/portfolio/mix-economia-logo-horizontal.jpg",
      "assets/img/portfolio/mix-economia-variacoes.jpg",
      "assets/img/portfolio/mix-economia-fachada.jpg",
      "assets/img/portfolio/mix-economia-loja.jpg",
      "assets/img/portfolio/mix-economia-carrinho.jpg",
      "assets/img/portfolio/mix-economia-atendente.jpg",
      "assets/img/portfolio/mix-economia-sacolas.jpg"
    ],
    description: "Identidade visual da Mix Economia, com logotipo de carrinho de compras e variações de cor, aplicado em fachada, loja, sacolas e uniforme.",
    role: "Desenvolvimento do logotipo com carrinho de compras, da paleta de cores e das variações, com aplicações em fachada, loja, sacolas e uniforme.",
    en: {
      category: "Visual identity",
      description: "Visual identity for Mix Economia, with a shopping cart logo and color variations, applied to the storefront, store, bags and uniform.",
      role: "Development of the shopping cart logo, color palette and variations, with applications on the storefront, store, bags and uniform."
    }
  },
  "analytica": {
    cats: ["identidade","web"],
    title: "Analytica",
    category: "Identidade visual · UI/UX · Web",
    images: [
      "assets/img/portfolio/analytica-logo-principal.jpg",
      "assets/img/portfolio/analytica-site-01-visao-geral.jpg",
      "assets/img/portfolio/analytica-site-02-inicio-vazio.jpg",
      "assets/img/portfolio/analytica-site-03-insights.jpg",
      "assets/img/portfolio/analytica-site-04-graficos.jpg",
      "assets/img/portfolio/analytica-site-05-campanhas.jpg",
      "assets/img/portfolio/analytica-site-06-tema-claro.jpg",
      "assets/img/portfolio/analytica-site-07-celular.jpg"
    ],
    description: "Projeto acadêmico, de extensão e de portfólio que ajuda pequenos empreendedores a entender as campanhas de marketing digital. A pessoa importa o relatório CSV do Meta Ads, do Google Ads ou do TikTok Ads e recebe indicadores explicados em linguagem simples, gráficos, observações automáticas e, com login, uma análise feita por IA. O projeto reúne a identidade visual (logotipo, paleta de cores e tipografia) e o produto publicado, com tema escuro e claro e layout para desktop, tablet e celular.",
    role: "Identidade visual, design da interface (UI/UX) e desenvolvimento do produto em React, TypeScript e Vite, com Supabase, Vercel Functions e a Gemini API.",
    tools: ["React", "TypeScript", "Vite", "Supabase", "Vercel", "Gemini API", "Recharts"],
    links: [
      { label: "projeto-analytica.vercel.app", url: "https://projeto-analytica.vercel.app" },
      { label: "GitHub", url: "https://github.com/MateusNatal/projeto-analytica" }
    ],
    en: {
      category: "Visual identity · UI/UX · Web",
      description: "An academic, community-extension and portfolio project that helps small business owners understand their digital marketing campaigns. They import the CSV report from Meta Ads, Google Ads or TikTok Ads and get indicators explained in plain language, charts, automatic observations and, when signed in, an AI analysis. The project brings together the visual identity (logo, color palette and typography) and the published product, with dark and light themes and layouts for desktop, tablet and mobile.",
      role: "Visual identity, interface design (UI/UX) and product development in React, TypeScript and Vite, with Supabase, Vercel Functions and the Gemini API."
    }
  },
  "mora": {
    cats: ["identidade", "embalagens"],
    title: "MORA Skincare Vegano",
    category: "Identidade visual · Embalagens · IA",
    images: [
      "assets/img/portfolio/mora-01-capa.jpg",
      "assets/img/portfolio/mora-02-conceito.jpg",
      "assets/img/portfolio/mora-03-atributos.jpg",
      "assets/img/portfolio/mora-04-paleta.jpg",
      "assets/img/portfolio/mora-05-tipografia.jpg",
      "assets/img/portfolio/mora-06-moodboard.jpg",
      "assets/img/portfolio/mora-07-kit-caixa.jpg",
      "assets/img/portfolio/mora-08-caixa-sacola.jpg",
      "assets/img/portfolio/mora-09-linha.jpg",
      "assets/img/portfolio/mora-10-celular.jpg",
      "assets/img/portfolio/mora-11-instagram.jpg",
      "assets/img/portfolio/mora-12-padroes.jpg",
      "assets/img/portfolio/mora-13-certificado.jpg"
    ],
    // cada imagem X também existe como X-full.webp (o original ou a composição em 3840 px, para a visualização ampliada)
    zoom: true,
    description: "MORA é uma marca fictícia de skincare vegano criada no workshop online IA no Design Gráfico: Transforme Projetos em Oportunidades, da EBAC, ministrado por Mayra Carvalho: 4 horas, em dois dias, sobre como usar inteligências artificiais no processo de branding. A proposta era construir uma marca inteira só com prompts, do nome à campanha de lançamento, tratando a IA como parceira criativa e não como atalho. O nome junta Moderno e Raro, e a marca promete revelar o que há de mais valioso em cada pessoa, com sofisticação, cuidado e autoestima.",
    role: "Direção criativa do projeto com IA: escrita e refinamento dos prompts, curadoria do moodboard, escolha do conceito, do logotipo, da paleta e da tipografia, seleção das imagens geradas e montagem da apresentação final.",
    problem: "O briefing pedia uma marca brasileira de skincare vegano para pessoas de 25 a 40 anos, urbanas e interessadas em bem-estar e consumo consciente, com lançamento de um sérum hidratante facial de 30 ml. Os entregáveis eram nome, conceito, moodboard, logotipo, paleta, tipografia, embalagem e fotografia publicitária, fugindo dos clichês do setor.",
    solution: "Um território quente e noturno, em vez do branco e verde comuns às marcas veganas: vinho profundo (#5B1F2A) com dourado suave (#C9A24A), creme natural (#F8E6D0) e verde botânico (#2E4D26). O logotipo une duas folhas em forma de coroa a uma serifa clássica; a Cormorant Garamond assina os títulos e a Montserrat os textos. A linguagem se completa com um padrão floral geométrico, embalagens em vinho e dourado e uma fotografia de luz âmbar, com pedra, água e folhagem.",
    process: [
      "Um master prompt colocou a IA no papel de diretor criativo, com etapas de imersão, pesquisa, plataforma de marca, rotas criativas, identidade, aplicações e crítica, e com a regra de não inventar dados nem soluções genéricas.",
      "Análise do briefing: desafio estratégico, desejos do público, oportunidades de diferenciação e clichês a evitar, separando fatos de hipóteses.",
      "Moodboard com referências de fotografia de cosméticos para definir luz, composição, materiais e paleta.",
      "Conceito, naming, logotipo, paleta e tipografia, refinados em várias rodadas de prompt.",
      "Aplicações geradas por IA: kit, caixas, sacola, anúncio e fotos de produto, com curadoria para manter a mesma linguagem em todas as peças.",
      "Apresentação final da marca montada no Photoshop.",
      "Simulação da campanha em uso: stories no celular, um carrossel do sérum para o Instagram e os padrões aplicados em caixa, lata, papel de presente e cartões, numa cena 3D."
    ],
    learnings: "A IA acelera muito a exploração, mas o resultado depende de quem dirige: prompts com papel, etapas e restrições claras rendem peças coerentes, e a curadoria é o que transforma imagens soltas em sistema. Olhando com distância crítica, a direção ficou mais próxima do luxo do que do premium acessível pedido no briefing, e o verde da paleta ainda aparece pouco nas peças; são os primeiros ajustes numa próxima versão.",
    links: [
      { label: "Declaração de participação · EBAC (PDF)", url: "assets/docs/mora-declaracao-participacao-ebac.pdf" }
    ],
    en: {
      title: "MORA Vegan Skincare",
      category: "Visual identity · Packaging · AI",
      description: "MORA is a fictional vegan skincare brand created in EBAC’s online workshop IA no Design Gráfico (AI in Graphic Design: Turn Projects into Opportunities), taught by Mayra Carvalho: 4 hours over two days on using artificial intelligence in the branding process. The goal was to build an entire brand with prompts alone, from the name to the launch campaign, treating AI as a creative partner rather than a shortcut. The name combines the Portuguese words Moderno (modern) and Raro (rare), and the brand promises to reveal what is most valuable in each person, with sophistication, care and self-esteem.",
      role: "Creative direction of an AI-driven project: writing and refining the prompts, curating the moodboard, choosing the concept, logo, palette and typography, selecting the generated images and putting together the final presentation.",
      problem: "The brief asked for a Brazilian vegan skincare brand for urban 25 to 40 year olds interested in well-being and conscious consumption, launching with a 30 ml hydrating facial serum. The deliverables were name, concept, moodboard, logo, palette, typography, packaging and advertising photography, steering clear of the category's clichés.",
      solution: "A warm, nocturnal territory instead of the white and green common to vegan brands: deep wine (#5B1F2A) with soft gold (#C9A24A), natural cream (#F8E6D0) and botanical green (#2E4D26). The logo pairs two leaves shaped like a crown with a classic serif; Cormorant Garamond sets the headlines and Montserrat the text. The language is completed by a geometric floral pattern, wine and gold packaging and amber-lit photography with stone, water and foliage.",
      process: [
        "A master prompt cast the AI as creative director, with stages for immersion, research, brand platform, creative routes, identity, applications and critique, and a rule against inventing data or settling for generic solutions.",
        "Brief analysis: strategic challenge, audience desires, opportunities to stand out and clichés to avoid, separating facts from hypotheses.",
        "A moodboard of cosmetics photography references to define light, composition, materials and palette.",
        "Concept, naming, logo, palette and typography, refined over several rounds of prompting.",
        "AI-generated applications: kit, boxes, shopping bag, ad and product shots, curated to keep the same language across every piece.",
        "Final brand presentation assembled in Photoshop.",
        "Campaign mockups in use: phone stories, an Instagram carousel for the serum and the patterns applied to a box, a tin, wrapping paper and cards in a 3D scene."
      ],
      learnings: "AI speeds up exploration enormously, but the result depends on who is directing: prompts with a clear role, stages and constraints produce coherent pieces, and curation is what turns loose images into a system. Looking back critically, the direction ended up closer to luxury than to the accessible premium the brief asked for, and the palette's green still shows up little in the pieces; those are the first adjustments for a next version."
    }
  },
  "pixbot": {
    cats: ["web"],
    title: "Pixbot",
    category: "Aplicativo desktop · UI/UX",
    images: [
      "assets/img/portfolio/pixbot-00-capa.jpg",
      "assets/img/portfolio/pixbot-01-painel.jpg",
      "assets/img/portfolio/pixbot-02-rotas.jpg",
      "assets/img/portfolio/pixbot-03-ciclo-de-caca.jpg",
      "assets/img/portfolio/pixbot-04-combo-revive.jpg",
      "assets/img/portfolio/pixbot-05-automacoes.jpg",
      "assets/img/portfolio/pixbot-06-criaturas.jpg",
      "assets/img/portfolio/pixbot-07-monitoramento.jpg",
      "assets/img/portfolio/pixbot-08-temas.jpg"
    ],
    description: "Projeto pessoal e experimental: um aplicativo desktop de automação que funciona integrado ao client de um jogo online do gênero PokéTibia. Foi criado para estudar interface, automação e a comunicação entre C# e C++, sem fins comerciais. A interface organiza o que o aplicativo faz em páginas por tarefa: um painel com o estado geral e a lista “O que fazer agora” com o que ainda falta configurar, rotas e waypoints, ciclo de caça, combo e revive, automações do personagem, criaturas, monitoramento e alertas, conexão com o jogo e overlay. Cada recurso tem um ícone de ajuda com a explicação completa, e a aparência pode ser trocada na hora entre vários temas.",
    role: "Design da interface e da experiência de uso (UI/UX) e desenvolvimento do aplicativo em C# e WPF, com um módulo nativo em C++.",
    tools: ["C#", "WPF", ".NET 8", "C++"],
    en: {
      category: "Desktop app · UI/UX",
      description: "A personal, experimental project: a desktop automation app that works integrated with the client of an online game in the PokéTibia genre. It was created to study interface design, automation and the communication between C# and C++, with no commercial purpose. The interface organizes what the app does into task pages: a dashboard with the overall status and a “What to do now” list of what is still missing, routes and waypoints, the hunting cycle, combo and revive, character automations, creatures, monitoring and alerts, game connection and overlay. Every feature has a help icon with the full explanation, and the look can be switched on the fly between several themes.",
      role: "Interface and user experience design (UI/UX) and development of the app in C# and WPF, with a native C++ module."
    }
  },
  "sintonia": {
    cats: ["web"],
    title: "Sintonia",
    category: "Web · Full stack",
    images: [
      "assets/img/portfolio/sintonia-00-capa.jpg",
      "assets/img/portfolio/sintonia-01-inicio.jpg",
      "assets/img/portfolio/sintonia-02-artista.jpg",
      "assets/img/portfolio/sintonia-03-busca.jpg",
      "assets/img/portfolio/sintonia-04-musica.jpg",
      "assets/img/portfolio/sintonia-05-curtidas.jpg",
      "assets/img/portfolio/sintonia-06-celular.jpg"
    ],
    description: "Player de música full stack, com fila de reprodução, busca e biblioteca. Começou como exercício da Jornada Full Stack, um clone do Spotify, e foi reescrito do zero com identidade visual própria. A música continua tocando enquanto a pessoa navega, a fila segue a ordem da lista tocada e a busca encontra artistas e músicas sem diferenciar acentos ou maiúsculas. As músicas curtidas ficam salvas no navegador, e as teclas de mídia e a tela de bloqueio do celular controlam o player. O layout se adapta ao computador, ao tablet e ao celular. Projeto de estudo, sem fins comerciais e sem ligação com o Spotify.",
    role: "Identidade visual, design da interface e desenvolvimento full stack: front-end em React e Vite, API em Node.js e Express com MongoDB, testes e integração contínua no GitHub Actions.",
    tools: ["React", "Vite", "Node.js", "Express", "MongoDB", "GitHub Actions"],
    links: [
      { label: "mateusnatal.github.io/projeto-spotify-jornada-full-stack", url: "https://mateusnatal.github.io/projeto-spotify-jornada-full-stack/" },
      { label: "GitHub", url: "https://github.com/MateusNatal/projeto-spotify-jornada-full-stack" }
    ],
    en: {
      category: "Web · Full stack",
      description: "A full stack music player with a play queue, search and a library. It started as an exercise from the Jornada Full Stack course, a Spotify clone, and was rewritten from scratch with its own visual identity. Music keeps playing while you browse, the queue follows the order of the list being played, and search finds artists and songs regardless of accents or capitalization. Liked songs are saved in the browser, and the media keys and the phone's lock screen control the player. The layout adapts to desktop, tablet and mobile. A study project, non-commercial and not affiliated with Spotify.",
      role: "Visual identity, interface design and full stack development: React and Vite front end, Node.js and Express API with MongoDB, tests and continuous integration on GitHub Actions."
    }
  },
  "ecotech": {
    cats: ["web"],
    title: "EcoTech",
    category: "Web · App educativo",
    images: [
      "assets/img/portfolio/ecotech-00-capa.jpg",
      "assets/img/portfolio/ecotech-01-inicio.jpg",
      "assets/img/portfolio/ecotech-02-jogos.jpg",
      "assets/img/portfolio/ecotech-03-jogos.jpg",
      "assets/img/portfolio/ecotech-04-jogos.jpg",
      "assets/img/portfolio/ecotech-05-aprender.jpg"
    ],
    description: "App educativo gamificado para crianças e adolescentes aprenderem a descartar o lixo eletrônico e a reciclar. Nasceu como projeto de extensão do curso de Análise e Desenvolvimento de Sistemas, alinhado aos ODS 4 e 13, e virou um app que roda no navegador do celular. Tem oito minigames (descarte correto, quiz, caça-palavras, quebra-cabeça, separação de resíduos com arrastar e soltar, jogo da memória, mito ou verdade e caminho da reciclagem), pontos com bônus por sequência de acertos, medalhas, ranking de alunos, turmas e escolas e a seção Você Sabia?, com textos curtos e fontes. Cada erro mostra uma explicação, sem tirar pontos, e o progresso fica salvo no aparelho.",
    role: "Identidade visual (logomarca, paleta e mascote), design da interface mobile e desenvolvimento do app em React e Vite, com testes da lógica de pontuação e dos jogos.",
    tools: ["React", "Vite", "Vitest", "GitHub Pages"],
    links: [
      { label: "mateusnatal.github.io/projeto-ecotech", url: "https://mateusnatal.github.io/projeto-ecotech/" },
      { label: "GitHub", url: "https://github.com/MateusNatal/projeto-ecotech" }
    ],
    en: {
      category: "Web · Educational app",
      description: "A gamified educational app that teaches children and teenagers how to dispose of e-waste and recycle. It started as a university extension project for the Systems Analysis and Development course, aligned with UN SDGs 4 and 13, and became an app that runs in the phone's browser. It has eight mini-games (correct disposal, quiz, word search, jigsaw puzzle, drag-and-drop waste sorting, memory, myth or truth and the recycling path), points with streak bonuses, medals, rankings of students, classes and schools, and a Did You Know? section with short, sourced texts. Every wrong answer shows an explanation without taking points away, and progress is saved on the device.",
      role: "Visual identity (logo, color palette and mascot), mobile interface design and development of the app in React and Vite, with tests for the scoring and game logic."
    }
  },
  "mediapp": {
    cats: ["web"],
    title: "MediApp",
    category: "Web · Full stack",
    images: [
      "assets/img/portfolio/mediapp-00-capa.jpg",
      "assets/img/portfolio/mediapp-01-inicio.jpg",
      "assets/img/portfolio/mediapp-02-consultas.jpg",
      "assets/img/portfolio/mediapp-03-pacientes.jpg",
      "assets/img/portfolio/mediapp-04-receitas.jpg",
      "assets/img/portfolio/mediapp-05-medicos.jpg",
      "assets/img/portfolio/mediapp-06-celular.jpg"
    ],
    description: "Sistema para consultório médico, feito como projeto da disciplina de Programação II. O médico entra com login e senha e cadastra médicos, pacientes e consultas. Cada consulta pode ter receitas, que o sistema gera em PDF ou que recebem um arquivo enviado por upload. A API é organizada em rotas, serviços e repositórios, guarda as senhas com hash e protege as rotas com token JWT. A interface foi redesenhada com a identidade visual do MediApp: paleta em azul-marinho, teal e verde, painéis em vidro fosco, fundos com textura e layout que se adapta ao celular. As telas mostram dados fictícios.",
    role: "Design de interface e desenvolvimento full stack: front-end em Next.js, React e TypeScript, API REST em Node.js e Express com MongoDB, geração de PDF com PDFKit e testes dos repositórios com Jest em um MongoDB em memória.",
    tools: ["Next.js", "React", "TypeScript", "Node.js", "Express", "MongoDB", "JWT", "Jest"],
    links: [
      { label: "GitHub", url: "https://github.com/MateusNatal/projeto-consultorio-medico" }
    ],
    en: {
      category: "Web · Full stack",
      description: "A system for a medical office, built as a project for the Programming II course. Doctors sign in with a login and password and register doctors, patients and appointments. Each appointment can have prescriptions, which the system generates as a PDF or which receive an uploaded file. The API is organized into routes, services and repositories, stores passwords as hashes and protects its routes with a JWT token. The interface was redesigned with the MediApp visual identity: a navy, teal and green palette, frosted glass panels, textured backgrounds and a layout that adapts to phones. The screens show fictional data.",
      role: "Interface design and full stack development: Next.js, React and TypeScript front end, REST API in Node.js and Express with MongoDB, PDF generation with PDFKit and repository tests with Jest on an in-memory MongoDB."
    }
  },
  "roube-um-churrasco": {
    "cats": [
      "web"
    ],
    "title": "Roube um Churrasco",
    "category": "Jogo Roblox · Game design · UI",
    "images": [
      "assets/img/portfolio/ruc-01-capa.jpg",
      "assets/img/portfolio/ruc-02-arena.jpg",
      "assets/img/portfolio/ruc-03-combate.jpg",
      "assets/img/portfolio/ruc-04-base.jpg",
      "assets/img/portfolio/ruc-05-menu.jpg",
      "assets/img/portfolio/ruc-06-loja-armas.jpg",
      "assets/img/portfolio/ruc-07-upgrades.jpg",
      "assets/img/portfolio/ruc-08-inventario.jpg",
      "assets/img/portfolio/ruc-09-album.jpg",
      "assets/img/portfolio/ruc-10-rebirth.jpg",
      "assets/img/portfolio/ruc-11-login.jpg",
      "assets/img/portfolio/ruc-12-guia.jpg",
      "assets/img/portfolio/ruc-13-monstros.jpg",
      "assets/img/portfolio/ruc-14-armas.jpg",
      "assets/img/portfolio/ruc-15-carnes.jpg",
      "assets/img/portfolio/ruc-16-film-studio.jpg",
      "assets/img/portfolio/ruc-17-video.jpg"
    ],
    "description": "Jogo multiplayer publicado no Roblox, com tema de churrasco e visual cartoon. O jogador enfrenta monstros na arena central, que derrubam carnes; leva as carnes para a própria base, onde elas vão para a churrasqueira e rendem moedas por segundo, e precisa protegê-las, porque os outros jogadores podem invadir a base e roubar. Com as moedas ele compra armas e melhorias, e o Rebirth recomeça a partida em troca de pontos de talento.",
    "role": "Criação do jogo do conceito à publicação: game design, economia e progressão, direção de arte e da interface, criação e curadoria das imagens e dos modelos 3D, testes e divulgação nas redes. A programação em Luau foi feita com assistência de IA (Claude) a partir das minhas definições.",
    "solution": "Oito bases ficam em volta da arena, uma para cada jogador. São mais de 20 monstros, cada um com a própria carne, e as carnes têm raridade de 1 a 7 estrelas: três iguais se fundem no caldeirão em uma de raridade maior, e o freezer guarda as que sobram. Há armas com habilidades que evoluem por nível, loja de melhorias, inventário de poções e caixas, álbum de monstros, login diário, missões e uma árvore de talentos do Rebirth. O servidor valida moedas, compras e roubos, e o progresso fica salvo.",
    "process": [
      "Definição do conceito, do ciclo de jogo e da economia, registrados num documento de decisões numeradas.",
      "Criação das miniaturas de monstros, armas e carnes e dos modelos 3D, preparados e animados para o Roblox.",
      "Interface com padrão visual próprio: painéis, ícones, efeitos de raridade e textos em português, inglês e espanhol.",
      "Film Studio: um plugin próprio do Roblox Studio que copia os monstros do jogo para um estúdio separado, monta as cenas com personagens e reproduz a ação com tela limpa e câmera livre, para gravar as esquetes.",
      "Vídeos curtos e esquetes publicados no YouTube, no TikTok e no Instagram para divulgar o jogo."
    ],
    "results": "O jogo está publicado no Roblox, com jogadores de verdade, e segue recebendo atualizações. As telas deste estudo foram capturadas da versão atual em desenvolvimento.",
    "tools": [
      "Roblox Studio",
      "Luau",
      "Film Studio (plugin)"
    ],
    "links": [
      {
        "label": "Jogar no Roblox",
        "url": "https://www.roblox.com/pt/games/140449642964572/Roube-um-Churrasco"
      },
      {
        "label": "YouTube",
        "url": "https://www.youtube.com/@roubeumchurrasco"
      },
      {
        "label": "TikTok",
        "url": "https://www.tiktok.com/@roubeumchurrasco"
      },
      {
        "label": "Instagram",
        "url": "https://www.instagram.com/roubeumchurrasco.blox/"
      }
    ],
    "en": {
      "title": "Steal a Barbecue (Roube um Churrasco)",
      "category": "Roblox game · Game design · UI",
      "description": "A multiplayer game published on Roblox, with a barbecue theme and a cartoon look. Players fight monsters in the central arena, which drop meat; they carry the meat to their own base, where it goes on the grill and earns coins per second, and they have to protect it, because other players can raid the base and steal it. Coins buy weapons and upgrades, and Rebirth restarts the run in exchange for talent points.",
      "role": "Creating the game from concept to launch: game design, economy and progression, art and interface direction, creating and curating the images and 3D models, testing and promotion on social media. The Luau code was written with AI assistance (Claude) based on my specifications.",
      "solution": "Eight bases surround the arena, one per player. There are more than 20 monsters, each with its own meat, and meats have a rarity of 1 to 7 stars: three identical ones fuse in the cauldron into a higher rarity, and the freezer stores the rest. There are weapons with abilities that level up, an upgrade shop, an inventory of potions and crates, a monster album, daily login, missions and a Rebirth talent tree. The server validates coins, purchases and steals, and progress is saved.",
      "process": [
        "Defining the concept, the game loop and the economy, recorded in a document of numbered decisions.",
        "Creating the monster, weapon and meat thumbnails and the 3D models, prepared and animated for Roblox.",
        "An interface with its own visual style: panels, icons, rarity effects and text in Portuguese, English and Spanish.",
        "Film Studio: my own Roblox Studio plugin that copies the game's monsters into a separate studio, builds scenes with characters and plays the action back with a clean screen and a free camera, to record the sketches.",
        "Short videos and sketches published on YouTube, TikTok and Instagram to promote the game."
      ],
      "results": "The game is published on Roblox, with real players, and keeps getting updates. The screens in this case study were captured from the current version in development."
    }
  },
  "haras-conceicao": {
    cats: ["identidade","produtos"],
    title: "Haras Conceição",
    category: "Identidade visual · Produtos",
    images: [
      "assets/img/portfolio/haras-identidade-logo.jpg",
      "assets/img/portfolio/haras-logo-horizontal.jpg",
      "assets/img/portfolio/haras-logo-variacoes.jpg",
      "assets/img/portfolio/haras-conceicao-placa.jpg",
      "assets/img/portfolio/haras-conceicao-caneca.jpg",
      "assets/img/portfolio/haras-conceicao-camisa.jpg",
      "assets/img/portfolio/haras-bolsa-viagem.jpg"
    ],
    description: "Identidade visual e produtos do Haras Conceição: logotipo em placa de entrada, caneca, camisa e bolsa, com ilustração de cavalo e acabamento em tons escuros e dourados.",
    role: "Logotipo, variações e aplicações em placa de entrada, caneca, camisa e bolsa de viagem.",
    en: {
      category: "Visual identity · Products",
      description: "Visual identity and products for Haras Conceição: logo on an entrance sign, mug, shirt and bag, with a horse illustration and a finish in dark and gold tones.",
      role: "Logo, variations and applications on the entrance sign, mug, shirt and travel bag."
    }
  },
  "drogaria-areal-placa": {
    cats: ["placas"],
    title: "Placas de rua personalizadas",
    category: "Placas",
    images: [
      "assets/img/portfolio/drogaria-areal-placa-mockup.jpg",
      "assets/img/portfolio/drogaria-areal-placa-arte.jpg",
      "assets/img/portfolio/drogamaxi-placa-mockup.jpg",
      "assets/img/portfolio/drogamaxi-placa-arte.jpg"
    ],
    description: "Placas de rua personalizadas com o nome da rua, o logotipo e os contatos do estabelecimento, apresentadas em mockup e na arte final. Exemplos: Drogaria Areal e Drogamaxi.",
    role: "Arte final e mockup das placas, com nome da rua, logotipo e contatos do estabelecimento.",
    en: {
      title: "Custom street signs",
      category: "Signs",
      description: "Custom street signs with the street name, logo and contact details of the business, shown as mockups and final art. Examples: Drogaria Areal and Drogamaxi.",
      role: "Final art and mockups of the signs, with street name, logo and business contact details."
    }
  },
  "placa-obra-floramar": {
    cats: ["placas"],
    title: "Placa de obra",
    category: "Placas",
    images: [
      "assets/img/portfolio/placa-obra-floramar-mockup.jpg",
      "assets/img/portfolio/placa-obra-floramar-arte.jpg"
    ],
    description: "Placa de identificação da obra Floramar, com os dados do projeto e do responsável técnico, apresentada em mockup no canteiro e na arte final.",
    role: "Arte final e mockup da placa, com os dados do projeto e do responsável técnico.",
    en: {
      title: "Construction site sign",
      category: "Signs",
      description: "Identification sign for the Floramar construction site, with the project data and technical manager details, shown as a mockup on site and as final art.",
      role: "Final art and mockup of the sign, with the project data and technical manager details."
    }
  },
  "convite-casamento-lilian": {
    cats: ["impressos"],
    title: "Convites de casamento",
    category: "Impressos",
    images: [
      "assets/img/portfolio/convite-casamento-lilian-mockup.jpg",
      "assets/img/portfolio/convite-casamento-lilian-arte.jpg",
      "assets/img/portfolio/convite-casamento-lilian-cartao.jpg",
      "assets/img/portfolio/convite-casamento-giullia-mockup.jpg",
      "assets/img/portfolio/convite-casamento-giullia-arte.jpg",
      "assets/img/portfolio/convite-casamento-giullia-cartao.jpg"
    ],
    description: "Dois convites de casamento: um com monograma e tipografia em serifa, impresso em papel de tom neutro, e outro com moldura floral e nomes em caligrafia. Cada um acompanha um cartão de convite individual.",
    role: "Arte final dos convites e dos cartões de convite individual.",
    en: {
      title: "Wedding invitations",
      category: "Print",
      description: "Two wedding invitations: one with a monogram and serif typography, printed on neutral-toned paper, and one with a floral frame and the names in calligraphy. Each comes with an individual invitation card.",
      role: "Final art of the invitations and of the individual invitation cards."
    }
  },
  "cardapios": {
    cats: ["impressos"],
    title: "Cardápios",
    category: "Impressos",
    images: [
      "assets/img/portfolio/cardapio-01-delicias-mockup.jpg",
      "assets/img/portfolio/cardapio-02-delicias-capa.jpg",
      "assets/img/portfolio/cardapio-03-delicias-arte.jpg",
      "assets/img/portfolio/cardapio-04-trinity-mockup.jpg",
      "assets/img/portfolio/cardapio-05-trinity-capa.jpg",
      "assets/img/portfolio/cardapio-06-trinity-arte.jpg",
      "assets/img/portfolio/cardapio-07-toro-mockup.jpg",
      "assets/img/portfolio/cardapio-08-toro-arte.jpg",
      "assets/img/portfolio/cardapio-09-toro-arte-2.jpg",
      "assets/img/portfolio/cardapio-10-eva-mockup.jpg",
      "assets/img/portfolio/cardapio-11-eva-arte.jpg",
      "assets/img/portfolio/cardapio-12-eva-arte-2.jpg"
    ],
    description: "Cardápios para Delícias (açaí e burgueria), Trinity Lounge Club, Toro (chopp, espetos e burguer) e Lanches da Eva (salgados e doces), apresentados em mockup e na arte final de cada página.",
    role: "Arte final das páginas de cardápio de Delícias, Trinity Lounge Club, Toro e Lanches da Eva, com mockups.",
    en: {
      title: "Menus",
      category: "Print",
      description: "Menus for Delícias (açaí and burgers), Trinity Lounge Club, Toro (draft beer, skewers and burgers) and Lanches da Eva (savory snacks and sweets), shown as mockups and as the final art of each page.",
      role: "Final art of the menu pages for Delícias, Trinity Lounge Club, Toro and Lanches da Eva, with mockups."
    }
  },
  "amendoka-embalagens": {
    cats: ["embalagens"],
    title: "Amendo'Ká",
    category: "Embalagens",
    images: [
      "assets/img/portfolio/amendoka-01-capa.jpg",
      "assets/img/portfolio/amendoka-02-rotulo.jpg",
      "assets/img/portfolio/amendoka-03-rotulo.jpg",
      "assets/img/portfolio/amendoka-04-rotulo.jpg"
    ],
    description: "Embalagens da Amendo'Ká, com rótulos para paçoca natural, de café e de chocolate, sem açúcar e sem glúten, apresentados em foto de produto e nos rótulos individuais.",
    role: "Criação dos rótulos individuais para paçoca natural, de café e de chocolate.",
    en: {
      category: "Packaging",
      description: "Packaging for Amendo'Ká, with labels for natural, coffee and chocolate paçoca (peanut candy), sugar-free and gluten-free, shown in a product photo and on the individual labels.",
      role: "Creation of the individual labels for natural, coffee and chocolate paçoca."
    }
  },
  "copos": {
    cats: ["produtos"],
    title: "Copos personalizados",
    category: "Produtos",
    images: [
      "assets/img/portfolio/copos-capa.jpg",
      "assets/img/portfolio/4play-copo-arte.jpg",
      "assets/img/portfolio/biri-drink-copo-expo.jpg",
      "assets/img/portfolio/biri-drink-arte-expo-cordeiro.jpg",
      "assets/img/portfolio/biri-drink-copos-campanha.jpg",
      "assets/img/portfolio/biri-drink-arte-provinha.jpg",
      "assets/img/portfolio/biri-drink-good-vibes-mockup.jpg",
      "assets/img/portfolio/biri-drink-good-vibes-arte.jpg",
      "assets/img/portfolio/copo-mockup-cruzeiro.jpg",
      "assets/img/portfolio/cruzeiro-arte-copo.jpg",
      "assets/img/portfolio/palmeiras-copo-mockup.jpg",
      "assets/img/portfolio/palmeiras-arte-copo.jpg",
      "assets/img/portfolio/atletico-copo-mockup.jpg",
      "assets/img/portfolio/atletico-arte-copo.jpg",
      "assets/img/portfolio/wesley-gonzaga-copo-mockup.jpg",
      "assets/img/portfolio/wesley-gonzaga-arte-copo.jpg",
      "assets/img/portfolio/fluor-copo-mockup.jpg",
      "assets/img/portfolio/fluor-arte-copo.jpg",
      "assets/img/portfolio/tardezinha-copo-mockup.jpg",
      "assets/img/portfolio/tardezinha-copo-arte.jpg",
      "assets/img/portfolio/vigora-copo-mockup.jpg",
      "assets/img/portfolio/vigora-copo-arte.jpg"
    ],
    description: "Copos e lanyards personalizados para marcas, eventos e campanhas: Biri Drink, Cruzeiro, Palmeiras, Atlético, Wesley Gonzaga, Uma noite de Fluor, 4Play, Tardezinha e Vigora Telecom. Cada peça aparece em mockup e na arte final. Além do mockup padrão disponível, alguns clientes pediam uma arte rápida de mockup personalizado; nesses casos, usei inteligência artificial para entregar um resultado rápido e de baixo custo.",
    role: "Criação das artes e dos mockups dos copos e lanyards de cada marca, evento e campanha listados.",
    en: {
      title: "Custom cups",
      category: "Products",
      description: "Custom cups and lanyards for brands, events and campaigns: Biri Drink, Cruzeiro, Palmeiras, Atlético, Wesley Gonzaga, Uma noite de Fluor, 4Play, Tardezinha and Vigora Telecom. Each piece appears as a mockup and as final art. Besides the standard mockup available, some clients asked for a quick custom mockup; in those cases I used artificial intelligence to deliver a fast, low-cost result.",
      role: "Creation of the artwork and mockups of the cups and lanyards for each listed brand, event and campaign."
    }
  },
  "trifecta-campanha": {
    cats: ["embalagens"],
    title: "Trifecta",
    category: "Embalagens",
    images: [
      "assets/img/portfolio/trifecta-variante-1x1.jpg",
      "assets/img/portfolio/trifecta-variante-3x4.jpg",
      "assets/img/portfolio/trifecta-variante-a.jpg",
      "assets/img/portfolio/trifecta-variante-b.jpg",
      "assets/img/portfolio/trifecta-variante-c.jpg"
    ],
    description: "Teste profissional para uma vaga em que as peças são feitas somente com artes de inteligência artificial. O desafio foi chegar, com os prompts certos, a embalagens de refeições prontas com resultado satisfatório e consistente, numa campanha com chamada principal em tipografia forte e cores laranja e azul. Cinco variações do mesmo layout.",
    role: "Escrita e refinamento dos prompts para gerar as embalagens com IA e criação do layout da campanha e de suas cinco variações de formato e composição.",
    en: {
      category: "Packaging",
      description: "A professional test for a position where every piece is made only with artificial intelligence art. The challenge was to reach, with the right prompts, ready-to-eat meal packaging with a satisfying, consistent result, in a campaign with a headline in strong typography and orange and blue colors. Five variations of the same layout.",
      role: "Writing and refining the prompts to generate the packaging with AI, and creating the campaign layout and its five format and composition variations."
    }
  },
  "villa-smart-farm": {
    cats: ["impressos"],
    title: "Villa Smart Farm",
    category: "Impressos",
    images: [
      "assets/img/portfolio/villa-farm-folheto-mockup.jpg",
      "assets/img/portfolio/villa-farm-folheto.jpg",
      "assets/img/portfolio/villa-farm-instrucoes.jpg",
      "assets/img/portfolio/villa-farm-logo.jpg"
    ],
    description: "Material da Villa Smart Farm, loja de ordenhas inteligentes: logotipo, folheto de produtos, mockup do folheto e instruções de montagem e uso.",
    role: "Logotipo, folheto de produtos, mockup do folheto e instruções de montagem e uso.",
    en: {
      category: "Print",
      description: "Materials for Villa Smart Farm, a smart milking equipment store: logo, product leaflet, leaflet mockup and assembly and usage instructions.",
      role: "Logo, product leaflet, leaflet mockup and assembly and usage instructions."
    }
  }
};

export const FEATURED = ["marca-mn", "roube-um-churrasco", "gabriel-marques", "pixbot", "analytica"];

export const ORDER = ["marca-mn","gabriel-marques","analytica","mix-economia","haras-conceicao","mora","pixbot","sintonia","ecotech","mediapp","roube-um-churrasco","convite-casamento-lilian","cardapios","villa-smart-farm","drogaria-areal-placa","placa-obra-floramar","copos","amendoka-embalagens","trifecta-campanha"];

export const CATEGORIES = [
  { key: "identidade", label: "Identidade" },
  { key: "web", label: "Web e apps" },
  { key: "impressos", label: "Impressos" },
  { key: "placas", label: "Placas" },
  { key: "produtos", label: "Produtos" },
  { key: "embalagens", label: "Embalagens" }
];

/** Campo do projeto no idioma pedido (usa o texto em inglês, quando existir). */
export function field(project, name, lang) {
  const en = lang === "en" && project.en;
  return en && en[name] !== undefined ? en[name] : project[name];
}
