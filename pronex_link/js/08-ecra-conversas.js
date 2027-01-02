/* Pronex_Link · 08-ecra-conversas.js
   O mensageiro: a lista de todas as conversas (com pessoas, equipas, grupos e abertas a toda a gente) e a conversa aberta.
   No computador as duas ficam lado a lado; no telemóvel vê-se uma de cada vez. A conversa ocupa a altura
   do ecrã: as mensagens deslizam dentro dela e a caixa de escrever fica sempre em baixo. */
'use strict';
/* 9.13: uma só caixa. As pessoas, as equipas, os grupos (da rede e de estudo) e as conversas abertas a toda a gente estão na mesma lista;
   os filtros separam-nas. Cada linha diz de que tipo é. */
const CV_VER = [['', 'Todas'], ['pessoas', 'Pessoas'], ['grupos', 'Grupos'], ['abertas', 'Abertas']];
const pessoasN = n => n + (n === 1 ? ' pessoa' : ' pessoas');
const tipoSala = s => s.tipo === 'ca' ? s.sub : s.tipo === 'eq' ? 'Equipa de um trabalho, ' + pessoasN(s.membros.length) : s.sub + ', ' + pessoasN(s.membros.length);
const figuraSala = (s, px) => { const n = s.figura || pecaArea(s.area || 'outra'); return '<span class="cv-f">' + pxFigura(n === 'matematica' ? 'mat' : n, px || 52) + '</span>'; };
const quemDisse = u => (u.uid === DB.eu ? 'Tu: ' : Loja.quem(u.uid) ? Loja.quem(u.uid).nome.split(' ')[0] + ': ' : '') + (semCitacao(u.texto) || 'Imagem');
function itensConversas() {
  const cs = Loja.minhasConversas().map(c => { const o = Loja.pessoa(c.uids.find(u => u !== DB.eu)), p = Loja.pedido(c.pedidoId), u = c.msgs[c.msgs.length - 1];
    return { t: 'conversa', g: 'pessoas', id: c.id, nome: o ? o.nome : 'Conta apagada', sub: p ? 'Trabalho: ' + p.titulo : !c.pedidoId ? 'Mensagem direta' : 'Pedido apagado', av: avatar(o), em: u ? u.em : 0, ult: u ? (u.uid === DB.eu ? 'Tu: ' : '') + (u.texto || 'Imagem') : '', n: Loja.naoLidas(c) }; });
  const ss = Loja.salas().map(s => { const u = Loja.ultimaSala(s.id), n = Loja.nPorLerSala(s.id);
    return { t: 'sala', g: s.tipo === 'ca' ? 'abertas' : 'grupos', id: s.id, nome: s.nome, sub: tipoSala(s), av: figuraSala(s), em: u.em || 0, ult: u.em ? quemDisse(u) : 'Ainda sem mensagens', n: n < 0 ? 1 : n, ponto: n < 0 }; });
  return cs.concat(ss).map(x => Object.assign(x, { muda: Loja.muda(x.id) })).sort((a, b) => b.em - a.em);
}
function listaConversas(ativa) {
  const todos = itensConversas(), q = norm(F.cvQ || ''), ver = CV_VER.some(x => x[0] === F.cvF) ? F.cvF : '', l = todos.filter(x => (!ver || x.g === ver) && (!q || norm(x.nome + ' ' + x.sub).includes(q)));
  return '<aside class="mlista" aria-label="As tuas conversas"><div class="mlista-h"><div class="cv-t">' + (NAV.sub ? '<h2>Mensagens</h2>' : '<h1>Mensagens</h1>') + '<button type="button" class="pxb1 a p" data-a="nova-conversa">' + pxIco('mais', 18) + 'Nova</button></div>'
    + '<div class="filtros cv-fil" role="group" aria-label="Que conversas mostrar">' + CV_VER.map(x => '<button type="button" data-a="cv-ver" data-v="' + x[0] + '" aria-pressed="' + (ver === x[0]) + '">' + x[1] + '</button>').join('') + '</div>'
    + (todos.length > 9 || q ? '<label class="sr" for="cv-q">Procurar uma conversa</label><input type="search" id="cv-q" placeholder="Procurar uma conversa" value="' + esc(F.cvQ || '') + '" autocomplete="off">' : '') + '</div>'
    + '<div class="mlista-l" id="cv-lista">' + (l.length ? l.filter(x => x.g !== 'abertas').concat(l.filter(x => x.g === 'abertas')).map((x, i, T) => (x.g === 'abertas' && (!i || T[i - 1].g !== 'abertas') ? (NAV.sub ? '<h3 class="cv-tit">Abertas a toda a gente</h3>' : '<h2 class="cv-tit">Abertas a toda a gente</h2>') : '') + '<button type="button" class="conv' + (x.n ? ' novo' : '') + '" data-a="' + (x.t === 'sala' ? 'ver-sala' : 'ver-conversa') + '" data-id="' + esc(x.id) + '"' + (ativa === x.id ? ' aria-current="true"' : '') + '>' + x.av
      + '<div><b>' + esc(x.nome) + '</b>' + (x.g === 'abertas' && !x.muda ? '' : '<span>' + esc(x.muda ? (x.g === 'abertas' ? 'Silenciada' : x.sub + ', silenciada') : x.sub) + '</span>') + '<span class="ult">' + esc(x.ult) + '</span></div>'
      + '<span class="conv-m">' + (x.em ? '<span class="muted sm">' + quandoCurto(x.em) + '</span>' : '') + (x.n ? '<span class="dot' + (x.muda ? ' mudo' : '') + '"' + (x.ponto ? ' role="img" aria-label="Por ler"' : ' aria-label="' + x.n + ' por ler"') + '>' + (x.ponto ? '' : x.n > 99 ? '99+' : x.n) + '</span>' : '') + '</span></button>').join('')
      : q ? '<p class="muted mvazio">Nenhuma conversa com esse nome.</p>'
        : ver === 'grupos' ? vazio('Ainda não estás em grupos', 'Cria um grupo de estudo ou entra num com o código que te deram.', '<button type="button" class="btn pri" data-a="nova-conversa">Começar</button>', 'comunidade')
          : vazio('Ainda não falas com ninguém', 'Liga-te a alguém para trocarem mensagens.', '<button type="button" class="btn pri" data-a="ir" data-v="freelancers">Ver pessoas</button>', 'nex:procurar')) + '</div></aside>';
}
// Hora curta para a lista: a hora se foi hoje, «ontem», o dia da semana ou a data.
function quandoCurto(ms) {
  const d = new Date(ms), h = new Date(), dias = Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
  return dias <= 0 ? hora(ms) : dias === 1 ? 'ontem' : dias < 7 ? d.toLocaleDateString('pt-PT', { weekday: 'short' }).replace('.', '') : String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
}
/* 9.16: nas conversas com várias pessoas, a mensagem a que se responde vai na primeira linha do texto («> Inês: …»). Assim não é preciso mudar nada no servidor,
   e quem tiver uma versão antiga lê-a na mesma. Aqui separa-se do resto e mostra-se como citação. */
