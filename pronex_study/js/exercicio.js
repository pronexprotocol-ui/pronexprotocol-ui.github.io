/* Pronex_Study · exercicio.js (9.6) — o que todos os exercícios têm em comum, em Matemática e nas outras matérias:
     teclas      1 a 4 (ou A a D) respondem, V e F em verdadeiro ou falso, Enter segue;
     ouvir       lê a pergunta e as opções e, depois, a explicação (voz do aparelho);
     pergunta    depois de responder, a pergunta fica numa linha no topo enquanto se lê a explicação;
     certeza     «Tenho a certeza», facultativo: no fim mostra o que se acertou por sorte e o que se julgava saber;
     teste       escolher quantas perguntas, que temas e se há tempo;
     caderno     as notas de cada tópico («x96-notas») e as frases guardadas das aulas («x96-frases»). */
const EXE = (() => {
  'use strict';
  const E = s => esc(s), LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
  const cartao = () => document.querySelector('#v-disc:not([hidden]) .xdplay,#v-play:not([hidden]) #qcard'), livre = () => !document.querySelector('.x11sh,.x8sheet,.pxt,.pxgu,#x8onb,.nsheet,dialog[open],.celeb');

  /* ---------- sinal dentro da opção: certo, X ou a letra ---------- */
  const sinal = (letra, estado) => estado === 'ok' ? '<span class="exe-s">' + pxIco('certo', 18) + '<span class="pxsr">Certa: </span></span>' : estado === 'bad' ? '<span class="exe-s">' + pxIco('fechar', 18) + '<span class="pxsr">A tua resposta, errada: </span></span>' : letra ? '<span>' + letra + '</span>' : '';

  /* ---------- teclas ---------- */
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return; const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return; const c = cartao(); if (!c || !livre()) return;
    const zn = '123456789'.includes(e.key) && c.querySelector('.zn-b[data-zn="' + (e.key - 1) + '"]:not(:disabled)'); if (zn) { e.preventDefault(); zn.click(); return; }   // 9.9: os números escolhem a zona
    if (e.key === 'Enter') { if (t && /^(BUTTON|A|SUMMARY)$/.test(t.tagName)) return; const b = c.querySelector('#xd-next,#next:not(:disabled),#falta') || (c.querySelector('.zn-b.on') && c.querySelector('#xd-zr')); if (b && (b.id !== 'next' || c.querySelector('.fb'))) { e.preventDefault(); b.click(); } return; }
    const O = [...c.querySelectorAll('.xdopts:not(.vf) .xdopt:not(:disabled),.opts .opt:not(:disabled)')], V = [...c.querySelectorAll('.xdopts.vf .xdopt:not(:disabled)')], k = e.key.toLowerCase(), i = '1234'.includes(k) ? +k - 1 : 'abcd'.indexOf(k);
    const b = V.length ? (k === 'v' || k === '1' ? V[0] : k === 'f' || k === '2' ? V[1] : null) : i >= 0 ? O[i] : null; if (b) { e.preventDefault(); b.click(); }
  });

  /* ---------- ouvir ---------- */
  const botaoOuvir = (de, nome) => '<button type="button" class="exe-o" data-exouvir="' + de + '" aria-label="' + nome + '">' + pxIco('som', 22) + '</button>';
  const limpo = el => { const c = el.cloneNode(true); c.querySelectorAll('button,svg,.pxsr,small,.xpgain,pre,details,.pxnex').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-exouvir]'); if (!b) return; const c = b.closest('.xdplay,#qcard'); if (!c) return; if (b.getAttribute('aria-pressed') === 'true') { pxCalar(); b.removeAttribute('aria-pressed'); return; }
    const L = b.dataset.exouvir === 'p' ? [...c.querySelectorAll('.xdq,.xdsubq,.ctx,.q')].map(limpo).concat([...c.querySelectorAll('.xdopts:not(.vf) .xdopt,.opts .opt')].map((o, i) => 'ABCD'[i] + ': ' + limpo(o).replace(/^[ABCD](?=\S)/, '') + '.'), [...c.querySelectorAll('.zn-b:not(:disabled)')].map(b => b.getAttribute('aria-label') + '.')) : [...c.querySelectorAll('.xdfb,.fb')].map(limpo);
    const ing = c.querySelector('[data-lingua=en]'); b.setAttribute('aria-pressed', 'true'); pxFalar(L.join('. ').replace(/\.\s*\./g, '.'), ing ? 'en-GB' : 'pt-PT', () => b.removeAttribute('aria-pressed'), () => { b.removeAttribute('aria-pressed'); toast('Este aparelho não tem voz para ler.'); });
  });

  /* ---------- a pergunta à vista depois de responder ---------- */
  let olho = null;
  function pergunta() {
    if (olho) { olho.disconnect(); olho = null; } document.querySelectorAll('.exe-q').forEach(x => x.remove());
    const c = cartao(), q = c && c.querySelector('.xdq,.q'), fb = c && c.querySelector('.xdfb,.fb:not(.summary)'), topo = document.querySelector('#v-disc:not([hidden]) .xdtop,#v-play:not([hidden]) .playtop'); if (!q || !fb || !topo || typeof IntersectionObserver === 'undefined') return;
    const p = document.createElement('button'); p.type = 'button'; p.className = 'exe-q'; p.tabIndex = -1; p.setAttribute('aria-hidden', 'true'); p.textContent = limpo(q); p.onclick = () => q.scrollIntoView({ block: 'center', behavior: pxCalmo() ? 'auto' : 'smooth' }); topo.appendChild(p);
    olho = new IntersectionObserver(L => { const x = L[L.length - 1]; p.classList.toggle('on', !x.isIntersecting && x.boundingClientRect.top < innerHeight / 2); }, { rootMargin: '-' + Math.round(topo.offsetHeight) + 'px 0px 0px 0px' }); olho.observe(q);
  }
  { let q = 0; const v = () => { if (!q) q = requestAnimationFrame(() => { q = 0; const c = cartao(), n = !!(c && c.querySelector('.xdfb,.fb:not(.summary)')), t = c && c.querySelector('.xdq,.q'), k = n && t ? t.textContent : ''; if (k !== v.k) { v.k = k; pergunta(); } }); }; v.k = ''; const a = document.getElementById('conteudo'); if (a) new MutationObserver(v).observe(a, { childList: true, subtree: true }); }

  /* ---------- preparar um teste ---------- */
  // o = { nome, temas: [[id, nome, quantas]], n (o que já lá estava), tempo } → depois({ n, temas, tempo })
  function preparar(o, depois) {
    const U = LS.get('x96-teste', {}), n0 = [10, 20, 40].includes(U.n) ? U.n : 10, t0 = U.tempo ? 1 : 0;
    const s = X11.sheet('Preparar o teste', '<div class="exe-t"><fieldset><legend>Quantas perguntas</legend><div class="exe-op">' + [10, 20, 40].map(n => '<label><input type="radio" name="exn" value="' + n + '"' + (n === n0 ? ' checked' : '') + '><span>' + n + '</span></label>').join('') + '</div></fieldset>'
      + '<fieldset><legend>Tempo</legend><div class="exe-op">' + [[0, 'Sem tempo'], [1, 'Com tempo']].map(x => '<label><input type="radio" name="ext" value="' + x[0] + '"' + (x[0] === t0 ? ' checked' : '') + '><span>' + x[1] + '</span></label>').join('') + '</div><p>Com tempo tens um minuto e meio por pergunta.</p></fieldset>'
      + (o.temas.length > 1 ? '<fieldset><legend>O que sai</legend><div class="exe-tm"><label class="tudo"><input type="checkbox" id="ex-tudo" checked><span>Tudo o que há em ' + E(o.nome) + '</span></label>' + o.temas.map(t => '<label><input type="checkbox" name="exm" value="' + E(t[0]) + '" checked><span>' + E(t[1]) + '</span></label>').join('') + '</div></fieldset>' : '')
      + '<p class="exe-av" role="status"></p><button type="button" class="x8p l w" id="ex-go">Começar o teste</button></div>');
    const q = x => s.sh.querySelector(x), T = [...s.sh.querySelectorAll('[name=exm]')], tudo = q('#ex-tudo'), av = q('.exe-av');
    if (tudo) { tudo.onchange = () => { T.forEach(x => { x.checked = tudo.checked; }); av.textContent = ''; }; T.forEach(x => { x.onchange = () => { tudo.checked = T.every(y => y.checked); av.textContent = ''; }; }); }
    q('#ex-go').onclick = () => { const temas = T.filter(x => x.checked).map(x => x.value); if (T.length && !temas.length) { av.textContent = 'Escolhe pelo menos um tema.'; return; } const r = { n: +q('[name=exn]:checked').value, tempo: +q('[name=ext]:checked').value, temas: T.length && temas.length < T.length ? temas : null }; LS.set('x96-teste', { n: r.n, tempo: r.tempo }); s.close(); depois(r); };
  }
  // relógio de um teste: o elemento mostra o que falta; ao chegar a zero chama acaba()
  let tic = 0; const relogio = (el, ate, acaba) => { clearInterval(tic); const v = () => { if (!el.isConnected) { clearInterval(tic); return; } const s = Math.max(0, Math.round((ate - Date.now()) / 1000)); el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); el.classList.toggle('pouco', s <= 60); if (!s) { clearInterval(tic); acaba(); } }; v(); tic = setInterval(v, 1000); };

  /* ---------- o caderno ---------- */
  // cada conta vê o seu: as notas ficam em { conta: { tópico: nota } } e cada frase diz de quem é (sem conta: «-»)
  const NOTAS = 'x96-notas', FRASES = 'x96-frases', chave = (d, t) => d + ':' + String(t).replace(/~p$/, ''), eu = () => { try { return fbUser && !fbUser.isAnonymous && uid ? uid : '-'; } catch (e) { return '-'; } };
  const minhas = () => { const T = LS.get(NOTAS, {}); return Object.assign({}, T['-'], eu() !== '-' ? T[eu()] : null); }, nota = (d, t) => (minhas()[chave(d, t)] || {}).txt || '';
  function porNota(d, t, nome, txt) { const T = LS.get(NOTAS, {}), N = T[eu()] || (T[eu()] = {}), k = chave(d, t); txt = String(txt || '').slice(0, 6000); if (txt.trim()) N[k] = { txt, nome, em: Date.now() }; else if (minhas()[k]) N[k] = Object.assign({}, minhas()[k], { txt: '', em: Date.now() }); return LS.set(NOTAS, T); }
  const frases = d => LS.get(FRASES, []).filter(f => !f.fora && ((f.u || '-') === '-' || f.u === eu()) && (!d || f.d === d));
  const temFrase = (d, txt) => frases(d).some(f => f.txt === txt);
  function guardarFrase(d, t, nome, txt) { const L = LS.get(FRASES, []), i = L.findIndex(f => f.d === d && f.txt === txt && ((f.u || '-') === '-' || f.u === eu())); if (i >= 0) { const f = L[i]; f.fora = f.fora ? 0 : 1; f.em = Date.now(); LS.set(FRASES, L); return !f.fora; } L.unshift({ u: eu(), d, t: String(t).replace(/~p$/, ''), nome, txt: String(txt).slice(0, 600), em: Date.now() }); LS.set(FRASES, L.slice(0, 500)); return true; }
  // cada frase dá um cartão: a palavra mais comprida fica escondida
  function cartoes(d) { return frases(d).map((f, i) => { const w = (f.txt.match(/[A-Za-zÀ-ÿ]{5,}/g) || []).sort((a, b) => b.length - a.length)[0]; return w ? { id: "fr-" + f.em, tipo: 'flash', front: f.txt.replace(w, '_____'), full: f.txt, word: w, m: { titulo: f.nome || 'As minhas frases', id: 'fr' }, _frase: 1 } : null; }).filter(Boolean); }
  function caderno(d) {
    const nomeD = d ? FOCO.nome(d) : '', N = Object.entries(minhas()).filter(([k, v]) => v.txt && v.txt.trim() && (!d || k.startsWith(d + ':'))).sort((a, b) => b[1].em - a[1].em), F = frases(d);
    const s = X11.sheet('O meu caderno', '<div class="exe-c">' + (!N.length && !F.length ? '<p>Ainda está vazio. Em cada aula podes escrever uma nota tua ou tocar numa frase para a guardares.</p><button type="button" class="x8p l w" data-c="aulas">Abrir as aulas</button>'
      : (F.length ? '<h3>Frases guardadas</h3><ul>' + F.map((f, i) => '<li><button type="button" data-f="' + i + '"><small>' + E(f.nome || nomeD) + '</small>' + E(f.txt) + '</button></li>').join('') + '</ul><button type="button" class="x8p l w" data-c="treinar">Praticar estas frases</button>' : '')
      + (N.length ? '<h3>As minhas notas</h3><ul>' + N.map(([k, v]) => '<li><button type="button" data-n="' + E(k) + '"><small>' + E(v.nome || '') + '</small>' + E(v.txt.slice(0, 220)) + (v.txt.length > 220 ? '…' : '') + '</button></li>').join('') + '</ul>' : '')) + '<p class="exe-nd">O caderno fica guardado neste aparelho.</p></div>');
    const abre = (d1, t) => { s.close(); AULAS.abrir(d1, t, 'aprender'); };
    s.sh.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const f = F[+b.dataset.f]; abre(f.d, f.t); }); s.sh.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const k = b.dataset.n, i = k.indexOf(':'); abre(k.slice(0, i), k.slice(i + 1)); });
    const a = s.sh.querySelector('[data-c=aulas]'), t = s.sh.querySelector('[data-c=treinar]'); if (a) a.onclick = () => { s.close(); go('aprender'); }; if (t) t.onclick = () => { s.close(); XD.treinarCartoes(d || (F[0] || {}).d, cartoes(d)); };
  }
  const tudo = () => ({ notas: minhas(), frases: frases() }), apaga = () => { const T = LS.get(NOTAS, {}); delete T[eu()]; delete T['-']; LS.set(NOTAS, T); LS.set(FRASES, LS.get(FRASES, []).filter(f => (f.u || '-') !== '-' && f.u !== eu())); };
  return { tudo, apaga, sinal, botaoOuvir, preparar, relogio, nota, porNota, frases, temFrase, guardarFrase, cartoes, caderno };
})();
