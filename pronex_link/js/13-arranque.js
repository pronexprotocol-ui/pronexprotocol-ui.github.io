/* Pronex_Link · 13-arranque.js
   Pinta a app (`desenhar`), as barras de navegação, liga os campos (pesquisa, tarefas, perguntas, conversa)
   e arranca. É o último ficheiro a carregar. */
'use strict';
// o tema automático segue o sistema, também quando muda com a app aberta
try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (DB && DB.tema === 'auto') aplicarTema(); }); } catch (e) { /* navegador antigo */ }
function aplicarTema() {
  if (!DB) return;
  const comum = window.pxTemaComum ? window.pxTemaComum() : null; if (comum && DB.tema !== comum) DB.tema = comum;   // 0.19: tema comum ao site e ao Study
  const claro = DB.tema === 'claro' || (DB.tema === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches), h = document.documentElement;
  h.classList.toggle('poupar', poupanca());
  h.classList.toggle('claro', claro); h.classList.toggle('contraste', altoContraste());
  const m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', claro ? '#F4F6FF' : '#0A0F2C');
}
function pintarBarras() {
  const eu = Loja.eu(); if (!eu) return;
  const av = Loja.avisosPorLer() + AvisosStudy.porLer(), pontos = { conversas: Loja.totalNaoLidas() + Loja.salasPorLer(), trabalhos: Loja.convites().length };
  window.pxMenu.pintar({ v: NAV.v, pontos, avisos: av });
  guardarResumo(eu, pontos, av);
  // Faixa no topo: na demonstração diz quem está a usar a app; com conta, só aparece se a conta estiver suspensa.
  const sp = Loja.bloqueadoPorSuspensao();
  $('#demo').hidden = Nuvem.ativa() && !sp;
  $('#demo').classList.toggle('susp', !!sp);
  const trocar = Nuvem.ativa() ? '' : '<button type="button" data-a="trocar">Trocar</button>';
  $('#demo').innerHTML = (sp ? '<span>' + esc(sp) + '</span>' : Nuvem.ativa() ? '' : '<span>Demonstração. Estás a usar a app como <b>' + esc(eu.nome) + '</b>' + (/[.!?]$/.test(eu.nome) ? '' : '.') + '</span>') + trocar;
}
// 5.0: passagens que vêm da outra parte: #perguntar abre «Fazer uma pergunta» já preenchida; #procurar abre a pesquisa com o texto
let PASSAGEM = /^#(perguntar|procurar|perfil-definicoes|estudo-sessoes|area\/[a-z0-9]{1,12})$/.test(location.hash) ? location.hash : '';
if (PASSAGEM === '#perguntar') NAV = { v: 'estudo', sub: null };
if (PASSAGEM === '#estudo-sessoes') { NAV = { v: 'estudo', sub: null }; F.estSeg = 'sessoes'; }   // 9.16: vem de «Perguntar ao Nex»
if (PASSAGEM === '#perfil-definicoes') NAV = { v: 'perfil', sub: null };
// #area/video (do Início): os pedidos já filtrados por essa área
if (/^#area/.test(PASSAGEM)) NAV = { v: 'pedidos', sub: null };
function tratarPassagem() {
  const p = PASSAGEM; if (!p) return; PASSAGEM = '';
  if (p === '#perfil-definicoes') { F.perfTab = 'defs'; desenhar(true); return; }
  if (p === '#estudo-sessoes') { F.estSeg = 'sessoes'; ir('estudo'); return; }
  if (/^#area\//.test(p)) { const a = p.slice(6); if (AREAS.some(x => x.id === a)) ACOES['ir-area']({ area: a }); return; }
  if (p === '#perguntar') { PERG = pxPerguntaLer(); F.estSeg = 'duvidas'; if (NAV.v !== 'estudo') ir('estudo'); setTimeout(() => ACOES['nova-duvida'](), 60); }
  else { PROCURA = pxProcuraLer() || ''; setTimeout(() => ACOES.procurar(), 60); }
}
window.addEventListener('hashchange', () => { if (/^#(perguntar|procurar|perfil-definicoes|estudo-sessoes|area\/[a-z0-9]{1,12})$/.test(location.hash)) { PASSAGEM = location.hash; if (DB && Loja.eu()) tratarPassagem(); } });
window.pxMenu.abrir = v => ACOES.ir({ v });   // a mesma ação dos outros botões: fecha folhas e repõe os separadores do ecrã
window.pxMenu.procurar = () => ACOES.procurar({});
window.pxMenu.avisos = () => ACOES.avisos({});
window.pxMenu.aoTema = v => { if (DB) Loja.tema(v); document.documentElement.classList.toggle('claro', v === 'claro'); aplicarTema(); };
// O nome que o ecrã tem no menu (js/marca.js)
// O resumo do dia, para o Início da PRONEX (o site) mostrar «O teu dia» (js/marca.js, pxResumo). Só números. Na demonstração não se guarda.
function guardarResumo(eu, pontos, avisos) {
  if (!Nuvem.ativa()) return;
  const emCurso = Loja.emCurso(), aTratar = emCurso.filter(p => /^(Tens |Falta |Confirma )/.test(proximoPasso(p))).length;
  const nAv = Loja.avaliacoes(DB.eu).length;
  window.pxResumo({ nome: String(eu.nome || '').slice(0, 30), trabalhos: emCurso.length, aTratar, avisos, pontos, perfil: { concluidos: Loja.concluidos(DB.eu), media: nAv ? Math.round(Loja.media(DB.eu) * 10) / 10 : 0, portefolio: Loja.portefolio(DB.eu).length, ligacoes: Loja.ligados(DB.eu).length, selos: Loja.selos(DB.eu).map(s => [s.nome, s.desc]) } });
}
// Ao mudar de ecrã para um que mostra a rede, pede ao servidor o que mudou (a rede não chega em tempo real).
let ultimoEcraRede = '';
function talvezCarregarRede() {
  if (!Nuvem.ativa() || Nuvem.estado() !== 'dentro' || !NAV) return;
  const sub = NAV.sub || {}, rede = ['trabalhos', 'inicio', 'freelancers', 'perfil', 'estudo', 'conversas'].includes(NAV.v) || ['post', 'mural', 'grupo', 'vaga', 'pessoa', 'duvida', 'sessao', 'sala'].includes(sub.t) || (NAV.v === 'pedidos' && F.pedSeg === 'vagas');
  const k = NAV.v + '/' + (sub.t || '') + '/' + (sub.id || sub.uid || '') + '/' + F.pedSeg + '/' + F.redeSeg + '/' + F.estSeg;
  if (rede && k !== ultimoEcraRede) Nuvem.carregarRede(); ultimoEcraRede = k;
}
// 9.0: nas Definições e na Conta vê-se só a lista dos temas
const TEMA = { tema: '' }, PECAD = { 'Aparência': 'design', Acessibilidade: 'texto', 'O que achas da app?': 'ideia', Privacidade: 'cadeado', 'As tuas respostas rápidas': 'texto', Avisos: 'sino', '«Visto» nas conversas': 'comunidade', 'Alertas de pedidos novos': 'megafone', 'Pessoas bloqueadas': 'cuidado', Ajuda: 'pergunta', 'Alguém te incomoda?': 'cuidado', 'Cópia dos teus dados': 'nuvem', 'Apagar a conta': 'cuidado' };
/* 9.6: enquanto o servidor não responde (ou sem internet), vê-se o que já lá estava da última vez, com a hora. É só para ver: nada se escreve a partir daqui */
const ECRAS_VISTOS = ['trabalhos', 'pedidos', 'inicio', 'freelancers', 'estudo', 'conversas']; let vistoRelogio = 0;
function vistoAntes(ent, k) {
  if (k !== 'n-carregar' && k !== 'n-erro' || !ECRAS_VISTOS.includes(NAV.v)) return false;
  const q = k + '-' + NAV.v; if (ent.dataset.q === q && ent.dataset.k === 'visto') return true;
  if (ent.dataset.semv === q) return false;   // já se procurou e não há nada guardado deste ecrã
  ent.dataset.q = q;
  pxVisto.ler(NAV.v).then(x => {
    if (ent.hidden || ent.dataset.q !== q) return; if (!x || !x.h) { ent.dataset.semv = q; ent.dataset.k = ''; desenhar(true); return; }
    const d = new Date(x.t), hoje = d.toDateString() === new Date().toDateString(), h = d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }), quandoFoi = (hoje ? 'hoje' : 'a ' + d.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' })) + ' às ' + h, mudou = ent.dataset.k !== 'visto' || ent.dataset.e !== NAV.v;
    ent.removeAttribute('data-pre'); ent.dataset.k = 'visto'; ent.dataset.e = NAV.v;
    if (mudou) { ent.innerHTML = '<div class="visto-a" role="status" hidden></div><div class="shell"><div class="main"><div class="view ja-visto" inert></div></div></div>'; ent.querySelector('.ja-visto').innerHTML = x.h; window.scrollTo(0, 0); ent.onclick = e => { if (ent.dataset.k === 'visto' && !e.target.closest('.visto-a')) toast('Sem ligação ao servidor: por agora só dá para ver.'); }; }
    const a = ent.firstChild, diz = porque => { a.hidden = false; a.innerHTML = '<p><b>Sem ligação ao servidor.</b> Estás a ver o que havia ' + esc(quandoFoi) + '. ' + (porque ? esc(porque) : '') + '</p><button type="button" class="btn pri" data-a="recarregar">Tentar outra vez</button>'; };
    clearTimeout(vistoRelogio); if (k === 'n-erro') diz(''); else vistoRelogio = setTimeout(() => { if (!ent.hidden && ent.dataset.k === 'visto') diz(''); }, navigator.onLine === false ? 300 : 7000);
  });
  return true;
}
function desenhar(topo) {
  if (!topo && window.pxSossego && pxSossego('desenhar', () => desenhar())) return;   // dados que chegam da rede não trocam o botão debaixo do dedo
  talvezCarregarRede();
  const eu = DB && (!Nuvem.ativa() || Nuvem.estado() === 'dentro') ? Loja.eu() : null, app = $('#app'), ent = $('#entrada');
  if (eu && ligacaoSemPerfil()) topo = true;
  if (!eu || faltaPerfil()) {   // 9.13: com a conta de Estudar abrem-se as conversas e as publicações; os outros ecrãs pedem o perfil de Trabalhos
    app.hidden = true; ent.hidden = false;
    $('#tabbar').hidden = false; window.pxMenu.pintar({ v: NAV.v });   // 0.26: na entrada também há menu, para voltar ao Início ou ir estudar
    const k = chaveEntrada(); if (vistoAntes(ent, k)) return;
    if (ent.dataset.k !== k) { ent.dataset.k = k; ent.removeAttribute('data-pre'); ent.innerHTML = ecraEntrada(); ligarEntrada(); window.scrollTo(0, 0); }
    return;
  }
  talvezGuia();
  ent.hidden = true; ent.innerHTML = ''; ent.dataset.k = ''; pxVisto.pronto(ent); clearTimeout(vistoRelogio); app.hidden = false; $('#tabbar').hidden = false;
  if (verApagarAgendado()) { desenhar(true); return; }
  if (abrirLigacao()) topo = true;
  if (PASSAGEM) tratarPassagem();
  filtrosGuardar();
  // guarda o foco e o texto por enviar, para os repor depois de pintar
  const v = $('#vista'), ativo = document.activeElement, fid = ativo && ativo.id && v.contains(ativo) ? ativo.id : '', pos = fid && ativo.selectionStart != null ? ativo.selectionStart : null;
  // o que se está a escrever em qualquer caixa do ecrã sobrevive a uma nova pintura (por exemplo, quando chegam dados novos)
  const porEnviar = {}; v.querySelectorAll('textarea[id], input[id]:not([type=file]):not([type=checkbox]):not([type=radio]):not([type=search])').forEach(el => { if (el.value) porEnviar[el.id] = el.value; });
  // conversa: guarda onde estava a lista de mensagens (se estava no fim, fica no fim quando chegam mensagens novas)
  const ch0 = $('#chat'), chFim = !ch0 || ch0.scrollHeight - ch0.scrollTop - ch0.clientHeight < 90, chTop = ch0 ? ch0.scrollTop : 0, chId = ch0 && NAV.sub ? NAV.sub.id : '', lv0 = $('#cv-lista'), lvTop = lv0 ? lv0.scrollTop : 0;
  const emChat = NAV.v === 'conversas' && !(NAV.sub && NAV.sub.t === 'pessoa');
  document.body.classList.toggle('modo-chat', emChat);
  document.body.classList.toggle('chat-aberto', emChat && !!NAV.sub);
  pintarBarras();
  v.innerHTML = NAV.v === 'pedidos' ? ecraPedidos() : NAV.v === 'freelancers' ? ecraRede() : NAV.v === 'estudo' ? ecraEstudo() : NAV.v === 'conversas' ? ecraConversas() : NAV.v === 'perfil' ? ecraPessoa(DB.eu) : NAV.v === 'trabalhos' ? ecraTrabalhos() : ecraInicio();
  if (!NAV.sub && Nuvem.ativa() && ECRAS_VISTOS.includes(NAV.v)) pxVisto.guardar(NAV.v, v.innerHTML);
  if (!NAV.sub && NAV.v === CASA) { const c = v.querySelector('.pxp9'); if (c) pxVisto.primeiro('<div class="shell"><div class="main"><div class="view">' + c.outerHTML + '</div></div></div>'); }
  const le = $('#df-le', v); if (le) pxLeituraLigar(le, k => { if (k === 't') Loja.texto(pxLeitura.v.t > 100 ? 'grande' : 'normal'); aplicarTema(); if (k !== 'f') desenhar(); });   // 9.6: letra, contraste e poupança, iguais em toda a app
  if (NAV.v === 'perfil' && !NAV.sub && (F.perfTab === 'defs' || F.perfTab === 'conta')) pxDobrar(v, [...v.querySelectorAll('.perfil-c .card')].filter(c => c.querySelector(':scope>h2')), PECAD, TEMA);
  if (topo && !poupanca()) { v.classList.remove('entra'); void v.offsetWidth; v.classList.add('entra'); } // ao mudar de ecrã, o conteúdo entra com suavidade
  if (poupanca()) v.querySelectorAll('img[loading="lazy"]').forEach(im => { const b = document.createElement('button'); b.type = 'button'; b.className = 'img-poupada'; b.textContent = 'Mostrar imagem'; b.addEventListener('click', ev => { ev.stopPropagation(); b.replaceWith(im); }); im.replaceWith(b); });
  v.querySelectorAll('.seg,.filtros').forEach(l => { const a = l.querySelector('[aria-pressed="true"]'); if (a && l.scrollWidth > l.clientWidth) l.scrollLeft = Math.max(0, a.offsetLeft - l.offsetLeft - 20); });   // o separador escolhido fica à vista
  pintarContagem(); document.title = 'PRONEX';
  try { const h = hashDe(NAV); if (location.hash !== h) history.replaceState(null, '', h); } catch (e) { /* sem histórico */ }
  verNovidades();
  if (!topo) Object.keys(porEnviar).forEach(id => { const el = document.getElementById(id); if (el) el.value = porEnviar[id]; });
  if (fid && !topo) { const el = document.getElementById(fid); if (el) { el.focus({ preventScroll: true }); if (pos != null) try { el.setSelectionRange(pos, pos); } catch (e) { /* campo sem cursor */ } } }
  if (emChat) {
    const ch = $('#chat'), lv = $('#cv-lista'); if (lv) lv.scrollTop = lvTop; window.scrollTo(0, 0);
    if (ch) { const fim = topo || chFim || chId !== (NAV.sub ? NAV.sub.id : ''); ch.scrollTop = fim ? ch.scrollHeight : chTop; if (fim) { requestAnimationFrame(() => { ch.scrollTop = ch.scrollHeight; }); ch.querySelectorAll('img').forEach(i => { if (!i.complete) i.addEventListener('load', () => { ch.scrollTop = ch.scrollHeight; }, { once: true }); });
      /* 9.16: a letra e a caixa de escrever acabam de chegar depois, e a última mensagem ficava meia tapada. Fica-se no fim até a pessoa mexer na conversa. */
      if (window.ResizeObserver) { const o = new ResizeObserver(() => { if (ch.isConnected) ch.scrollTop = ch.scrollHeight; else o.disconnect(); }); o.observe(ch); [...ch.children].forEach(e => o.observe(e)); ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(n => ch.addEventListener(n, () => o.disconnect(), { once: true, passive: true })); } } }
    if (NAV.sub && NAV.sub.t === 'conversa') Loja.marcarLida(NAV.sub.id); else if (NAV.sub && NAV.sub.t === 'sala') Loja.marcarLidaSala(NAV.sub.id);
  } else if (topo) window.scrollTo(0, 0);
  if (Loja.semEspaco()) toast('Este aparelho está sem espaço: a última alteração pode não ter ficado guardada.');
}
// 9.3: da primeira vez em Trabalhos e em Comunidade: o vídeo (com «Passar à frente») e, em Trabalhos, a volta guiada pelo Nex. Espera que não haja nenhuma folha aberta
const FILMES1 = { trabalhos: ['trabalhos', 'Como funcionam os Trabalhos'], pedidos: ['trabalhos', 'Como funcionam os Trabalhos'], inicio: ['comunidade', 'Para que serve a Comunidade'] };
let guiaPedido = false;
function talvezGuia() {
  const f = FILMES1[NAV.v], ocupado = () => document.querySelector('.folha,.pxt,.pxgu,.pxmov'); if (guiaPedido || !window.pxGuia || !f || NAV.sub || pxGuia.visto('v', f[0]) || ocupado()) return; guiaPedido = true;
  setTimeout(() => { guiaPedido = false; if (ocupado() || !DB || !Loja.eu() || FILMES1[NAV.v] !== f || NAV.sub) return; pxGuia.primeira({ id: f[0], video: f[0], titulo: f[1], depois: viu => { if (viu && f[0] === 'trabalhos') setTimeout(() => pxGuia.volta('freelancer', null, true), 350); } }); }, 2200);
}
function ligarEntrada() {
  const tipoRadios = f => { const g = $('[role=radiogroup]', f); if (!g) return null; radios(g); g.addEventListener('mudou', e => { const prof = e.detail.dataset.tipo === 'professor'; $('#en-cl').textContent = prof ? 'Matéria ou área' : 'Ano e curso'; $('#en-curso').placeholder = prof ? 'Matemática' : '11.º, Multimédia'; const pr = $('#en-prof'); if (pr) pr.hidden = !prof; }); return g; };
  const erro = t => { const er = $('#en-erro'); if (er) { er.textContent = t; er.hidden = !t; } else toast(t); };
  // o aviso leva ao campo que falta e desaparece assim que a pessoa o corrige
  const faltaEm = t => { const e = /nome/i.test(t) ? $('#en-nome') : /13|idade/i.test(t) ? $('#en-idade') : /regras/i.test(t) ? $('#en-regras') : /email/i.test(t) ? $('#en-email') : null; if (e) e.focus(); };
  { const f = $('#entrada form'); if (f) f.addEventListener('input', () => { const er = $('#en-erro'); if (er && !er.hidden) { er.textContent = ''; er.hidden = true; } }); }
  // modo de demonstração
  const fd = $('#f-entrada');
  if (fd) {
    const g = tipoRadios(fd);
    fd.addEventListener('submit', e => {
      e.preventDefault();
      const r = Loja.criarPerfil({ nome: $('#en-nome').value, tipo: $('[aria-checked=true]', g).dataset.tipo, curso: $('#en-curso').value, idade: $('#en-idade').checked, regras: $('#en-regras').checked });
      if (r.erro) { faltaEm(r.erro); return erro(r.erro); }
      ir(CASA); if (!Loja.guiaVisto()) { Loja.verGuia(); ACOES.guia(); }
    });
  }
  // conta: entrar com email
  const fe = $('#f-email');
  if (fe) fe.addEventListener('submit', async e => {
    e.preventDefault(); const b = $('.btn.pri', fe); b.disabled = true; erro('');
    try { await Nuvem.entrarEmail($('#en-email').value, $('#en-pass').value); } catch (x) { erro(Nuvem.msgErro(x)); }
    b.disabled = false;
  });
  // conta: criar o perfil na primeira entrada
  const fp = $('#f-perfil');
  if (fp) ligarPerfil(fp, () => { ir(CASA); if (!Loja.guiaVisto()) { Loja.verGuia(); ACOES.guia(); } });
}
// O formulário do perfil (ecrã de entrada e folha de quem só tem conta em Estudar): `feito` corre depois de o perfil existir
function ligarPerfil(fp, feito) {
  const er = $('.erro', fp), erro = t => { er.textContent = t; er.hidden = !t; }, g = $('[role=radiogroup]', fp); radios(g);
  g.addEventListener('mudou', e => { const prof = e.detail.dataset.tipo === 'professor'; $('#en-cl', fp).textContent = prof ? 'Matéria ou área' : 'Ano e curso'; $('#en-curso', fp).placeholder = prof ? 'Matemática' : '11.º, Multimédia'; const pr = $('#en-prof', fp); if (pr) pr.hidden = !prof; });
  const faltaEm = t => { const e = /nome/i.test(t) ? $('#en-nome', fp) : /13|idade/i.test(t) ? $('#en-idade', fp) : /regras|caixas/i.test(t) ? $('#en-regras', fp) : null; if (e && e.type !== 'hidden') e.focus(); };
  fp.addEventListener('submit', async e => {
    e.preventDefault(); const b = $('.btn.pri', fp); b.disabled = true; erro('');
    try {
      const r = await Nuvem.criarPerfil({ nome: $('#en-nome', fp).value, tipo: $('[aria-checked=true]', g).dataset.tipo, curso: $('#en-curso', fp).value, idade: $('#en-idade', fp).checked, regras: $('#en-regras', fp).checked });
      if (r.erro) { faltaEm(r.erro); erro(r.erro); } else feito();
    } catch (x) { erro('Não foi possível criar o perfil (' + ((x && x.code) || 'erro') + ').'); }
    b.disabled = false;
  });
}
// campos que filtram listas
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'ped-q') { F.pedQ = t.value; desenhar(); }
  else if (t.id === 'pes-q') { F.pesQ = t.value; desenhar(); }
  else if (t.id === 'pn-q') { F.pnQ = t.value; desenhar(); }
  else if (t.id === 'dv-q') { F.estQ = t.value; desenhar(); }
  else if (t.id === 'cv-q') { F.cvQ = t.value; desenhar(); }
  else if (t.id === 'msg-t') { t.style.height = 'auto'; t.style.height = Math.min(140, t.scrollHeight + 2) + 'px'; }
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'ped-ord') { F.pedOrd = t.value; desenhar(); }
  if (t.id === 'ped-fmt') { F.pedFmt = t.value; desenhar(); }
  else if (t.id === 'pes-disp') { F.pesDisp = t.checked; desenhar(); }
  else if (t.id === 'pes-guard') { F.pesGuard = t.checked; desenhar(); }
  else if (t.id === 'vaga-tipo') { F.vagaTipo = t.value; desenhar(); }
  else if (t.id === 'pes-ord') { F.pesOrd = t.value; desenhar(); }
  else if (t.id === 'dv-mat') { F.estMat = t.value; desenhar(); }
  else if (t.id === 'dv-exame') { F.estExame = t.value; desenhar(); }
  else if (t.id === 'dv-estado') { F.estEstado = t.value; desenhar(); }
  else if (t.id === 'pes-escola') { F.pesEscola = t.checked; desenhar(); }
  else if (t.id === 'ped-escola') { F.pedEscola = t.checked; desenhar(); }
  else if (t.dataset.flag) { const f = Object.assign({}, FLAGS, { [t.dataset.flag]: t.checked }); (Nuvem.ativa() ? Nuvem.guardarFlags(f) : Promise.resolve((DB.flags = f, Loja.gravarJa()))).then(() => { FLAGS = f; registar('link_flag', t.dataset.flag + '=' + t.checked, ''); toast((t.checked ? 'Ligado: ' : 'Desligado: ') + FLAGS_NOMES[t.dataset.flag]); desenhar(); }, () => { t.checked = !t.checked; toast('Não foi possível mudar.'); }); }
  else if (t.dataset.tarefa) { const r = Loja.marcarTarefa(t.dataset.pd, t.dataset.tarefa); if (r.erro) toast(r.erro); desenhar(); }
  else if (t.id === 'msg-img' && t.files[0]) { // imagem enviada na conversa
    try { const est = !!Loja.canalDe(t.form.dataset.id), img = est ? await lerImagemPequena(t.files[0]) : await lerImagem(t.files[0]), r = t.form.id === 'escrever-sala' ? Loja.enviarSala(t.form.dataset.id, '', img) : Loja.enviarMensagem(t.form.dataset.id, '', img); if (r.erro) toast(r.erro); } catch (er) { toast(er.message); }
    desenhar();
  }
});
// formulários que vivem dentro dos ecrãs (os das folhas ligam-se quando a folha abre)
function enviarMsg(form) {
  const t = $('#msg-t', form), texto = t.value;
  if (!texto.trim()) return;
  if (form.id === 'escrever-sala') return verificarAntes([texto], () => { const rs = RESPOSTA && RESPOSTA.c === form.dataset.id, r = Loja.enviarSala(form.dataset.id, rs ? comCitacao(RESPOSTA, texto) : texto, ''); if (r.erro) return toast(r.erro); if (rs) RESPOSTA = null; const n0 = $('#msg-t'); if (n0) n0.value = ''; desenhar(true); const n = $('#msg-t'); if (n) { n.value = ''; n.focus({ preventScroll: true }); } });
  verificarAntes([texto], () => {
    const r = Loja.enviarMensagem(form.dataset.id, texto, '', RESPOSTA && RESPOSTA.c === form.dataset.id ? RESPOSTA : null);
    if (r.ok) RESPOSTA = null;
    if (r.erro) return toast(r.erro);
    if (r.ok) { const n0 = $('#msg-t'); if (n0) n0.value = ''; desenhar(); const n = $('#msg-t'); if (n) { n.value = ''; n.focus({ preventScroll: true }); } }
  });
}
document.addEventListener('submit', e => {
  const f = e.target;
  if (soEstudo() && !['escrever-sala', 'f-comm', 'f-perfil'].includes(f.id) && !f.closest('.folha')) { e.preventDefault(); return pedirPerfil(); }
  if (f.id === 'escrever' || f.id === 'escrever-sala') { e.preventDefault(); enviarMsg(f); }
  else if (f.id === 'f-tarefa') { e.preventDefault(); const t = $('#tarefa-t', f), dt = $('#tarefa-d', f), r = Loja.juntarTarefa(f.dataset.pd, t.value, dt ? dt.value : ''); if (r.erro) return toast(r.erro); t.value = ''; if (dt) dt.value = ''; desenhar(); const n = $('#tarefa-t'); if (n) n.focus({ preventScroll: true }); }
  else if (f.id === 'f-pergunta') { e.preventDefault(); const t = $('#pergunta-t', f), v = t.value; verificarAntes([v], () => { const r = Loja.perguntar(f.dataset.pd, v); if (r.erro) return toast(r.erro); const n = $('#pergunta-t'); if (n) n.value = ''; toast('Pergunta publicada'); desenhar(); }); }
  else if (f.id === 'f-com') { e.preventDefault(); const i = f.querySelector('input'), t = i.value; verificarAntes([t], () => { const r = Loja.comentar(f.dataset.id, t, i.dataset.resp || ''); if (r.erro) toast(r.erro); else { i.value = ''; delete i.dataset.resp; desenhar(); } }); }
  else if (f.id === 'f-comm') { e.preventDefault(); const i = f.querySelector('input'), t = i.value; verificarAntes([t], () => { const r = Loja.comentarMural(f.dataset.id, t); if (r.erro) toast(r.erro); else { const n = document.getElementById(i.id); if (n) n.value = ''; i.value = ''; desenhar(); } }); }
  else if (f.id === 'f-mentor') { e.preventDefault(); const t = $('#mentor-t', f); verificarAntes([t.value], () => { if (resultado(Loja.notaMentor(f.dataset.pd, t.value), null, 'Nota juntada')) { t.value = ''; desenhar(); } }); }
  else if (f.id === 'f-desafio') {
    e.preventDefault(); const t = $('#ds-t', f).value.trim(), x = $('#ds-x', f).value.trim(), a = $('#ds-a', f).value, ate = $('#ds-d', f).value;
    let d = null;
    if (t) { if (!x || !/^\d{4}-\d{2}-\d{2}$/.test(ate) || ate < hojeISO()) return toast('Escreve o desafio e uma data de fim a partir de hoje.'); const fl = filtroPublicacao(t + ' ' + x); if (fl) return toast(fl); d = { titulo: t.slice(0, 80), texto: x.slice(0, 400), area: a, ate }; }
    (Nuvem.ativa() ? Nuvem.guardarDesafio(d) : Promise.resolve((DB.desafio = d, Loja.gravarJa()))).then(() => { DB.desafio = d; registar('link_desafio', d ? d.titulo : 'tirado', ''); toast(d ? 'Desafio guardado' : 'Desafio tirado'); desenhar(); }, () => toast('Não foi possível guardar.'));
  }
  else if (f.id === 'f-respostas') { e.preventDefault(); const l = [...new Set($('#rr-l', f).value.split('\n').map(x => x.trim().slice(0, 60)).filter(x => x.length >= 2))].slice(0, 5); const fl = filtroPublicacao(l.join(' ')); if (fl) return toast(fl); try { localStorage.setItem('pl-respostas', JSON.stringify(l)); } catch (x) { /* sem acesso */ } toast('Respostas guardadas'); }
  else if (f.id === 'f-reuniao') { e.preventDefault(); const dt = $('#ru-d', f).value, h = $('#ru-h', f).value, quando = dt && h ? new Date(dt + 'T' + h).getTime() : 0; if (resultado(Loja.marcarReuniao(f.dataset.c, quando, $('#ru-o', f).value), $('.erro', f), 'Reunião marcada')) desenhar(); }
  else if (f.id === 'f-palavras') {
    e.preventDefault(); const l = [...new Set($('#pp-l', f).value.split('\n').map(normPalavra).filter(x => x.length >= 2))].slice(0, 200);
    (Nuvem.ativa() ? Nuvem.guardarPalavras(l) : Promise.resolve((DB.palavras = l, Loja.gravarJa()))).then(() => { PALAVRAS_EXTRA = l; registar('link_palavras_proibidas', l.length + ' palavras', ''); toast('Lista guardada (' + l.length + ')'); }, () => toast('Não foi possível guardar.'));
  }
  else if (f.id === 'f-anuncio') {
    e.preventDefault(); const t = $('#an-t', f).value.trim(); if (t.length < 3) return toast('Escreve o anúncio.');
    const fl = filtroPublicacao(t); if (fl) return toast(fl);
    const ate = ($('#an-ate', f) || {}).value || '', para = $('#an-prof', f) && $('#an-prof', f).checked ? 'professores' : ''; if (ate && ate < hojeISO()) return toast('A data de fim já passou.');
    (Nuvem.ativa() ? Nuvem.publicarAnuncio(t, { ate, para }) : Promise.resolve((DB.anuncio = Object.assign({ texto: t, em: Date.now(), por: DB.eu }, ate ? { ate } : {}, para ? { para } : {}), Loja.gravarJa && Loja.gravarJa()))).then(() => { registar('link_publicar_anuncio', 'todos', t.slice(0, 120)); try { localStorage.removeItem('pl-anuncio'); } catch (x) { /* sem acesso */ } const c = $('#an-t'); if (c) c.value = ''; toast('Anúncio publicado'); desenhar(); }, () => toast('Não foi possível publicar.'));
  }
  else if (f.id === 'f-pin') { // PIN do painel (o mesmo da Pronex_Study)
    e.preventDefault(); const a = $('#pin1', f).value, b = $('#pin2', f), er = $('.erro', f), btn = $('.btn', f);
    const falha = t => { er.textContent = t; er.hidden = false; btn.disabled = false; };
    if (!/^[0-9]{4,8}$/.test(a)) return falha('O PIN tem de ter entre 4 e 8 algarismos.');
    if (b && a !== b.value) return falha('Os dois PIN não são iguais.');
    btn.disabled = true;
    (b ? Nuvem.criarPin(a) : Nuvem.abrirPin(a)).then(ok => { if (ok === true) { registar(b ? 'link_pin_criado' : 'link_painel_aberto', 'painel', dispositivo()); desenhar(); } else falha(ok); }, () => falha('Não foi possível verificar o PIN.'));
  }
});
// Atalhos no computador: / procura, N publica um pedido, Esc fecha (fora de campos de texto).
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !DB || !Loja.eu()) return;
  const t = e.target, escrever = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  if (escrever || document.querySelector('.folha')) return;
  if (e.key === '/') { e.preventDefault(); ACOES.procurar(); }
  else if (e.key === 'n' || e.key === 'N') { e.preventDefault(); if (soEstudo()) pedirPerfil(() => ACOES['novo-pedido']()); else ACOES['novo-pedido'](); }
});
// Telemóvel: deslizar a partir da borda esquerda volta atrás (como nas apps nativas).
(function gestoVoltar() {
  let x0 = -1, y0 = 0;
  document.addEventListener('touchstart', e => { const t = e.touches[0]; x0 = t.clientX <= 24 ? t.clientX : -1; y0 = t.clientY; }, { passive: true });
  document.addEventListener('touchend', e => { if (x0 < 0) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = Math.abs(t.clientY - y0); x0 = -1;
    if (dx > 70 && dy < 50) { if (document.querySelector('.folha')) fecharFolha(); else if (NAV.sub) voltar(); } }, { passive: true });
})();
// conversa: Enter envia, Shift+Enter muda de linha
document.addEventListener('keydown', e => { if (e.target.id === 'msg-t' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); enviarMsg(e.target.form); } });
// 0.21: botão (ou gesto) «voltar» do telemóvel. Antes saía da app; agora fecha a folha aberta, volta do ecrã de detalhe
// ou regressa ao ecrã em que a secção abre, e só depois sai. Há sempre um passo de histórico «de guarda» por cima do atual, posto a cada
// toque (o Chrome salta os passos postos sem um toque da pessoa).
(function () {
  let armado = false, tam = 0;
  const armar = () => { try { history.pushState({ px: 1 }, '', hashDe(NAV)); armado = true; tam = history.length; } catch (e) { /* sem histórico */ } };
  window.addEventListener('popstate', () => {
    if (!armado) return;
    armado = false;
    // uma ligação #pedido/… (ou location.hash = …) também dispara popstate, mas acrescenta um passo: não é «voltar»
    if (history.length !== tam) return;
    const sair = !document.querySelector('.folha') && !NAV.sub && NAV.v === CASA;
    // o passo de baixo pode ter outro endereço (#pedidos…): repõe o do ecrã atual antes de o «hashchange» mudar de ecrã
    if (!sair) try { history.replaceState(null, '', hashDe(NAV)); } catch (e) { /* sem histórico */ }
    if (document.querySelector('.folha')) fecharFolha();
    else if (NAV.sub) voltar();
    else if (NAV.v !== CASA) ir(CASA);
    else history.back();   // já no ecrã em que abriu, sem nada aberto: sai da app como antes
  });
  ['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, e => { if (!armado && !(e.key && e.key !== 'Enter' && e.key !== ' ')) armar(); }, { capture: true, passive: true }));
})();
window.addEventListener('hashchange', () => {
  const h = location.hash.slice(1), l = lerLigacao(h);
  if (l) { LIGACAO = l; if (DB) desenhar(true); return; }
  if (ECRAS.includes(h) && (h !== NAV.v || NAV.sub)) { PILHA.length = 0; NAV = { v: h, sub: null }; desenhar(true); }
});
// ao voltar à app, o título e o número no ícone ficam certos; avisos do sistema que abrem a app levam a ligação
document.addEventListener('visibilitychange', () => { if (!document.hidden && DB && Loja.eu()) pintarContagem(); });
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { const h = e.data && e.data.abrir; if (h && lerLigacao(h)) { LIGACAO = lerLigacao(h); if (DB) desenhar(true); } });
pintarRede();

