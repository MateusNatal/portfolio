/**
 * Inicialização do site (módulo ES). O i18n.js (script clássico) já carregou antes.
 * As classes js / js-motion / is-touch do <html> vêm do script inline do <head>.
 */
import { onReducedMotionChange } from './lib/env.js';
import { initNav } from './nav.js';

// Se a preferência de movimento mudar com a página aberta, o estado do <html> acompanha.
onReducedMotionChange((reduced) => {
  document.documentElement.classList.toggle('js-motion', !reduced);
});

initNav();
