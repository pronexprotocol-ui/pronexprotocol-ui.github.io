/* Pronex_Study · desafios.js (8.0)
   Casos: uma situação concreta, uma pergunta e quatro respostas, cada uma com o seu porquê. Não pedem uma definição de cor; pedem que se use a matéria.
     pergunta do dia   um caso da matéria em foco, no Início (o mesmo para toda a gente que estuda essa matéria nesse dia);
     sessão            os casos que faltam, um a seguir ao outro (primeira linha de «Praticar»).
   Os casos vêm de disc/desafios_<matéria>.json (como se escrevem: _aulas/LEIA-ME.md, parte «Casos»).
   As respostas ficam em «x80-desafios»: { id do caso: { ok: acertou à primeira, r: resposta, n: vezes, ts: data } }. Só se acrescenta. */
const DESAFIOS = (() => {
  'use strict';
  const CHAVE = 'x80-desafios', E = s => esc(s), BD = {}, PED = {};
  const carregar = d => BD[d] ? Promise.resolve(BD[d]) : PED[d] || (PED[d] = fetch('disc/desafios_' + d + '.json').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(j => (BD[d] = j.casos)).catch(e => { delete PED[d]; throw e; }));
  const feitos = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } };
  function registar(d, c, k) {
    const F = feitos(), a = F[c.id], ok = k === c.a; F[c.id] = { ok: a ? a.ok : ok, r: k, n: (a ? a.n : 0) + 1, ts: Date.now() };
    try { localStorage.setItem(CHAVE, JSON.stringify(F)); } catch (e) { /* sem espaço */ }
    try { XD.registar(d, { id: c.id, tipo: 'mc', enunciado: c.t + ': ' + c.q, opcoes: c.o, certa: c.a, _tema: d === 'mat' ? c.tema : null }, ok, k); } catch (e) { pxSom(ok ? 'certo' : 'errado'); }
    return ok;
  }
  const linhas = t => String(t || '').split(/\n/).map(x => /^ {2}|^```/.test(x) ? '<code>' + E(x.replace(/^ {2}/, '')) + '</code>' : E(x)).join('<br>');
  const porFazer = d => (BD[d] || []).filter(c => !feitos()[c.id]).length;
  const dia = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  function doDia(d) { const L = BD[d] || []; if (!L.length) return null; const F = feitos(), i = dia() % L.length, hoje = L[i]; if (F[hoje.id] && dia() !== Math.floor((F[hoje.id].ts - new Date().getTimezoneOffset() * 6e4) / 864e5)) return L.slice(i).concat(L.slice(0, i)).find(c => !F[c.id]) || hoje; return hoje; }

  /* ---------- um caso no ecrã ---------- */
  const opcoes = (c, r) => '<div class="ops">' + c.o.map((o, k) => '<button type="button" data-k="' + k + '"' + (r != null ? ' disabled class="' + (k === c.a ? 'ok' : k === r ? 'mal' : '') + '"' : '') + '><i aria-hidden="true">' + (r != null && k === c.a ? pxIco('certo', 14) : r === k ? pxIco('fechar', 13) : 'ABCD'[k]) + '</i><span>' + linhas(o) + '</span>' + (r != null && (k === c.a || k === r) ? '<small>' + E(c.pq[k]) + '</small>' : '') + '</button>').join('') + '</div>';
  const corpo = (c, r) => '<p class="caso">' + linhas(c.caso) + '</p><p class="q">' + linhas(c.q) + '</p>' + opcoes(c, r);
  const resposta = (c, r, fim) => '<div class="resp" role="status" tabindex="-1"><b>' + (r === c.a ? 'Certo.' : 'Ainda não.') + '</b>' + (c.f ? '<p>' + E(c.f) + '</p>' : '') + '<div class="sai">' + fim + '</div></div>';
  const foca = el => setTimeout(() => { const x = el.querySelector('.resp'); if (x) { x.focus({ preventScroll: true }); x.scrollIntoView({ block: 'nearest', behavior: pxCalmo() ? 'auto' : 'smooth' }); } }, 60);

  /* ---------- a pergunta do dia, no Início ---------- */
  function noInicio(el, d) {
    carregar(d).then(() => {
      if (!el.isConnected) return; const c = doDia(d); if (!c) return; let r = (feitos()[c.id] || {}).r; if (r == null) r = null;
      const des = () => {
        el.innerHTML = '<header><h2>Pergunta do dia</h2><span>' + E(FOCO.curto(d)) + '</span></header>' + corpo(c, r) + (r == null ? '' : resposta(c, r, (c.top ? '<button type="button" class="liga" data-v="aula">Ler a aula</button>' : '') + '<button type="button" class="liga" data-v="mais">Mais casos</button><button type="button" class="liga" data-v="envia">Desafiar um colega</button>'));
        el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (r != null) return; r = +b.dataset.k; registar(d, c, r); des(); foca(el); });
        el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v; if (v === 'aula') AULAS.abrir(d, c.top, 'home'); else if (v === 'mais') abrir(d); else enviar(d, c); });
      };
      el.hidden = false; des();
    }).catch(() => { el.hidden = true; });
  }
  // partilhar o caso sem a resposta: quem o recebe vê a pergunta e entra na app para responder
  function enviar(d, c) {
    const url = location.origin + location.pathname + '#caso/' + d + '/' + c.id, texto = c.caso.replace(/\s+/g, ' ') + ' ' + c.q;
    if (navigator.share) navigator.share({ title: 'PRONEX · ' + FOCO.curto(d), text: texto.slice(0, 600), url }).catch(() => { }); else navigator.clipboard.writeText(texto + '\n' + url).then(() => toast('Pergunta copiada. Cola-a onde quiseres.'), () => toast('Não foi possível copiar.'));
  }

  /* ---------- vários casos seguidos ---------- */
  function abrir(d, id) {
    d = d || FOCO.id();
    carregar(d).then(T => {
      const F0 = feitos(); let L = id ? T.filter(c => c.id === id) : T.filter(c => !F0[c.id]).slice(0, 5); const repete = !L.length; if (repete) L = T.filter(c => !F0[c.id].ok).concat(T.filter(c => F0[c.id].ok)).slice(0, 5);
      let i = 0, r = null, certas = 0; const antes = document.activeElement, m = document.createElement('div'); m.className = 'fe'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Casos de ' + FOCO.nome(d));
      const fecha = () => { document.removeEventListener('keydown', tecla, true); m.remove(); if (antes && antes.isConnected) antes.focus({ preventScroll: true }); refresh(); };
      const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecha(); } if (e.key === 'Tab') { const l = [...m.querySelectorAll('button:not(:disabled)')].filter(b => b.offsetWidth), p = l.indexOf(document.activeElement); if (e.shiftKey ? p <= 0 : p === l.length - 1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); } } };
      const X = '<button type="button" class="fe-x" aria-label="Fechar">' + pxIco('fechar', 22) + '</button>';
      const des = () => {
        const c = L[i];
        if (!c) { m.innerHTML = X + '<div class="fe-q"><header><h1>' + certas + ' de ' + L.length + ' à primeira</h1><p>' + (certas === L.length ? 'Usaste bem a matéria. Os próximos casos esperam por ti amanhã ou já a seguir.' : 'Os que falharam explicam-se bem com a aula do tópico. Volta a eles daqui a uns dias.') + '</p></header></div><div class="fe-pe"><button type="button" class="btn" data-f>Fechar</button>' + (porFazer(d) ? '<button type="button" class="btn pri" data-m>Mais casos</button>' : '') + '</div>'; m.querySelector('[data-f]').onclick = fecha; const mais = m.querySelector('[data-m]'); if (mais) mais.onclick = () => { fecha(); abrir(d); }; }
        else {
          m.innerHTML = X + '<div class="fe-q"><header><p>' + E(FOCO.curto(d)) + (L.length > 1 ? ' · caso ' + (i + 1) + ' de ' + L.length : '') + '</p><h1>' + E(c.t) + '</h1></header><div class="pdia" style="padding:0;background:none">' + corpo(c, r) + (r == null ? '' : resposta(c, r, c.top ? '<button type="button" class="liga" data-v="aula">Ler a aula deste tema</button>' : '')) + '</div></div>' + (r == null ? '' : '<div class="fe-pe"><button type="button" class="btn pri" data-s>' + (i + 1 < L.length ? 'Caso seguinte' : 'Ver o resultado') + '</button></div>');
          m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (r != null) return; r = +b.dataset.k; if (registar(d, c, r)) certas++; des(); foca(m); });
          const s = m.querySelector('[data-s]'); if (s) s.onclick = () => { i++; r = null; des(); m.scrollTo(0, 0); }; const a = m.querySelector('[data-v]'); if (a) a.onclick = () => { fecha(); AULAS.abrir(d, c.top); };
        }
        m.querySelector('.fe-x').onclick = fecha; const f = m.querySelector('h1'); f.tabIndex = -1; if (r == null) f.focus({ preventScroll: true });
      };
      document.body.appendChild(m); document.addEventListener('keydown', tecla, true); des();
    }).catch(() => toast(navigator.onLine === false ? 'Sem ligação: os casos desta matéria ainda não foram descarregados.' : 'Não foi possível abrir os casos. Tenta outra vez.'));
  }
  return { carregar, noInicio, abrir, porFazer, feitos };
})();
