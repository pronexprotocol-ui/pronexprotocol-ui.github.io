/* Pronex_Study · sugestoes.js (8.1)
   O que a pessoa quer da app e os lembretes (os textos estão em comum/sugestoes.js). Está tudo num cartão de Perfil → Definições.
     objetivos  a pessoa escolhe um ou mais: exames, notas, universidade, trabalhos, portefólio, gosto;
     lembrete   um aviso no telemóvel à hora que a pessoa escolher. Está desligado até ela o ligar. Tocar no aviso abre logo o que ele sugere.
   Fica em «x80-objetivos»: { quer: [ids], vistas: { ideia: data }, lemb: { on, h, f }, em }. Só se acrescenta. */
const SUG = (() => {
  'use strict';
  const CHAVE = 'x80-objetivos', E = s => esc(s), P = window.pxIdeias;
  const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } };
  const guardar = o => { try { localStorage.setItem(CHAVE, JSON.stringify(Object.assign(ler(), o, { em: Date.now() }))); } catch (e) { /* sem espaço */ } };
  const quer = () => (ler().quer || []).filter(q => P.OBJETIVOS.some(o => o.id === q));

  /* ---------- fazer o que o lembrete sugere ---------- */
  function fazer(i) {
    const o = ler(), v = Object.assign({}, o.vistas), x = FOCO.id(), mat = x === 'mat'; v[i.id] = Date.now(); guardar({ vistas: v });
    if (i.vai) { const h = i.vai.replace(/^pronex\//, ''); if (h !== i.vai) location.hash = h; else location.href = '../' + i.vai; return; }
    ({ teste: () => mat ? startSess('sim') : XD.fazer(x, 'teste'), rever: () => mat ? startSess('rev') : XD.fazer(x, 'rev'), cartoes: () => mat ? X10.open() : XD.fazer(x, 'cards'), desafios: () => DESAFIOS.abrir(x), aula: () => AULAS.abrirIndice(x), aprender: () => AULAS.abrirIndice(x), materias: () => go('study'), ideia: escrever })[i.faz]();
  }
  const escrever = () => { profTab = 'defs'; go('profile'); const t = document.querySelector('#x12-st'); if (t) t.focus(); else location.href = '../contacto.html'; };

  /* ---------- escolher os objetivos ---------- */
  const lista = sel => '<div class="sq-l" role="group" aria-label="Objetivos">' + P.OBJETIVOS.map(o => '<button type="button" role="checkbox" aria-checked="' + sel.has(o.id) + '" data-q="' + o.id + '">' + pxPeca({ prova: 'ficha', subida: 'foguetao', livro: 'aula', trabalhos: 'trabalhos', imagem: 'design', curioso: 'ideia' }[o.ic], 56) + '<span>' + E(o.n) + '<small>' + E(o.d) + '</small></span></button>').join('') + '</div>';
  const ligarLista = (el, sel, mudou) => el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const q = b.dataset.q; if (sel.has(q)) sel.delete(q); else sel.add(q); b.setAttribute('aria-checked', String(sel.has(q))); if (mudou) mudou(); });
  function objetivos(fim) {
    const sel = new Set(quer()), s = X11.sheet('O que queres conseguir?', '<p class="muted">Escolhe um ou mais. Podes mudar quando quiseres.</p>' + lista(sel) + '<div class="fm-acts" style="margin-top:20px"><button type="button" class="btn pri" id="sq-ok">Guardar</button></div>');
    ligarLista(s.sh, sel); s.sh.querySelector('#sq-ok').onclick = () => { definir([...sel]); s.close(); if (fim) fim(); };
  }
  const definir = q => { guardar({ quer: q }); enviarLembrete(); };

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
      + '<div class="x8row" id="sq-q"' + (l.on ? '' : ' hidden') + '><div class="rt"><b>Quando</b><small>Às vezes chega mais tarde do que a hora marcada, nunca depois das 22 h.</small></div><select id="sq-f" aria-label="Dias"><option value="s"' + (l.f === 's' ? ' selected' : '') + '>3 dias por semana</option><option value="d"' + (l.f === 'd' ? ' selected' : '') + '>Todos os dias</option></select><select id="sq-h" aria-label="Hora">' + [8, 13, 17, 20].map(h => '<option value="' + h + '"' + (h === l.h ? ' selected' : '') + '>' + h + ' h</option>').join('') + '</select></div></div>';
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
  // tocar num lembrete abre o que ele sugere
  const mostrar = id => { const i = P.IDEIAS.find(x => x.id === id); if (i) fazer(i); };
  { const h = () => { const m = /^#ideia\/([a-z0-9-]+)$/.exec(location.hash); if (!m) return; history.replaceState(null, '', location.pathname + location.search); mostrar(m[1]); }; addEventListener('hashchange', h); addEventListener('load', () => setTimeout(h, 400)); if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.tipo === 'ideia') mostrar(e.data.id); }); }
  // a ideia do dia, para o sino: muda à meia-noite e não repete as que a pessoa já abriu há pouco
  const PECA = { logotipo: 'design', video: 'video', cartaz: 'design', modelo3d: 'modelacao3d', programa: 'python', pedido: 'trabalhos', perfil: 'foto', foto: 'foto', hca: 'quadro', 'curso-duvida': 'comunidade', 'ajudar-app': 'ideia', 'exame-treino': 'teste', 'exame-erros': 'rever', 'notas-cartoes': 'cartoes', 'notas-aula': 'aula' };
  const deHoje = () => { const i = P.ordenar({ quer: quer(), vistas: ler().vistas, tem: {} })[0]; return i ? { id: i.id, t: P.texto(i.t, FOCO.nome(FOCO.id())), p: P.texto(i.p, FOCO.nome(FOCO.id())), b: i.b, peca: PECA[i.id] || 'ideia' } : null; };
  return { quer, definir, objetivos, cartao, ligarCartao, atualizar, deHoje, mostrar };
})();
