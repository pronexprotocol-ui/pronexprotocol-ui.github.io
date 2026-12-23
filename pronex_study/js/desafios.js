/* Pronex_Study · desafios.js (8.1)
   Casos: uma situação concreta, uma pergunta e quatro respostas, cada uma com o seu porquê. Abrem-se em «Praticar», cinco de cada vez.
   Os casos vêm de disc/desafios_<matéria>.json (como se escrevem: _aulas/LEIA-ME.md, parte «Casos»).
   As respostas ficam em «x80-desafios»: { id do caso: { ok: acertou à primeira, r: resposta, n: vezes, ts: data } }. Só se acrescenta. */
const DESAFIOS = (() => {
  'use strict';
  const CHAVE = 'x80-desafios', E = s => esc(s), BD = {}, PED = {};
  const carregar = d => BD[d] ? Promise.resolve(BD[d]) : PED[d] || (PED[d] = fetch('disc/desafios_' + d + '.json').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(j => (BD[d] = j.casos)).catch(e => { delete PED[d]; throw e; }));
  const feitos = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } };
  const porFazer = d => (BD[d] || []).filter(c => !feitos()[c.id]).length;
  function registar(d, c, k) {
    const F = feitos(), a = F[c.id], ok = k === c.a; F[c.id] = { ok: a ? a.ok : ok, r: k, n: (a ? a.n : 0) + 1, ts: Date.now() };
    try { localStorage.setItem(CHAVE, JSON.stringify(F)); } catch (e) { /* sem espaço */ }
    try { XD.registar(d, { id: c.id, tipo: 'mc', enunciado: c.t + ': ' + c.q, opcoes: c.o, certa: c.a, _tema: d === 'mat' ? c.tema : null }, ok, k); } catch (e) { pxSom(ok ? 'certo' : 'errado'); }
    return ok;
  }
  // o texto de um caso; as linhas que começam por dois espaços são código
  function texto(t) {
    let h = '', cod = []; const fecha = () => { if (cod.length) h += '<pre class="au-cod"><code>' + E(cod.join('\n')) + '</code></pre>'; cod = []; };
    String(t || '').split('\n').forEach(l => { if (/^ {2}/.test(l)) cod.push(l.slice(2)); else { fecha(); if (l.trim()) h += '<p>' + E(l) + '</p>'; } }); fecha(); return h;
  }
  function abrir(d, id) {
    d = d || FOCO.id();
    carregar(d).then(T => {
      const F = feitos(); let L = id ? T.filter(c => c.id === id) : T.filter(c => !F[c.id]).slice(0, 5); if (!L.length) L = T.filter(c => F[c.id] && !F[c.id].ok).concat(T.filter(c => F[c.id] && F[c.id].ok)).slice(0, 5);
      let i = 0, certas = 0; const s = X11.sheet('Casos de ' + E(FOCO.curto(d)), '', { wide: true, onClose: () => { if (view === 'pratica') refresh(); } }), corpo = s.sh.querySelector('.x11body');
      const des = () => {
        const c = L[i]; corpo.scrollTop = 0; s.sh.scrollTop = 0;
        if (!c) {
          corpo.innerHTML = '<div class="caso"><h3>' + certas + ' de ' + L.length + ' à primeira</h3><p>' + (certas === L.length ? 'Usaste bem a matéria.' : 'Os que falharam ficam para repetires daqui a uns dias.') + '</p><div class="caso-a">' + (porFazer(d) ? '<button type="button" class="btn pri" data-m>Mais casos</button>' : '') + '<button type="button" class="btn" data-f>Fechar</button></div></div>';
          corpo.querySelector('[data-f]').onclick = s.close; const m = corpo.querySelector('[data-m]'); if (m) m.onclick = () => { s.close(); abrir(d); }; return;
        }
        corpo.innerHTML = '<div class="caso">' + (L.length > 1 ? '<small>Caso ' + (i + 1) + ' de ' + L.length + '</small>' : '') + '<h3 tabindex="-1">' + E(c.t) + '</h3>' + texto(c.caso) + '<div class="au-pg"><p class="q">' + E(c.q) + '</p><div class="au-op">' + c.o.map((o, k) => '<button type="button" data-o="' + k + '">' + E(o) + '</button>').join('') + '</div><div class="au-re" role="status"></div></div><div class="caso-a"></div></div>';
        corpo.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
          const k = +b.dataset.o, ok = registar(d, c, k); if (ok) { certas++; pxEstilhacosDe(b, 14, ['#38E4B2', '#FFFFFF', '#7FDDFF']); }
          corpo.querySelectorAll('[data-o]').forEach((x, j) => { x.disabled = true; if (j === c.a) x.classList.add('ok'); else if (j === k) x.classList.add('mal'); });
          corpo.querySelector('.au-re').innerHTML = '<b>' + (ok ? 'Certo.' : 'Ainda não.') + '</b>' + (ok ? '' : ' ' + E(c.pq[k])) + '<p>' + E(c.pq[c.a]) + '</p>' + (c.f ? '<p>' + E(c.f) + '</p>' : '');
          const a = corpo.querySelector('.caso-a'); a.innerHTML = '<button type="button" class="btn pri" data-s>' + (i + 1 < L.length ? 'Caso seguinte' : 'Ver o resultado') + '</button>' + (c.top ? '<button type="button" class="btn" data-aula>Ler a aula deste tema</button>' : '');
          a.querySelector('[data-s]').onclick = () => { i++; des(); }; const u = a.querySelector('[data-aula]'); if (u) u.onclick = () => { s.close(); AULAS.abrir(d, c.top); };
          a.scrollIntoView({ block: 'nearest', behavior: pxCalmo() ? 'auto' : 'smooth' });
        });
        corpo.querySelector('h3').focus({ preventScroll: true });
      };
      des();
    }).catch(() => toast(navigator.onLine === false ? 'Sem ligação: os casos desta matéria ainda não foram descarregados.' : 'Não foi possível abrir os casos. Tenta outra vez.'));
  }
  return { carregar, abrir, porFazer, feitos };
})();
/* o endereço de um caso (#caso/filosofia/fil-08) abre só esse */
{ const caso = () => { const m = /^#caso\/([a-z0-9]+)\/([a-z0-9-]+)$/.exec(location.hash); if (!m || !FOCO.IDS.includes(m[1])) return; history.replaceState(null, '', location.pathname); DESAFIOS.abrir(m[1], m[2]); }; addEventListener('load', () => setTimeout(caso, 0)); addEventListener('hashchange', caso); }
