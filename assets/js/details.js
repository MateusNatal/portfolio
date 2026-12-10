/**
 * Página de detalhes (portfolio-details.html?p=SLUG). Reaproveita buildCaseHtml (modo "page").
 * app-ready é a primeira coisa marcada (fail-safe do <head>); cada inicialização roda em safe().
 */
import { resolveSlug } from './lib/util.js';
import { PROJECTS, field } from './lib/projects-data.js';
import { buildCaseHtml, initGallery, escapeHtml } from './case-study.js';
import { initCursor } from './cursor.js';

const root = document.documentElement;
root.classList.add('app-ready');
const late = root.classList.contains('js-timeout');
if (late) root.classList.add('js');

function safe(name, fn) {
  try { return fn(); } catch (err) { console.warn(`[${name}]`, err); return null; }
}

const i18n = () => window.I18N || { lang: 'pt', t: (s) => s, onChange() {} };
const t = (s) => i18n().t(s);
const content = document.getElementById('case-content');
const slug = resolveSlug(location.search, PROJECTS);
const metaDesc = document.querySelector('meta[name="description"]');
let gallery = null;

function summary(text) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  return s.length > 200 ? s.slice(0, 197).replace(/\s+\S*$/, '') + '…' : s;
}

function render() {
  gallery?.destroy();
  gallery = null;
  const lang = i18n().lang === 'en' ? 'en' : 'pt';
  if (!slug) {
    document.title = t('Projeto não encontrado') + ' | Mateus Natal';
    content.innerHTML =
      '<header class="case-head"><h1 class="case-title" id="case-title">' + escapeHtml(t('Projeto não encontrado')) + '</h1></header>' +
      '<p class="lead">' + escapeHtml(t('O link pode estar incompleto. Volte à lista de projetos para escolher um trabalho.')) + '</p>' +
      '<div class="case-actions"><a class="btn btn--primary" href="index.html#portfolio">' + escapeHtml(t('Ver todos os projetos')) + '</a></div>';
    return;
  }
  const project = PROJECTS[slug];
  content.innerHTML = buildCaseHtml(slug, project, lang, t, 'page');
  gallery = safe('gallery', () => initGallery(content.querySelector('.case-gallery')));
  document.title = field(project, 'title', lang) + ' | Mateus Natal';
  metaDesc?.setAttribute('content', summary(field(project, 'description', lang)) || t('Estudo de caso de um projeto do portfólio de Mateus Natal.'));
}

safe('render', render);
safe('lang', () => i18n().onChange(() => safe('render', render)));
safe('year', () => document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); }));
safe('cursor', initCursor);