const CITA = /^> ([^:\n]{1,40}): ([^\n]{1,110})\n([\s\S]+)$/, comCitacao = (r, texto) => '> ' + String(r.nome || 'Mensagem').replace(/[:\n]/g, ' ').slice(0, 40) + ': ' + String(r.texto || 'Imagem').replace(/^> [^\n]*\n/, '').replace(/\s+/g, ' ').trim().slice(0, 80) + '\n' + texto;
const semCitacao = t => String(t || '').replace(CITA, '$3');
// As mensagens de uma conversa: separador por dia, e mensagens seguidas da mesma pessoa (até 5 minutos) juntas sob um só nome.
function linhasMsgs(msgs, o) {
  let dia = '', ant = null, h = '';
  msgs.forEach(m0 => {
    const ci = !m0.resp && CITA.exec(m0.texto || ''), m = ci ? { ...m0, texto: ci[3], cit: [ci[1], ci[2]] } : m0;
    const d = new Date(m.em).toDateString();
    if (d !== dia) { dia = d; ant = null; h += '<div class="msg dia"><span>' + (d === new Date().toDateString() ? 'Hoje' : dataLonga(m.em)) + '</span></div>'; }
    if (!m.uid) { ant = null; h += '<div class="msg sis">' + esc(m.texto) + '</div>'; return; }
    const q = Loja.quem(m.uid), meu = m.uid === DB.eu, soImg = !!imgSegura(m.img) && (!m.texto || m.texto === 'Imagem'), seg = !!ant && ant.uid === m.uid && m.em - ant.em < 300000 && !m.resp && !m.cit;
    h += '<div class="mrow' + (meu ? ' eu' : '') + (seg ? ' segue' : '') + '">'
      + (seg ? '<span class="mhora" aria-hidden="true">' + hora(m.em) + '</span>' : '<button type="button" class="pu" data-a="ver-pessoa" data-uid="' + esc(m.uid) + '" aria-label="Ver o perfil de ' + esc(q ? q.nome : 'quem escreveu') + '">' + avatar(q, 'p') + '</button>')
      + '<div class="mcorpo">' + (seg ? '' : '<div class="who"><b>' + esc(meu ? 'Tu' : (q ? q.nome : 'Conta apagada')) + '</b>' + (q && q.tipo === 'professor' && !meu ? '<span class="chip prof">Professor</span>' : '') + '<span>' + hora(m.em) + '</span></div>')
      + '<div class="msg' + (meu ? ' eu' : '') + '">' + (m.resp ? '<span class="cit"><b>' + esc(m.resp.uid === DB.eu ? 'Tu' : ((Loja.quem(m.resp.uid) || {}).nome || 'Mensagem')) + '</b>' + esc(m.resp.texto) + '</span>' : m.cit ? '<span class="cit"><b>' + esc(m.cit[0]) + '</b>' + esc(m.cit[1]) + '</span>' : '')
      + (imgSegura(m.img) ? '<img loading="lazy" decoding="async" class="zoom" tabindex="0" src="' + imgSegura(m.img) + '" alt="Imagem enviada">' : '')
      + (m.reuniao ? '<span class="reuniao">' + ico('calendario') + '<b>' + esc(dataLonga(m.reuniao.quando)) + ' às ' + hora(m.reuniao.quando) + '</b>' + (m.reuniao.onde ? '<span>' + esc(m.reuniao.onde) + '</span>' : '') + (o.conversa && m.reuniao.quando > Date.now() ? '<button type="button" class="ligacao" data-a="reuniao-ics" data-c="' + esc(o.conversa) + '" data-m="' + esc(m.id) + '">Juntar ao calendário</button>' : '') + '</span>' : soImg ? '' : ligacoes(esc(m.texto)))
      + (o.fixada === m.id ? '<span class="chip">Fixada</span>' : '') + '</div>' + (o.visto && o.visto.id === m.id ? '<span class="visto">' + o.visto.txt + '</span>' : '') + '</div>'
      + '<button type="button" class="mais" ' + o.menu(m) + ' aria-label="Mais opções da mensagem">' + ico('mais3') + '</button></div>';
    ant = m;
  });
  return h;
}
const ESQUELETO = '<div class="skel"></div><div class="skel eu"></div><div class="skel"></div>';
const caixaEscrever = (idForm, id, rotulo, dica, o = {}) => '<form class="escrever' + (o.semImg ? ' sem' : '') + '" id="' + idForm + '" data-id="' + esc(id) + '">' + (o.semImg ? '' : '<label class="icobtn" aria-label="Enviar uma imagem">' + ico('imagem') + '<input type="file" id="msg-img" class="sr" accept="image/jpeg,image/png,image/webp"></label>') + '<label class="sr" for="msg-t">' + rotulo + '</label><textarea id="msg-t" rows="1" maxlength="' + (o.max || 1000) + '" placeholder="' + esc(dica) + '"></textarea><button type="submit" class="btn pri enviar" aria-label="Enviar">' + ico('enviar') + '<span>Enviar</span></button></form>';
const topoPainel = (quem, botoes) => '<header class="mtopo"><button type="button" class="icobtn mvoltar" data-a="voltar" aria-label="Voltar às conversas">' + ico('voltar') + '</button>' + quem + '<div class="mtopo-a">' + botoes + '</div></header>';

