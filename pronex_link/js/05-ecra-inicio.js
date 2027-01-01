/* Pronex_Link · 05-ecra-inicio.js
   Dois ecrãs que até à 0.25 estavam juntos no «Início» do Freelancer (o Início passou a ser um só, o da PRONEX):
     · ecraTrabalhos (Trabalhos > Resumo): o que tenho para fazer, convites, prazos, reuniões e pedidos para mim;
     · ecraInicio (Comunidade > Publicações): tudo o que se publica (as listas estão em 16-ecra-estudar.js), sugestões de pessoas e trabalhos acabados.
   O endereço das publicações continua a ser #inicio, para as ligações antigas funcionarem. */
'use strict';
// Anúncio da administração (nos dois ecrãs, até a pessoa o fechar)
function blocoAnuncio() {
  const an = Loja.anuncio(); let anVisto = ''; try { anVisto = localStorage.getItem('pl-anuncio') || ''; } catch (e) { /* sem acesso */ }
  return an && anVisto !== String(an.em) ? '<div class="aviso anuncio" role="status"><div><b>Da administração</b><p>' + ligacoes(esc(an.texto)) + '</p></div><button type="button" class="x" data-a="fechar-anuncio" data-em="' + an.em + '" aria-label="Fechar o anúncio">' + ico('fechar') + '</button></div>' : '';
}
/* 9.0: uma coisa de cada vez. Em cima, o convite a pedir ajuda; depois só o que a pessoa tem em mãos (se tiver), as áreas e três pedidos.
   Cada linha de «Em mãos» é uma coisa para fazer; as que têm data vêm primeiro. */
const jaEmMaos = new Set();   // 9.16: os pedidos que já têm uma linha em «À tua espera» não se repetem mais abaixo
function emMaos() {
  jaEmMaos.clear(); const L = [], linha = (peca, t, s, a, d, extra) => { const q = a === 'ver-pedido' && /data-id="([^"]+)"/.exec(d || ''); if (q) { if (jaEmMaos.has(q[1])) return; jaEmMaos.add(q[1]); } L.push('<div class="mao"><button type="button" class="pxp" data-a="' + a + '"' + (d || '') + '>' + pxPeca(peca, 60) + '<span><b>' + esc(t) + '</b><small>' + esc(s) + '</small></span>' + pxIco('seguinte', 20) + '</button>' + (extra || '') + '</div>'); }, id = x => ' data-id="' + esc(x) + '"';
  Loja.prazosPerto().slice(0, 4).forEach(x => linha('cronometro', x.p.titulo, x.texto.charAt(0).toUpperCase() + x.texto.slice(1), 'ver-pedido', id(x.p.id)));
  Loja.proximasReunioes().slice(0, 3).forEach(x => { const o = Loja.pessoa(x.c.uids.find(u => u !== DB.eu)); linha('calendario', o ? 'Reunião com ' + o.nome : 'Reunião', dataLonga(x.m.reuniao.quando) + ' às ' + hora(x.m.reuniao.quando), 'ver-conversa', id(x.c.id)); });
  Loja.proximasSessoes().slice(0, 3).forEach(x => linha('quadro', x.titulo, (x.cancelada ? 'Sessão cancelada por quem a marcou' : (Loja.aDecorrer(x) ? 'Sessão a decorrer' : 'Sessão: ' + quandoSessao(x)) + (x.formato === 'online' ? ', online' : Loja.ondeSessao(x.id) ? ', ' + Loja.ondeSessao(x.id) : '')), 'ver-sessao', id(x.id)));
  Loja.convites().forEach(c => { const p = Loja.pedido(c.pedidoId), q = Loja.pessoa(p.uid); linha('aviao', p.titulo, (q ? q.nome : 'Alguém') + ' convidou-te', 'ver-pedido', id(p.id), '<div class="acoes"><button type="button" class="btn mini pri" data-a="aceitar"' + id(c.id) + '>Aceitar</button><button type="button" class="btn mini" data-a="recusar"' + id(c.id) + '>Recusar</button></div>'); });
  Loja.emCurso().concat(DB.pedidos.filter(p => p.freelancerUid === DB.eu && p.estado === 'concluido' && !p.avalDono)).forEach(p => linha(pecaArea(p.area), p.titulo, proximoPasso(p) || ESTADOS[p.estado].nome, 'ver-pedido', id(p.id)));
  const r = Loja.rascunho(); if (r && (String(r.titulo || '').trim() || String(r.precisa || '').trim())) linha('ficha', 'Pedido por acabar', String(r.titulo || r.precisa || '').trim().slice(0, 70), 'novo-pedido', '', '<div class="acoes"><button type="button" class="btn mini pri" data-a="novo-pedido">Acabar o pedido</button><button type="button" class="btn mini" data-a="descartar-rascunho">Descartar</button></div>');
  Loja.repetirAgora().forEach(p => linha('renovar', p.titulo, 'Pedido ' + (p.recorrente === 'semanal' ? 'semanal' : 'mensal') + ': publicar outra vez?', 'repetir-pedido', id(p.id)));
  Loja.parados().forEach(p => linha('ampulheta', p.titulo, 'Aberto há mais de um mês. Junta uma imagem, alarga o prazo ou convida pessoas desta área.', 'ver-pedido', id(p.id), '<div class="acoes"><button type="button" class="btn mini pri" data-a="pessoas-area" data-area="' + esc(p.area) + '">Convidar pessoas</button><button type="button" class="btn mini" data-a="editar-pedido"' + id(p.id) + '>Mudar o pedido</button><button type="button" class="btn mini" data-a="renovar"' + id(p.id) + '>Manter aberto</button><button type="button" class="btn mini" data-a="fechar-parado"' + id(p.id) + '>Fechar pedido</button></div>'));
  return L;
}
/* 9.6: dois lados, escolhidos em cima: «Preciso de alguém» e «Quero fazer». O que está à espera da pessoa vem sempre primeiro, seja de que lado for.
   Nada saiu do ecrã: cada bloco passou para o lado a que pertence. Quem já tem um pedido abre no primeiro; os outros, no segundo. */
