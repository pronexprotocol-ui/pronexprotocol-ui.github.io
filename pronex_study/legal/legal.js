/* PRONEX · legal/legal.js (9.15): o tema da app nas páginas legais, a dobra que um endereço pede (…/privacidade.html#mensagens) e «Voltar».
   Sem este ficheiro as páginas leem-se na mesma. */
(() => {
  'use strict';
  try { const t = localStorage.getItem('pronex-tema-comum'); if (t === 'claro' || t === 'escuro') document.documentElement.classList.add(t); } catch (e) { /* sem acesso: segue o do aparelho */ }
  const abre = () => { const id = decodeURIComponent(location.hash.slice(1)); const x = id && document.getElementById(id); if (!x) return; const d = x.closest('details'); if (d) d.open = true; requestAnimationFrame(() => x.scrollIntoView({ block: 'start' })); };
  const pronto = () => {
    abre(); addEventListener('hashchange', abre);
    // «Voltar» leva ao sítio de onde a pessoa veio; se a página abriu sozinha, leva à app.
    document.querySelectorAll('.voltar').forEach(a => a.addEventListener('click', e => { if (history.length > 1 && document.referrer.startsWith(location.origin)) { e.preventDefault(); history.back(); } }));
    // ao imprimir, vai tudo aberto
    addEventListener('beforeprint', () => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', pronto); else pronto();
})();