const aResponder = id => RESPOSTA && RESPOSTA.c === id ? '<div class="respondendo"><span><b>A responder</b> ' + esc(semCitacao(RESPOSTA.texto)) + '</span><button type="button" class="x" data-a="sem-resposta" aria-label="Não responder a esta mensagem">' + ico('fechar') + '</button></div>' : '';
function painelConversa(id) {
  const c = Loja.conversa(id);
  if (!c || !c.uids.includes(DB.eu)) return '<section class="mpainel">' + topoPainel('<div class="mquem"><h1 class="mquem-t">Conversa</h1></div>', '') + vazio('Conversa indisponível', 'Só quem faz parte do trabalho a pode ver.') + '</section>';
  const ou = c.uids.find(u => u !== DB.eu), o = Loja.pessoa(ou), p = Loja.pedido(c.pedidoId), fechada = Loja.conversaFechada(c);
  const vist = Loja.vistoPor(c), minhas = c.msgs.filter(m => m.uid === DB.eu), ult = minhas.length ? minhas[minhas.length - 1] : null;
  const msgs = !c.msgs.length && Nuvem.ativa() && !Nuvem.msgsLidas(c.id) ? ESQUELETO
    : linhasMsgs(c.msgs, { conversa: c.id, fixada: c.fixada && c.fixada.id, menu: m => 'data-a="msg-menu" data-c="' + esc(c.id) + '" data-m="' + esc(m.id) + '"', visto: ult && vist >= ult.em ? { id: ult.id, txt: 'Visto ' + (new Date(vist).toDateString() === new Date().toDateString() ? 'às ' + hora(vist) : dataLonga(vist)) } : null });
  return '<section class="mpainel" aria-label="Conversa com ' + esc(o ? o.nome : 'conta apagada') + '"><h1 class="sr">Conversa com ' + esc(o ? o.nome : 'conta apagada') + '</h1>'
    + topoPainel('<button type="button" class="mquem" data-a="ver-pessoa" data-uid="' + esc(ou) + '">' + avatar(o) + '<span><b>' + esc(o ? o.nome : 'Conta apagada') + '</b><span class="convh">' + esc(p ? p.titulo : !c.pedidoId ? 'Mensagem direta' : '') + '</span></span></button>',
      (p ? '<button type="button" class="icobtn vp" data-a="ver-pedido" data-id="' + esc(p.id) + '" title="Ver pedido">' + ico('pedidos') + '<span>Ver pedido</span></button>' : '')
      + (!fechada && ligado('reunioes') ? '<button type="button" class="icobtn" data-a="marcar-reuniao" data-c="' + esc(c.id) + '" aria-label="Marcar uma reunião" title="Marcar uma reunião">' + ico('calendario') + '</button>' : '')
      + '<button type="button" class="icobtn" data-a="conversa-menu" data-id="' + esc(c.id) + '" aria-label="Mais opções da conversa" title="Mais opções">' + ico('mais3') + '</button>')
    + (c.fixada ? '<div class="fixada" role="note">' + ico('pino') + '<span><b>Mensagem fixada</b> ' + esc(c.fixada.texto) + '</span>' + (!fechada ? '<button type="button" class="x" data-a="desafixar" data-c="' + esc(c.id) + '" aria-label="Desafixar a mensagem">' + ico('fechar') + '</button>' : '') + '</div>' : '')
    + '<div class="chat" id="chat" role="log" aria-live="polite" tabindex="0" aria-label="Mensagens">' + msgs + '</div><div class="mfundo">'
    + (fechada ? '<div class="aviso warn">' + (!o ? 'Esta conversa está fechada: a outra pessoa apagou a conta.' : Loja.bloqueei(ou) ? 'Bloqueaste esta pessoa: não trocam mensagens.' : !c.pedidoId ? 'Esta conversa está fechada: já não estão ligados.' : 'Esta conversa está fechada: o trabalho já não está a decorrer entre vocês.') + '</div>'
      : '<div class="filtros rapidas" role="group" aria-label="Respostas rápidas">' + respostasRapidas().map(r => '<button type="button" data-a="resposta-rapida" data-id="' + esc(c.id) + '" data-t="' + esc(r) + '">' + esc(r) + '</button>').join('') + '</div>'
      + aResponder(c.id)
      + caixaEscrever('escrever', c.id, 'Mensagem', 'Mensagem para ' + (o ? o.nome.split(' ')[0] : ''))) + '</div></section>';
}
// Conversa com várias pessoas: a equipa de um pedido, um grupo da rede, um grupo de estudo ou uma conversa aberta a toda a gente.
function painelSala(sid) {
  const s = Loja.sala(sid);
  if (!s) return '<section class="mpainel">' + topoPainel('<div class="mquem"><h1 class="mquem-t">Conversa</h1></div>', '') + vazio('Conversa indisponível', 'Só quem está no grupo ou na equipa a pode ver.') + '</section>';
  if (Nuvem.ativa()) Nuvem.verSala(sid);
  const ms = Loja.msgsSala(sid), aberta = s.tipo === 'ca', estudo = s.tipo === 'ge';
  const nota = aberta ? 'Quem tem conta na PRONEX lê esta conversa.' : estudo ? 'Só quem está no grupo lê esta conversa. As imagens saem ao fim de 30 dias.' : '';
  const msgs = !ms.length && Nuvem.ativa() && !Nuvem.salaLida(sid) ? ESQUELETO
    : (nota ? '<p class="cv-n">' + pxIco(aberta ? 'olho' : 'cadeado', 18) + '<span>' + nota + '</span></p>' : '') + (!ms.length ? '<div class="msg sis">Ainda sem mensagens. Escreve a primeira.</div>'
      : linhasMsgs(ms, { menu: m => 'data-a="salamsg-menu" data-s="' + esc(sid) + '" data-m="' + esc(m.id) + '"' }));
  const nomes = s.membros.map(u => u === DB.eu ? 'tu' : nomeCurto(Loja.quem(u))).slice(0, 4).join(', ') + (s.membros.length > 4 ? ' e mais ' + (s.membros.length - 4) : '');
  const ver = s.tipo === 'eq' ? 'ver-pedido' : s.tipo === 'gr' ? 'ver-grupo' : 'sala-menu', dentro = figuraSala(s, 48) + '<span><b>' + esc(s.nome) + '</b><span class="convh">' + esc(aberta || estudo ? tipoSala(s) : s.sub + ', ' + nomes) + '</span></span>';
  return '<section class="mpainel" aria-label="Conversa ' + esc(s.nome) + '"><h1 class="sr">' + esc(s.nome) + '</h1>'
    + topoPainel(aberta ? '<div class="mquem">' + dentro + '</div>' : '<button type="button" class="mquem" data-a="' + ver + '" data-id="' + esc(estudo ? sid : s.ref) + '">' + dentro + '</button>',
      aberta || estudo ? '<button type="button" class="icobtn" data-a="sala-menu" data-id="' + esc(sid) + '" aria-label="Mais opções da conversa">' + ico('mais3') + '</button>'
        : '<button type="button" class="btn mini" data-a="' + ver + '" data-id="' + esc(s.ref) + '">' + (s.tipo === 'eq' ? 'Ver pedido' : 'Ver grupo') + '</button><button type="button" class="icobtn" data-a="silenciar" data-id="' + esc(sid) + '" aria-label="Silenciar a conversa" title="Silenciar">' + ico('mais3') + '</button>')
    + (estudo ? barraGrupo(s) : '')
    + '<div class="chat" id="chat" role="log" aria-live="polite" tabindex="0" aria-label="Mensagens">' + msgs + '</div><div class="mfundo">' + aResponder(sid) + caixaEscrever('escrever-sala', sid, aberta ? 'Mensagem para toda a gente' : 'Mensagem para o grupo', aberta ? 'Escreve a toda a gente' : 'Escreve ao grupo', { semImg: aberta, max: aberta || estudo ? 500 : 1000 }) + '</div></section>';
}
function ecraConversas() {
  const sub = NAV.sub, aberta = sub && (sub.t === 'conversa' || sub.t === 'sala') ? sub.id : '';
  if (sub && sub.t === 'pessoa') return ecraPessoa(sub.uid);
  return '<div class="mensageiro' + (aberta ? ' aberta' : '') + '">' + listaConversas(aberta)
    + (aberta ? (sub.t === 'sala' ? painelSala(aberta) : painelConversa(aberta)) : '<section class="mpainel mnada"><div>' + ico('conversas') + '<b>Escolhe uma conversa</b><p class="muted">As mensagens aparecem aqui.</p></div></section>') + '</div>';
}
