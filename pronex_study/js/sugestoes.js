/* Pronex_Study · sugestoes.js (8.0)
   O que a pessoa quer da app e a ideia que lhe aparece no Início (os textos estão em comum/sugestoes.js).
     objetivos  a pessoa escolhe um ou mais: exames, notas, universidade, trabalhos, portefólio, gosto;
     ideia      uma por dia, escolhida pelos objetivos, pelo que tem por rever e pelo que ainda não viu. Pode pedir outra;
     lembrete   um aviso no telemóvel à hora que a pessoa escolher. Está desligado até ela o ligar.
   Fica em «x80-objetivos»: { quer: [ids], vistas: { ideia: data }, lemb: { on, h, f }, em }. Só se acrescenta. */
const SUG = (() => {
  'use strict';
  const CHAVE = 'x80-objetivos', E = s => esc(s), P = window.pxIdeias;
  const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } };
  const guardar = o => { try { localStorage.setItem(CHAVE, JSON.stringify(Object.assign(ler(), o, { em: Date.now() }))); } catch (e) { /* sem espaço */ } };
  const quer = () => (ler().quer || []).filter(q => P.OBJETIVOS.some(o => o.id === q));
  let salto = 0, atual = null, fixa = null;

  /* ---------- a ideia do dia ---------- */
  function ideia(M) {
    const o = ler(), L = P.ordenar({ quer: quer(), vistas: o.vistas, tem: { rever: M && M.rever || 0 } }); if (!L.length) return null;
    if (fixa && !salto) return (atual = fixa); fixa = null;
    if (!atual || salto) { atual = L[salto % L.length]; } else if (!L.includes(atual)) atual = L[0];
    return atual;
  }
  const vista = i => { const o = ler(), v = Object.assign({}, o.vistas); v[i.id] = Date.now(); guardar({ vistas: v }); };
  function html(M) {
    if (!quer().length) return '<section class="sug" aria-labelledby="sug-t">' + pxPeca('alvo', 56) + '<div><h2 id="sug-t">O que queres conseguir com a PRONEX?</h2><p>Diz-nos e passamos a sugerir-te o que fazer a seguir: um exame, um logótipo, um projeto teu.</p><div class="sug-a"><button type="button" class="liga" data-sug="quer">Escolher objetivos</button></div></div></section>';
    const i = ideia(M); if (!i) return ''; const m = FOCO.curto(M ? M.id : FOCO.id());
    return '<section class="sug" aria-labelledby="sug-t">' + pxPeca('ideia', 56) + '<div><h2 id="sug-t">' + E(P.texto(i.t, m)) + '</h2><p>' + E(P.texto(i.p, m)) + '</p><div class="sug-a"><button type="button" class="liga" data-sug="ir">' + E(i.b) + '</button><button type="button" class="liga" data-sug="outra">Outra ideia</button></div></div></section>';
  }
  function fazer(i, M) {
    vista(i); salto = 0; atual = null; fixa = null; const x = M ? M.id : FOCO.id(), mat = x === 'mat';
    if (i.vai) { const h = i.vai.replace(/^pronex_study\//, ''); if (h !== i.vai) location.hash = h; else location.href = '../' + i.vai; return; }
    ({ teste: () => mat ? startSess('sim') : XD.fazer(x, 'teste'), rever: () => mat ? startSess('rev') : XD.fazer(x, 'rev'), cartoes: () => mat ? X10.open() : XD.fazer(x, 'cards'), desafios: () => DESAFIOS.abrir(x), aula: () => FOCO.aulaSeguinte(), aprender: () => AULAS.abrirIndice(x), materias: () => go('study'), ideia: escrever })[i.faz]();
  }
  const escrever = () => { profTab = 'defs'; go('profile'); const t = document.querySelector('#x12-st'); if (t) t.focus(); else location.href = '../contacto.html'; };
  function ligar(el, M, redesenha) {
    el.querySelectorAll('[data-sug]').forEach(b => b.onclick = () => { const a = b.dataset.sug; if (a === 'quer') objetivos(redesenha); else if (a === 'ir') fazer(ideia(M), M); else { salto++; redesenha(); } });
  }

  /* ---------- escolher os objetivos ---------- */
  const lista = sel => '<div class="fe-l" role="group" aria-label="Objetivos">' + P.OBJETIVOS.map(o => '<button type="button" role="checkbox" aria-checked="' + sel.has(o.id) + '" data-q="' + o.id + '">' + pxPeca({ prova: 'ficha', subida: 'foguetao', livro: 'aula', trabalhos: 'trabalhos', imagem: 'design', curioso: 'ideia' }[o.ic], 56) + '<span>' + E(o.n) + '<small>' + E(o.d) + '</small></span></button>').join('') + '</div>';
  const ligarLista = (el, sel, mudou) => el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const q = b.dataset.q; if (sel.has(q)) sel.delete(q); else sel.add(q); b.setAttribute('aria-checked', String(sel.has(q))); if (mudou) mudou(); });
  function objetivos(fim) {
    const sel = new Set(quer()), s = X11.sheet('O que queres conseguir?', '<p class="muted">Escolhe um ou mais. Podes mudar quando quiseres.</p>' + lista(sel) + '<div class="fm-acts" style="margin-top:20px"><button type="button" class="btn pri" id="sq-ok">Guardar</button></div>');
    ligarLista(s.sh, sel); s.sh.querySelector('#sq-ok').onclick = () => { definir([...sel]); s.close(); if (fim) fim(); };
  }
  const definir = q => { salto = 0; atual = null; guardar({ quer: q }); enviarLembrete(); };

  /* ---------- lembretes no telemóvel ----------
     As regras publicadas só aceitam «toks» no documento data/users/{uid}/push; por isso o pedido de lembrete é uma entrada curta desse mapa
     («d17.exames.portugues»: todos os dias às 17 h). Nunca se confunde com um token, que tem mais de cem letras. Quem envia é .github/pronex/lembretes.mjs. */
  const lemb = () => Object.assign({ on: false, h: 17, f: 's' }, ler().lemb);
  const pode = () => !!(typeof FB !== 'undefined' && FB && FB.app && typeof fbUser !== 'undefined' && fbUser && !fbUser.isAnonymous && 'Notification' in window && 'PushManager' in window);
  async function enviarLembrete() {
    const l = lemb(); if (!pode()) return false; if (!l.on && !ler().lembEnv) return true;
    const F = FB.Fs, ref = fdoc('data/users/' + uid + '/push'), v = l.f + l.h + '.' + (quer()[0] || 'notas') + '.' + FOCO.id();
    try { if (l.on) await F.setDoc(ref, { toks: { lembrete: v }, upd: F.serverTimestamp() }, { merge: true }); else await F.updateDoc(ref, { 'toks.lembrete': F.deleteField(), upd: F.serverTimestamp() }); guardar({ lembEnv: l.on ? v : '' }); return true; } catch (e) { return false; }
  }
  // ao mudar de matéria ou de objetivo, o lembrete fala do que interessa agora
  const atualizar = () => { const l = lemb(); if (l.on && ler().lembEnv !== l.f + l.h + '.' + (quer()[0] || 'notas') + '.' + FOCO.id()) enviarLembrete(); };
  function cartao() {
    const l = lemb(), Q = quer().map(q => P.OBJETIVOS.find(o => o.id === q).n);
    return '<div class="x8card" id="sq-c"><h3 aria-level="2">Objetivos e lembretes</h3><div class="x8row"><div class="rt"><b>O que queres conseguir</b><span>' + (Q.length ? E(Q.join(', ')) : 'Ainda não escolheste') + '</span></div><button type="button" class="btn" id="sq-m">' + (Q.length ? 'Mudar' : 'Escolher') + '</button></div>'
      + '<label class="x8row"><div class="rt"><b>Lembrete com uma ideia</b><span>Um aviso curto no telemóvel, só nos dias em que ainda não estudaste</span></div><input type="checkbox" class="x11sw" id="sq-on"' + (l.on ? ' checked' : '') + '></label>'
      + '<div class="x8row" id="sq-q"' + (l.on ? '' : ' hidden') + '><div class="rt"><b>Quando</b></div><select id="sq-f" aria-label="Dias"><option value="s"' + (l.f === 's' ? ' selected' : '') + '>3 dias por semana</option><option value="d"' + (l.f === 'd' ? ' selected' : '') + '>Todos os dias</option></select><select id="sq-h" aria-label="Hora">' + [8, 13, 17, 20].map(h => '<option value="' + h + '"' + (h === l.h ? ' selected' : '') + '>' + h + ' h</option>').join('') + '</select></div></div>';
  }
  function ligarCartao(el, redesenha) {
    const q = s => el.querySelector(s); if (!q('#sq-c')) return; q('#sq-m').onclick = () => objetivos(redesenha);
    const muda = () => { guardar({ lemb: { on: q('#sq-on').checked, h: +q('#sq-h').value, f: q('#sq-f').value } }); q('#sq-q').hidden = !q('#sq-on').checked; };
    q('#sq-on').onchange = async e => {
      if (!e.target.checked) { muda(); await enviarLembrete(); return; }
      if (!pode()) { e.target.checked = false; toast(!('Notification' in window) || !('PushManager' in window) ? 'Este navegador não recebe avisos. Instala a app no ecrã principal e volta aqui.' : 'Entra com a tua conta para receberes lembretes.'); return; }
      const p = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission(); if (p !== 'granted') { e.target.checked = false; toast('O telemóvel não deu autorização para avisos. Podes mudar isso nas definições do navegador.'); return; }
      try { localStorage.setItem('x8-push', '1'); } catch (x) { } muda(); const a = await X13P.register(true), b = a && await enviarLembrete(); if (!b) { e.target.checked = false; muda(); toast('Não foi possível ligar os lembretes. Tenta outra vez daqui a pouco.'); } else toast('Lembretes ligados.');
    };
    q('#sq-h').onchange = q('#sq-f').onchange = () => { muda(); enviarLembrete(); };
  }
  // um lembrete abre o Início com a ideia que dizia o aviso
  function mostrar(id) { const i = P.IDEIAS.find(x => x.id === id); if (!i) return; atual = i; salto = 0; fixa = i; if (view === 'home') refresh(); else go('home'); scrollTo(0, 0); }
  { const h = () => { const m = /^#ideia\/([a-z0-9-]+)$/.exec(location.hash); if (!m) return; history.replaceState(null, '', location.pathname + location.search); mostrar(m[1]); }; addEventListener('hashchange', h); addEventListener('load', () => setTimeout(h, 400)); if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.tipo === 'ideia') mostrar(e.data.id); }); }
  return { mostrar, quer, definir, objetivos, lista, ligarLista, html, ligar, cartao, ligarCartao, atualizar, ler };
})();