(function arrancar() {
  // 0.23: guarda dos dados (js/guarda.js). Diz a versão, para ficar uma cópia do aparelho antes de cada versão nova, e o que a conta tem.
  if (window.pxGuarda) {
    window.pxGuarda.versao(APP_VERSION);
    window.pxGuarda.contar = () => { const u = DB && DB.eu; if (!u) return []; return [
      { nome: 'pedidos que publiquei', n: DB.pedidos.filter(p => p.uid === u).length },
      { nome: 'trabalhos que faço ou fiz', n: DB.pedidos.filter(p => p.freelancerUid === u).length },
      { nome: 'propostas enviadas', n: DB.propostas.filter(p => p.uid === u).length },
      { nome: 'conversas', n: DB.conversas.filter(c => c.uids.includes(u)).length },
      { nome: 'trabalhos no portefólio', n: DB.pecas.filter(x => x.uid === u).length },
      { nome: 'alterações por enviar neste aparelho', n: Nuvem.ativa() ? Nuvem.fila().length : 0 }]; };
  }
  // 0.16: ecrã de arranque da marca PRONEX (uma vez por sessão, comum ao Study; ver js/marca.js)
  if (typeof window.pxSplash === 'function') window.pxSplash();
  const h = location.hash.slice(1); if (ECRAS.includes(h)) NAV.v = h;
  if (Nuvem.disponivel() && !Nuvem.modoDemo()) {
    // Com conta: DB fica vazio até a conta e os dados chegarem (Nuvem chama desenhar).
    DB = null; desenhar(true);
    Nuvem.iniciar().catch(e => { console.warn('Pronex_Link: Firebase', e); ERRO_NUVEM = pxPorqueNaoLiga(); desenhar(true); });
  } else { Loja.iniciar(); if (DB && Array.isArray(DB.palavras)) PALAVRAS_EXTRA = DB.palavras; if (DB && DB.flags) FLAGS = DB.flags; aplicarTema(); desenhar(true); }
  // Guarda a app para abrir sem internet. Só existe quando a app está publicada no seu endereço.
  if ('serviceWorker' in navigator && location.protocol === 'https:' && /github\.io$/.test(location.hostname)) {
    const tinha = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(r => { setInterval(() => r.update().catch(() => {}), 30 * 60000); }).catch(() => { /* sem service worker a app funciona na mesma */ });
    // Versão nova instalada: oferece recarregar (nunca recarrega a meio de uma escrita).
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage('versao?'); });
    navigator.serviceWorker.addEventListener('message', e => { const v = e.data && e.data.pxVersao; if (v && v !== APP_VERSION) mostrarVersaoNova(); });
  }
})();
// 9.0: «Filtrar» fica aberto enquanto a pessoa mexe nos filtros (o ecrã redesenha-se a cada escolha)
document.addEventListener('toggle', e => { if (e.target && e.target.classList && e.target.classList.contains('afinar')) F.afinar = e.target.open; }, true);
