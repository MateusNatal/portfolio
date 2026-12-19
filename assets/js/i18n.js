/**
 * Idioma do site (português / inglês).
 *
 * O texto original do HTML está em português. Quando o inglês é ativado, cada texto e atributo
 * (alt, aria-label, title) é trocado pela tradução correspondente em EN, e o original é restaurado
 * ao voltar para o português. A escolha fica salva no navegador.
 *
 * Para traduzir um texto novo, adicione a entrada "texto em português": "english text" em EN.
 * Conteúdo montado por JavaScript (estudo de caso, menu) usa I18N.t() e os campos `en` de PROJECTS.
 */
(function () {
  "use strict";

  var KEY = "portfolio-lang";

  var EN = {
    /* ----- Estrutura e navegação ----- */
    "Pular para o conteúdo": "Skip to content",
    "Designer & Desenvolvedor Web": "Designer & Web Developer",
    "Redes sociais": "Social media",
    "Seções do site": "Site sections",
    "Foto de Mateus Natal": "Photo of Mateus Natal",
    "Início": "Home",
    "Sobre": "About",
    "Habilidades": "Skills",
    "Currículo": "Resume",
    "Portfólio": "Portfolio",
    "Serviços": "Services",
    "Contato": "Contact",
    "Projetos": "Work",
    "Trajetória": "Journey",
    "Voltar ao início": "Back to start",
    "Voltar ao topo": "Back to top",
    "Caminho de navegação": "Breadcrumb",
    "Mateus Natal. Todos os direitos reservados.": "Mateus Natal. All rights reserved.",
    "Mateus Natal | Designer e Desenvolvedor Web": "Mateus Natal | Designer and Web Developer",
    "Portfólio de Mateus Natal: design gráfico, identidade visual, desenvolvimento web e automações com Python.": "Portfolio of Mateus Natal: graphic design, visual identity, web development and Python automation.",
    "Estudo de caso de um projeto do portfólio de Mateus Natal.": "Case study of a project from Mateus Natal's portfolio.",

    /* ----- Hero ----- */
    "Olá, sou": "Hi, I'm",
    "Trabalho com": "I work with",
    "design gráfico,front-end,back-end,interfaces web": "graphic design,front-end,back-end,web interfaces",
    "Transformo ideias em identidades visuais, experiências digitais e soluções funcionais.": "I turn ideas into visual identities, digital experiences and functional solutions.",
    "Ver projetos": "View projects",
    "Entrar em contato": "Get in touch",

    /* ----- Sobre ----- */
    "Retrato de Mateus Natal": "Portrait of Mateus Natal",
    "Designer e desenvolvedor web": "Designer and web developer",
    "Atuo na interseção entre design e código. Com experiência em design gráfico e desenvolvimento web, crio identidades visuais, materiais para produção e interfaces para a internet, cuidando tanto da aparência quanto do funcionamento.": "I work at the intersection of design and code. With experience in graphic design and web development, I create visual identities, production-ready materials and web interfaces, taking care of both how things look and how they work.",
    "Cidade": "City",
    "Aniversário": "Birthday",
    "16 de abril": "April 16",
    "Formação": "Education",
    "Idiomas": "Languages",
    "Português e inglês (C1)": "Portuguese and English (C1)",
    "Inglês avançado (C1)": "Advanced English (C1)",
    "Certificado com as quatro habilidades: leitura C2, escuta C1, escrita B2 e fala B2.": "Four-skill certificate: reading C2, listening C1, writing B2 and speaking B2.",
    "Ver certificado (PDF)": "View certificate (PDF)",
    "Validar no EF SET": "Verify on EF SET",
    "Formação acadêmica": "Academic background",
    "Tecnólogo em Análise e Desenvolvimento de Sistemas": "Technologist degree in Systems Analysis and Development",
    "Técnico em Design": "Technical Course in Design",
    "Concluído": "Completed",
    "Disponível": "Available",
    "E-mail": "Email",
    "Acredito que a tecnologia deve servir à <em class=\"kw\">arte</em> e que o <em class=\"kw\">design</em> deve guiar a função. Meu objetivo é criar produtos digitais que sejam bonitos, funcionem bem e ajudem o <em class=\"kw\">crescimento</em> dos projetos dos meus clientes.": "I believe technology should serve <em class=\"kw\">art</em> and <em class=\"kw\">design</em> should guide function. My goal is to create digital products that are beautiful, work well and help my clients' projects <em class=\"kw\">grow</em>.",

    /* ----- Habilidades ----- */
    "Organizadas por especialidade, com as ferramentas que uso com mais frequência e onde cada grupo aparece nos meus projetos.": "Grouped by specialty, with the tools I use most often and where each group appears in my projects.",
    "Design gráfico e branding": "Graphic design and branding",
    "Logotipos, identidades visuais, cardápios, convites, placas e rótulos. Veja exemplos no": "Logos, visual identities, menus, invitations, signs and labels. See examples in the",
    "portfólio": "portfolio",
    "Ferramentas": "Tools",
    "Ferramentas de design": "Design tools",
    "Competências": "Skills",
    "Identidade visual e branding": "Visual identity and branding",
    "Mockups de produtos e embalagens": "Product and packaging mockups",
    "Design para impressão e pré-impressão": "Print and prepress design",
    "Desenvolvimento web": "Web development",
    "Sites, aplicações e painéis, como o Analytica e o Pixbot, e este próprio portfólio.": "Websites, apps and dashboards, such as Analytica and Pixbot, and this portfolio itself.",
    "Tecnologias de desenvolvimento web": "Web development technologies",
    "Git e GitHub": "Git and GitHub",
    "Design responsivo e acessível": "Responsive and accessible design",
    "UI/UX design de interfaces": "UI/UX interface design",
    "Automação e dados": "Automation and data",
    "Scripts que automatizam o envio e a organização de arquivos em produção, e painéis para acompanhar dados.": "Scripts that automate file sending and organization in production, and dashboards to track data.",
    "Linguagens para automação e dados": "Languages for automation and data",
    "Dashboards e visualização de dados": "Dashboards and data visualization",
    "Análise de dados para tomada de decisão": "Data analysis for decision-making",
    "Inteligência artificial": "Artificial intelligence",
    "Como uso": "How I use it",
    "Uso a inteligência artificial para acelerar o processo criativo e o técnico: ela encurta o caminho entre a ideia e o primeiro protótipo, enquanto as decisões de design e a revisão do código continuam comigo.": "I use artificial intelligence to speed up both the creative and the technical process: it shortens the path from idea to first prototype, while design decisions and code review stay with me.",
    "Ferramentas de inteligência artificial": "Artificial intelligence tools",
    "Prototipagem rápida de interfaces e peças gráficas, da ideia à primeira versão": "Rapid prototyping of interfaces and graphic pieces, from idea to first version",
    "Geração de modelos 3D com o Tripo e de imagens de referência para a direção visual": "3D model generation with Tripo and reference images for visual direction",
    "Criação de skills, agentes e fluxos de trabalho com IA": "Building AI skills, agents and workflows",
    "Engenharia de prompts, com contexto, restrições e critérios claros": "Prompt engineering with clear context, constraints and criteria",
    "IA aplicada a código, automação de tarefas e pesquisa": "AI applied to code, task automation and research",
    "IA": "AI",

    /* ----- Currículo ----- */
    "Currículo e experiência": "Resume and experience",
    "Minha trajetória combina formação técnica e experiência prática em design gráfico e desenvolvimento web.": "My path combines technical education and hands-on experience in graphic design and web development.",
    "Resumo": "Summary",
    "Profissional criativo e orientado a resultados, com mais de 5 anos de experiência em design gráfico. Desenvolvo soluções digitais e materiais de marketing centrados no usuário, unindo estética visual e código front-end funcional.": "Creative, results-oriented professional with over 5 years of experience in graphic design. I develop user-centered digital solutions and marketing materials, combining visual aesthetics with functional front-end code.",
    "Belo Horizonte, Minas Gerais, Brasil": "Belo Horizonte, Minas Gerais, Brazil",
    "Análise e Desenvolvimento de Sistemas": "Systems Analysis and Development",
    "Programação, análise de requisitos e desenvolvimento de software, complementando a base em design.": "Programming, requirements analysis and software development, complementing the design foundation.",
    "Técnico em Finanças": "Technical Course in Finance",
    "Gestão financeira, análise de custos e orçamentos, aplicados à precificação de projetos de design e web.": "Financial management, cost and budget analysis, applied to pricing design and web projects.",
    "Técnico em Design Gráfico": "Technical Course in Graphic Design",
    "Identidade visual, editoração, pré-impressão e produção gráfica.": "Visual identity, desktop publishing, prepress and graphic production.",
    "Experiência profissional": "Professional experience",
    "Trabalho remoto": "Remote work",
    "Desenvolvi scripts em Python que automatizam o envio e a organização de arquivos, encurtando o tempo de processamento.": "I developed Python scripts that automate file sending and organization, shortening processing time.",
    "Crio artes personalizadas para silk e copos com label, dando conta de um volume constante de pedidos com alta taxa de aprovação.": "I create custom artwork for screen printing and labeled cups, keeping up with a steady flow of orders with a high approval rate.",
    "Otimizei o atendimento com processos automatizados, reduzindo o tempo de resposta e organizando os dados comerciais.": "I optimized customer service with automated processes, reducing response time and organizing commercial data.",
    "Atualizei e padronizei gabaritos e mockups dos produtos, garantindo precisão no layout final e agilizando a aprovação.": "I updated and standardized product templates and mockups, ensuring accuracy in the final layout and speeding up approval.",
    "Aumentei as vendas com um atendimento focado em identificar necessidades e oferecer soluções personalizadas.": "I increased sales through service focused on identifying needs and offering tailored solutions.",
    "Produzi e finalizei peças gráficas impressas, mantendo os padrões de qualidade e os prazos.": "I produced and finalized printed graphic pieces, maintaining quality standards and deadlines.",
    "Otimizei o fluxo de produção e reduzi o tempo de entrega ao organizar pedidos, preparar arquivos e coordenar fornecedores.": "I optimized the production flow and cut delivery times by organizing orders, preparing files and coordinating suppliers.",
    "Realizei controle de qualidade em todas as etapas (pré-impressão, impressão e acabamento), reduzindo erros e desperdício.": "I carried out quality control at every stage (prepress, printing and finishing), reducing errors and waste.",
    "Implementei controle de estoque de insumos e materiais, evitando paradas na produção por falta de itens críticos.": "I implemented inventory control of supplies and materials, preventing production stoppages caused by a lack of critical items.",

    /* ----- Portfólio ----- */
    "Uma seleção de trabalhos em identidade visual, design gráfico, produtos personalizados e desenvolvimento web. Escolha um projeto para ver o estudo de caso.": "A selection of work in visual identity, graphic design, custom products and web development. Choose a project to see the case study.",
    "Destaques": "Featured",
    "Destaque": "Featured",
    "Fechar destaque": "Close highlight",
    "Veja mais": "See more",
    "Filtrar projetos por categoria": "Filter projects by category",
    "Todos": "All",
    "Identidade visual": "Visual identity",
    "Web": "Web",
    "Web e apps": "Web & apps",
    "Web · App educativo": "Web · Educational app",
    "Logotipo do Pixbot: o detetive no ícone e o nome em Montserrat Black": "Pixbot logo: the detective icon and the name in Montserrat Black",
    "Social media e vídeo": "Social media and video",
    "CapCut · Imagens · Stories": "CapCut · Images · Stories",
    "Crio conteúdo para redes sociais: vídeos editados no CapCut, imagens e stories, pensados para o formato e o ritmo de cada plataforma.": "I create social media content: videos edited in CapCut, images and stories, designed for the format and pace of each platform.",
    "Ferramentas de social media e vídeo": "Social media and video tools",
    "Criação e edição de vídeos": "Video creation and editing",
    "Imagens e posts para redes sociais": "Images and posts for social media",
    "Pacote Office": "Microsoft Office",
    "Faço gestão financeira e controle comercial por meio de planilhas, além de apresentações e documentos no dia a dia de trabalho.": "I handle financial management and sales control through spreadsheets, as well as presentations and documents in everyday work.",
    "Ferramentas do pacote Office": "Microsoft Office tools",
    "Gestão de receitas e despesas": "Income and expense management",
    "Controle de vendas e comissões": "Sales and commission tracking",
    "Acompanhamento de lucros e resultados": "Profit and results tracking",
    "Apresentações, documentos e relatórios": "Presentations, documents and reports",
    "Marca pessoal “mn.”: capa do manual de identidade visual": "Personal brand “mn.”: cover of the visual identity manual",
    "Minhas iniciais transformadas em marca, com manual completo de identidade visual.": "My initials turned into a brand, with a complete visual identity manual.",
    "Projeto experimental: interface de um aplicativo desktop organizada por tarefas, com ajuda em cada recurso e vários temas.": "Experimental project: a desktop app interface organized by task, with help on every feature and several themes.",
    "Identidade visual e produto publicado para entender campanhas de marketing digital.": "Visual identity and a published product for understanding digital marketing campaigns.",
    "Copos e lanyards para marcas, eventos e campanhas, em mockup e arte final.": "Cups and lanyards for brands, events and campaigns, as mockups and final art.",
    "Identidade visual · Marca pessoal": "Visual identity · Personal brand",
    "Aplicativo desktop · UI/UX": "Desktop app · UI/UX",
    "Jogo Roblox · Game design": "Roblox game · Game design",
    "Jogo multiplayer no Roblox, da ideia à publicação, com um plugin próprio para gravar as esquetes.": "A multiplayer Roblox game, from idea to launch, with my own plugin for recording the sketches.",
    "Capa do jogo Roube um Churrasco: o T-Rex persegue um jogador que foge com a carne": "Roube um Churrasco game cover: the T-Rex chases a player running off with the meat",
    "Marca pessoal mn.": "Personal brand mn.",
    "Identidade visual · UI/UX · Web": "Visual identity · UI/UX · Web",
    "Produtos": "Products",
    "Embalagens": "Packaging",
    "Impressos": "Print",
    "Placas": "Signs",
    "Identidade visual · Web · Produtos": "Visual identity · Web · Products",
    "Identidade visual · Web": "Visual identity · Web",
    "Identidade visual · Produtos": "Visual identity · Products",
    "Identidade visual · Embalagens · IA": "Visual identity · Packaging · AI",
    "Gabriel Marques Escola de Inglês": "Gabriel Marques English School",
    "Placa de obra": "Construction site sign",
    "Convites de casamento": "Wedding invitations",
    "Placas de rua personalizadas": "Custom street signs",
    "Cardápios": "Menus",
    "Copos personalizados": "Custom cups",
    "Logotipo, identidade visual e aplicações em site, uniformes, banner de curso e sala de aula.": "Logo, visual identity and applications on a website, uniforms, course banner and classroom.",
    "Logotipo com carrinho de compras e variações de cor, aplicado em fachada, loja, sacolas e uniforme.": "Shopping cart logo with color variations, applied to the storefront, store, bags and uniform.",
    "Identidade visual, landing page e painéis de dashboard para uma plataforma de análise de dados.": "Visual identity, landing page and dashboards for a data analysis platform.",
    "Logotipo aplicado em placa de entrada, caneca, camisa e bolsa de viagem.": "Logo applied to an entrance sign, mug, shirt and travel bag.",
    "Placas com o nome da rua, o logotipo e os contatos do estabelecimento, em mockup e arte final.": "Signs with the street name, logo and business contact details, as mockups and final art.",
    "Placa de identificação da obra Floramar, com os dados do projeto e do responsável técnico.": "Identification sign for the Floramar construction site, with the project data and technical manager details.",
    "Convite com monograma e tipografia em serifa, impresso em papel de tom neutro, com cartão complementar.": "Invitation with a monogram and serif typography, printed on neutral-toned paper, with a complementary card.",
    "Cardápios das marcas Delícias, Trinity Lounge e Toro, em mockup no bar e na arte final de cada página.": "Menus for the brands Delícias, Trinity Lounge and Toro, as bar mockups and the final art of each page.",
    "Rótulos para paçoca natural, de café e de chocolate, sem açúcar e sem glúten.": "Labels for natural, coffee and chocolate paçoca, sugar-free and gluten-free.",
    "Copos e lanyards para marcas, eventos e campanhas, cada peça em mockup e na arte final.": "Cups and lanyards for brands, events and campaigns, each piece as a mockup and final art.",
    "Peça de campanha para refeições prontas, com cinco variações do mesmo layout.": "Campaign piece for ready-to-eat meals, with five variations of the same layout.",
    "Logotipo, folheto de produtos e instruções de montagem e uso para uma loja de ordenhas inteligentes.": "Logo, product leaflet and assembly and usage instructions for a smart milking equipment store.",
    "Logotipo da Analytica": "Analytica logo",
    "Logotipo do Haras Conceição": "Haras Conceição logo",
    "Mockup da placa de obra Floramar": "Floramar construction site sign mockup",
    "Mockup do convite de casamento": "Wedding invitation mockup",
    "Embalagens da Amendo'Ká": "Amendo'Ká packaging",
    "Capa da identidade visual da Gabriel Marques Escola de Inglês": "Cover of the Gabriel Marques English School visual identity",
    "Logotipo da Mix Economia": "Mix Economia logo",
    "Mockup de placa de rua da Drogaria Areal": "Drogaria Areal street sign mockup",
    "Mockup de cardápio da marca Delícias": "Delícias menu mockup",
    "Copos personalizados para marcas e eventos": "Custom cups for brands and events",
    "Peça de campanha da Trifecta": "Trifecta campaign piece",
    "Mockup do folheto da Villa Smart Farm": "Villa Smart Farm leaflet mockup",
    "Fechar estudo de caso": "Close case study",

    /* ----- Serviços ----- */
    "Soluções que unem design e tecnologia: da identidade visual ao site ou painel que a marca usa no dia a dia.": "Solutions that combine design and technology: from the visual identity to the website or dashboard the brand uses every day.",
    "Design gráfico e impressos": "Graphic design and print",
    "Peças para impressão e materiais de comunicação, da arte-final à entrega pronta para produção: cardápios, convites, folhetos, placas e rótulos.": "Print pieces and communication materials, from final art to production-ready delivery: menus, invitations, leaflets, signs and labels.",
    "Ferramentas usadas": "Tools used",
    "Design para impressão": "Print design",
    "Logotipos, paleta de cores e variações de marca, aplicados em papelaria, fachada, uniformes, embalagens e produtos.": "Logos, color palettes and brand variations, applied to stationery, storefronts, uniforms, packaging and products.",
    "Competências de identidade visual": "Visual identity skills",
    "Desenvolvimento de sites": "Website development",
    "Sites institucionais e landing pages, do layout à publicação, com foco em responsividade, acessibilidade e carregamento rápido em qualquer tela.": "Corporate websites and landing pages, from layout to launch, focused on responsiveness, accessibility and fast loading on any screen.",
    "Tecnologias para sites": "Website technologies",
    "Design responsivo": "Responsive design",
    "Aplicações e automações": "Applications and automation",
    "Telas e painéis para aplicações web com navegação clara, além de scripts em Python que automatizam a organização de arquivos e dados.": "Screens and dashboards for web applications with clear navigation, plus Python scripts that automate file and data organization.",
    "Tecnologias para aplicações": "Application technologies",
    "Análise de dados": "Data analysis",

    /* ----- Contato ----- */
    "Tem um projeto em mente? Me chame no WhatsApp ou envie um e-mail. Também é possível me encontrar nas redes sociais.": "Have a project in mind? Message me on WhatsApp or send an email. You can also find me on social media.",
    "Redes e perfis": "Social profiles",
    "Mapa de Belo Horizonte, Minas Gerais": "Map of Belo Horizonte, Minas Gerais",
    "Abrir no Google Maps": "Open in Google Maps",

    /* ----- Redesign: hero, títulos e rótulos novos ----- */
    "Disponível para freelance e vaga fixa · BH": "Available for freelance and full-time roles · BH",
    "Designer gráfico & desenvolvedor web. Transformo ideias em identidades visuais, experiências digitais e soluções funcionais.": "Graphic designer & web developer. I turn ideas into visual identities, digital experiences and functional solutions.",
    "Portfólio · 2026": "Portfolio · 2026",
    "Índice": "Index",
    "Índice de projetos": "Project index",
    "Identidade": "Identity",
    "Role": "Scroll",
    "Ficha técnica": "Spec sheet",
    "Ver estudo": "View case",
    "Onde aparece": "Where it appears",
    "HTML5 · CSS3 · JavaScript · Git e GitHub": "HTML5 · CSS3 · JavaScript · Git and GitHub",
    "Vamos conversar": "Let's talk",
    "Copiar e-mail": "Copy email",
    // rótulos do cursor (data-cursor), traduzidos pelo cursor.js com I18N.t
    "Ver": "View",
    "Abrir": "Open",
    "Copiar": "Copy",
    "E-mail copiado": "Email copied",
    "Horário de Brasília": "Brasília time",
    "Automação": "Automation",
    "Projeto anterior": "Previous project",
    "Próximo projeto": "Next project",
    /* Títulos com acento em itálico: marcados com [data-i18n-html], a marcação inteira é a chave */
    "So<em>bre</em>": "Ab<em>out</em>",
    "Proje<em>tos</em>": "Wo<em>rk</em>",
    "Habili<em>dades</em>": "Ski<em>lls</em>",
    "Traje<em>tória</em>": "Jour<em>ney</em>",
    "Servi<em>ços</em>": "Servi<em>ces</em>",
    "Vamos <em>conversar</em>": "Let's <em>talk</em>",

    /* ----- Textos montados por JavaScript ----- */
    "Usar tema claro": "Use light theme",
    "Usar tema escuro": "Use dark theme",
    "Abrir menu": "Open menu",
    "Fechar menu": "Close menu",
    "Menu": "Menu",
    "Contexto e objetivo": "Context and goal",
    "Minha contribuição": "My contribution",
    "Problema e necessidade": "Problem and need",
    "Conceito e solução": "Concept and solution",
    "Processo": "Process",
    "Resultado": "Result",
    "Aprendizados": "Learnings",
    "Informações": "Information",
    "Categoria": "Category",
    "Ferramentas e tecnologias": "Tools and technologies",
    "Falar sobre um projeto": "Talk about a project",
    "Página completa": "Full page",
    "Voltar ao portfólio": "Back to portfolio",
    "Imagens do projeto. Use as setas para navegar e Enter para ampliar.": "Project images. Use the arrow keys to navigate and Enter to enlarge.",
    "Ampliar": "Enlarge",
    "Ampliar imagem": "Enlarge image",
    "Imagem ampliada": "Enlarged image",
    "Fechar imagem ampliada": "Close enlarged image",
    "Aumentar zoom": "Zoom in",
    "Diminuir zoom": "Zoom out",
    "Ajustar à tela": "Fit to screen",
    "Role ou use + e − para dar zoom · arraste para mover": "Scroll or use + and − to zoom · drag to pan",
    "Imagem anterior": "Previous image",
    "Próxima imagem": "Next image",
    "Projeto": "Project",
    "Carregando projeto…": "Loading project…",
    "Projeto não encontrado": "Project not found",
    "O link pode estar incompleto. Volte à lista de projetos para escolher um trabalho.": "The link may be incomplete. Go back to the project list to choose a project.",
    "Voltar": "Back",
    "Ver portfólio": "View portfolio",
    "Ver todos os projetos": "View all projects",

    /* ----- Projetos e estudo de caso (Task 9) ----- */
    "Estudo de caso": "Case study",
    "Esc": "Esc",
    "Nº": "No.",
    "Imagens": "Images",
    "Outros projetos": "Other projects",
    "projeto": "project",
    "projetos": "projects"
  };

  /* Elementos cujo texto é controlado por JavaScript (ficam fora da troca automática) */
  var SKIP = "script,style,noscript,.typed,.typed-cursor,#case-content,#project-content,#crumb-title," +
    ".showcase-details-cat,.showcase-details-title,.showcase-details-text," +
    "[data-theme-toggle],[data-lang-toggle],.nav-toggle,.menu-toggle,#current-year,[data-i18n-html],.ts-vis,[data-index-status],.index-preview";
  var ATTRS = ["alt", "aria-label", "title", "data-typed-items"];

  var lang = "pt";
  try {
    if (localStorage.getItem(KEY) === "en") lang = "en";
  } catch (e) {
    /* armazenamento indisponível: vale apenas nesta página */
  }

  var originals = new WeakMap();
  var htmlOriginals = new WeakMap();
  var listeners = [];
  var metaDesc = document.querySelector('meta[name="description"]');
  var metaPt = metaDesc ? metaDesc.getAttribute("content") : "";
  var titlePt = document.title;
  var handleTitle = !document.body.classList.contains("project-page");

  function norm(text) {
    return text.replace(/\s+/g, " ").trim();
  }

  /** Traduz um texto em português (usado por conteúdo montado em JavaScript). */
  function t(pt) {
    if (lang !== "en" || typeof pt !== "string") return pt;
    var en = EN[norm(pt)];
    return en === undefined ? pt : en;
  }

  function applyText() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent || parent.closest(SKIP)) continue;

      var original = originals.get(node);
      if (original === undefined) {
        original = node.nodeValue;
        if (!norm(original)) continue;
        originals.set(node, original);
      }

      var en = lang === "en" ? EN[norm(original)] : undefined;
      node.nodeValue = en === undefined
        ? original
        : original.match(/^\s*/)[0] + en + original.match(/\s*$/)[0];
    }
  }

  function applyAttributes() {
    document.querySelectorAll("[alt],[aria-label],[title],[data-typed-items]").forEach(function (el) {
      // O elemento .typed fica fora da troca de texto, mas a lista de especialidades (atributo) é traduzida
      if (el.closest(SKIP) && !el.hasAttribute("data-typed-items")) return;
      var record = originals.get(el);
      if (!record) {
        record = {};
        originals.set(el, record);
      }
      ATTRS.forEach(function (attr) {
        if (!el.hasAttribute(attr)) return;
        if (!(attr in record)) record[attr] = el.getAttribute(attr);
        var en = lang === "en" ? EN[norm(record[attr])] : undefined;
        el.setAttribute(attr, en === undefined ? record[attr] : en);
      });
    });
  }

  /**
   * Elementos [data-i18n-html] (títulos com <em>): o innerHTML inteiro é traduzido como uma unidade.
   * O original é guardado uma vez; assim a troca continua funcionando mesmo que outro script
   * (SplitText da Task 8) reescreva o conteúdo — ele pode refazer a divisão em I18N.onChange.
   */
  function applyHtml() {
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var original = htmlOriginals.get(el);
      if (original === undefined) {
        original = el.innerHTML;
        htmlOriginals.set(el, original);
      }
      var en = lang === "en" ? EN[norm(original)] : undefined;
      var next = en === undefined ? original : en;
      if (el.innerHTML !== next) el.innerHTML = next;
    });
  }

  function applyHead() {
    if (handleTitle) {
      var enTitle = lang === "en" ? EN[norm(titlePt)] : undefined;
      document.title = enTitle === undefined ? titlePt : enTitle;
    }
    if (metaDesc) {
      var enMeta = lang === "en" ? EN[norm(metaPt)] : undefined;
      metaDesc.setAttribute("content", enMeta === undefined ? metaPt : enMeta);
    }
  }

  /** Botões de idioma: mostram o idioma para o qual a página vai mudar. */
  function updateToggles() {
    var isEn = lang === "en";
    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      var short = btn.hasAttribute("data-lang-short");
      var label = btn.querySelector("span");
      if (label) {
        label.textContent = short ? (isEn ? "PT" : "EN") : (isEn ? "Português" : "English");
        label.setAttribute("lang", isEn ? "pt-BR" : "en");
      }
      if (short) {
        btn.setAttribute("aria-label", isEn ? "Switch to Portuguese (PT)" : "Mudar para inglês (EN)");
      }
    });
  }

  function apply() {
    document.documentElement.setAttribute("lang", lang === "en" ? "en" : "pt-BR");
    applyText();
    applyHtml();
    applyAttributes();
    applyHead();
    updateToggles();
  }

  function setLang(next) {
    next = next === "en" ? "en" : "pt";
    if (next === lang) return;
    lang = next;
    try {
      localStorage.setItem(KEY, lang);
    } catch (e) {
      /* armazenamento indisponível */
    }
    apply();
    listeners.forEach(function (fn) {
      fn(lang);
    });
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-lang-toggle]")) setLang(lang === "en" ? "pt" : "en");
  });

  window.I18N = {
    get lang() {
      return lang;
    },
    t: t,
    set: setLang,
    onChange: function (fn) {
      listeners.push(fn);
    }
  };

  apply();
})();