function ecraTrabalhos() {
  const eu = Loja.eu(), L = emMaos(), paraTi = Loja.paraTi().slice(0, 3), comp = Loja.completo(DB.eu), des = Loja.desafio(), S = (t, c, b) => '<section class="px-s">' + (b ? '<div class="px-st"><h2>' + t + '</h2>' + b + '</div>' : t ? '<h2>' + t + '</h2>' : '') + c + '</section>';
  const meus = DB.pedidos.filter(p => p.uid === DB.eu && !['concluido', 'cancelado'].includes(p.estado)), lado = F.lado || (meus.length ? 'pedir' : 'fazer');
  const abertos = paraTi.length ? paraTi : DB.pedidos.filter(p => p.estado === 'aberto' && p.uid !== DB.eu && Loja.visivel(p)).slice(0, 3);
  let h = pxPainel({ cor: '#FF9A52', fig: '<div class="pxp9-f nex">' + pxNex('desenhar', 620, true) + '</div>', nome: 'Os meus trabalhos', frase: 'Pede ajuda a quem sabe ou faz um pedido de outra pessoa. Cada trabalho acabado fica no teu portefólio.', acoes: '<button type="button" class="pxb1 g" data-a="novo-pedido">Fazer um pedido</button><button type="button" class="pxb1 v" data-a="ir" data-v="pedidos">Ver pedidos abertos</button>' }) + blocoAnuncio();
  h += '<div class="seg dois9" role="group" aria-label="O que queres fazer">' + [['pedir', 'Preciso de alguém'], ['fazer', 'Quero fazer']].map(x => '<button type="button" data-a="lado" data-l="' + x[0] + '" aria-pressed="' + (lado === x[0]) + '">' + x[1] + '</button>').join('') + '</div>';   // 9.16: logo por baixo do painel
  // o vídeo completo só está aqui para quem ainda não o viu; depois fica em Ajuda, nas Definições
  if (!L.length && !(window.pxGuia && pxGuia.visto('v', 'trabalhos'))) h += '<section class="fc-ver"><div><h2>Como funcionam os Trabalhos</h2><p>Do pedido ao portefólio: como se publica, como se escolhe e o que ganha quem faz.</p></div>' + pxFilme('trabalhos', 'Como funcionam os Trabalhos') + '</section>';
  if (L.length) h += S('À tua espera', '<div class="pxpl um">' + L.join('') + '</div>');
  if (lado === 'pedir') {
    const resto = meus.filter(p => !jaEmMaos.has(p.id)), todos = '<button type="button" data-a="ped-seg-ir" data-s="meus">Ver todos</button>';
    if (!meus.length || resto.length) h += S(meus.length > resto.length ? 'Os meus outros pedidos' : 'Os meus pedidos', meus.length ? '<div class="grelha">' + resto.slice(0, 6).map(p => cartaoPedido(p, true)).join('') + '</div>' : vazio('Ainda não pediste nada', 'Diz o que precisas, para que serve e para quando. Quem souber fazer responde-te.', '<button type="button" class="pxb1 p" data-a="novo-pedido">Fazer um pedido</button>', 'ficha'), resto.length > 6 || meus.length > resto.length ? todos : '');
    h += S('', '<div class="pxpl"><button type="button" class="pxp" data-a="ir" data-v="freelancers">' + pxPeca('comunidade', 60) + '<span><b>Escolher a pessoa</b><small>Vê o que cada uma já fez e convida-a</small></span>' + pxIco('seguinte', 20) + '</button>' + (ligado('mentor') ? '<button type="button" class="pxp" data-a="novo-pedido">' + pxPeca('quadro', 60) + '<span><b>Com um professor a acompanhar</b><small>Pede-lho na página do pedido, depois de o publicares</small></span>' + pxIco('seguinte', 20) + '</button>' : '') + (des ? '<button type="button" class="pxp des" data-a="novo-pedido-desafio">' + pxPeca('trofeu', 60) + '<span><b>' + esc(des.titulo) + '</b><small>Desafio do mês, até ' + esc(diaCurto(des.ate)) + '</small></span>' + pxIco('seguinte', 20) + '</button>' : '') + '</div>');
  } else {
    h += S(paraTi.length ? 'Pedidos para as tuas áreas' : 'Os pedidos mais recentes', abertos.length ? '<div class="grelha">' + abertos.map(p => cartaoPedido(p)).join('') + '</div>' : vazio('Ainda não há pedidos', 'O primeiro pode ser o teu.', '', 'trabalhos'), '<button type="button" data-a="ir" data-v="pedidos">Ver todos</button>');
    h += S('Pedidos por área', areasPecas());
    const vg = Loja.vagas().filter(v => v.uid !== DB.eu && !Loja.candidatura(v.id)).slice(0, 2);
    if (vg.length) h += S('Vagas e estágios', '<div class="grelha">' + vg.map(cartaoVaga).join('') + '</div>', '<button type="button" data-a="ir-vagas">Ver todas</button>');
    if (comp.pct < 100) h += S('', '<button type="button" class="pxp" data-a="editar-perfil">' + pxPeca('perfil', 60) + '<span><b>' + (eu.disponivel ? 'Acaba o teu perfil' : 'Diz o que sabes fazer') + '</b><small>' + (eu.disponivel ? comp.pct + '% feito' : 'É a primeira coisa que se vê numa proposta') + '</small></span>' + pxIco('seguinte', 20) + '</button>');
  }
  { // o caminho até ao primeiro trabalho, com o que já está feito
    const pp = Loja.primeirosPassos(alertasArea().length), f = pp.filter(x => x.feito).length; let esc_ = false; try { esc_ = localStorage.getItem('pl-passos-' + DB.eu) === '1'; } catch (e) { /* sem acesso */ }
    if (f < pp.length && !esc_) h += S('Os teus primeiros passos', '<p class="px-sp">' + f + ' de ' + pp.length + ' feitos</p><ol class="passos9">' + pp.map((x, i) => '<li class="' + (x.feito ? 'feito' : '') + '"><i>' + (x.feito ? pxIco('certo', 24, true) : i + 1) + '</i>' + (x.feito ? '<div>' : '<button type="button" data-a="' + x.a + '"' + (x.v ? ' data-v="' + x.v + '"' : '') + '>') + '<b>' + esc(x.t) + '</b><small>' + esc(x.d) + '</small>' + (x.feito ? '</div>' : '</button>') + '</li>').join('') + '</ol>', '<button type="button" data-a="esconder-passos">Esconder</button>');
    const pe = pxPonteEstudo(); if (pe) h += S('Hoje em Estudar', pe);
  }
  let sus = false; try { sus = localStorage.getItem('pl-sus-fechado') === '1'; } catch (e) { /* sem acesso */ }
  if (!Loja.susFeito() && !sus && (Loja.concluidos(DB.eu) + DB.pedidos.filter(p => p.uid === DB.eu && p.estado === 'concluido').length) >= 1) h += S('', '<div class="card"><h2>O que achaste da app?</h2><p class="muted">Dez frases, dois minutos. Só se vê a média.</p><div class="acoes"><button type="button" class="btn pri" data-a="sus">Responder</button><button type="button" class="btn" data-a="sus-depois">Agora não</button></div></div>');
  return h;
}
/* o que a PRONEX publica no meio das publicações das pessoas (comum/comunidade.js); vai sempre com o nome PRONEX */
function daPronex() {
  const H = pxComunidade.hoje(), k = (cls, cor, corpo) => '<article class="card post dp ' + cls + '" style="--k:' + cor + '"><span class="dp-m"><img src="../comum/logo-p.webp" width="20" height="29" alt="">PRONEX</span>' + corpo + '</article>', b = (t, x) => '<button type="button" class="pxb1 p" data-a="nova-publicacao" data-x="' + esc(x) + '">' + t + '</button>';
  return [
    k('com', '#FF7F66', '<div><h2>' + esc(H.desafio.titulo) + '</h2><p>' + esc(H.desafio.texto) + '</p>' + b('Mostrar o meu', 'Desafio da semana: ' + H.desafio.titulo + '\n\n') + '<small>' + (H.desafio.fim === 1 ? 'Acaba hoje' : 'Faltam ' + H.desafio.fim + ' dias') + '</small></div>' + pxFigura(H.desafio.peca, 200)),
    k('', '#C0B2FF', '<h2>' + esc(H.pergunta) + '</h2>' + b('Responder', H.pergunta + '\n\n')),
    k('', '#FFCC33', '<h2>' + esc(H.video.nome) + ' em 22 segundos</h2>' + pxFilme('materia-' + H.video.id, H.video.nome, 'data-a="ver-anuncio" data-id="' + H.video.id + '" data-n="' + esc(H.video.nome) + '"')),
    k('com', '#35D6A4', '<div><h2>' + esc(H.dica.titulo) + '</h2><p>' + esc(H.dica.texto) + '</p></div>' + pxFigura(H.dica.peca, 200))
  ];
}
function ecraInicio() {
  if (NAV.sub && NAV.sub.t === 'post') return ecraPost(NAV.sub.id);
  if (NAV.sub && NAV.sub.t === 'mural') return ecraMural(NAV.sub.id);
  const dest = Loja.destaques();
  let dir = cartaoPublicar() + blocoConvites();
  // 9.6: no computador, ao lado das publicações: os grupos e quem tem tempo para ajudar
  { const g = Loja.grupos().slice().sort((a, b) => (Loja.membro(b.id) ? 1 : 0) - (Loja.membro(a.id) ? 1 : 0)).slice(0, 3); if (g.length) dir += '<div class="col"><h2 class="h2">Grupos<button type="button" data-a="rede-seg" data-s="grupos">Ver todos</button></h2><div class="lista">' + g.map(x => { const n = Loja.membrosDe(x.id).length; return '<button type="button" class="pxp" data-a="ver-grupo" data-id="' + esc(x.id) + '">' + pxFigura(pecaArea(x.area || 'outra'), 56) + '<span><b>' + esc(x.nome) + '</b><small>' + n + (n === 1 ? ' membro' : ' membros') + (Loja.membro(x.id) ? ', estás lá' : '') + '</small></span></button>'; }).join('') + '</div></div>'; }
  { const liv = Loja.pessoasVisiveis ? Loja.pessoasVisiveis().filter(p => p.disponivel && p.uid !== DB.eu).slice(0, 3) : []; if (liv.length) dir += '<div class="col"><h2 class="h2">Com tempo para ajudar<button type="button" data-a="rede-seg" data-s="pessoas">Ver mais</button></h2><div class="lista">' + liv.map(p => '<div class="prop fila">' + quemBtn(p, p.areas.slice(0, 2).map(a => AREA(a).nome).join(', ') || rotuloTipo(p)) + '</div>').join('') + '</div></div>'; }
  { const sug = Loja.talvezConhecas(3); if (sug.length) dir += '<div class="col"><h2 class="h2">Pessoas que talvez conheças<button type="button" data-a="rede-seg" data-s="ligacoes">Ver mais</button></h2><div class="lista">' + sug.map(x => '<div class="prop fila">' + quemBtn(x.p, x.razao) + botaoLigacao(x.p.uid) + '</div>').join('') + '</div></div>'; }
  const mural = Loja.mural();
  if (mural.length) dir += '<div class="col"><h2 class="h2">Trabalhos acabados</h2><div class="mural">' + mural.map(p => '<button type="button" class="mural-i" data-a="ver-pedido" data-id="' + esc(p.id) + '"><img loading="lazy" decoding="async" src="' + imgSegura(p.entrega.img) + '" alt=""><span>' + esc(p.titulo) + '</span></button>').join('') + '</div></div>';
  if (dest.length) dir += '<div class="card"><h2>Quem mais ajudou este mês</h2>' + dest.map((d, i) => '<div class="exp"><span class="lugar">' + (i + 1) + '</span>' + quemBtn(d.p, d.n === 1 ? '1 trabalho concluído' : d.n + ' trabalhos concluídos') + '</div>').join('') + '</div>';
  // o vídeo da Comunidade: em cima para quem ainda não o viu nem publicou nada
  const ver = '<section class="fc-ver"><div><h2>Para que serve a Comunidade</h2><p>Tiras dúvidas, mostras o que fazes e conheces quem estuda o mesmo que tu.</p></div>' + pxFilme('comunidade', 'Para que serve a Comunidade') + '</section>', nova = !Loja.feedTudo('').some(x => x.uid === DB.eu) && !(window.pxGuia && pxGuia.visto('v', 'comunidade'));   // depois de visto, o vídeo fica em Ajuda, nas Definições
  return pagina('Publicações', '<button type="button" class="pxb1" data-a="publicar">Publicar</button>') + (nova ? ver : '') + '<div class="two"><div class="col g22">' + blocoAnuncio() + blocoTudo() + '</div><div class="col g22 lado">' + dir + '</div></div>';
}
