/** Relógio do rodapé: hora de Brasília (America/Sao_Paulo), atualizada a cada minuto. */
const FMT = (() => {
  try {
    return new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false });
  } catch { return null; }
})();

/** "HH:MM" no horário de Brasília para a data dada. */
export function brasiliaTime(date = new Date()) {
  if (FMT) return FMT.format(date);
  // sem Intl com fuso: UTC−3 fixo (Brasília não tem horário de verão desde 2019)
  const d = new Date(date.getTime() - 3 * 3600e3);
  return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0');
}

export function initClock(root = document) {
  const els = Array.from(root.querySelectorAll('[data-clock]'));
  if (!els.length) return;
  const paint = () => { const s = brasiliaTime(); els.forEach((el) => { el.textContent = s; }); };
  paint();
  // alinha ao início do próximo minuto e segue de minuto em minuto
  setTimeout(() => { paint(); setInterval(paint, 60e3); }, 60e3 - (Date.now() % 60e3) + 50);
}
