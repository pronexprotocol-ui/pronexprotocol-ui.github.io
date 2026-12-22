/* Pronex_Link · 05-ecra-inicio.js
   Dois ecrãs que até à 0.25 estavam juntos no «Início» do Freelancer (o Início passou a ser um só, o da PRONEX):
     · ecraTrabalhos (Trabalhos > Resumo): o que tenho para fazer, convites, prazos, reuniões e pedidos para mim;
     · ecraInicio (Comunidade > Publicações): o que os outros publicam, sugestões de pessoas e o mural.
   O endereço das publicações continua a ser #inicio, para as ligações antigas funcionarem. */
'use strict';
/* 0.22: «Os teus primeiros passos» fica numa linha (título, progresso e o passo seguinte) e abre ao tocar.
   O ecrã redesenha-se quando chegam dados, por isso o estado aberto/fechado fica guardado aqui. */
let passosAbertos = false;
document.addEventListener('toggle', e => { if (e.target && e.target.classList && e.target.classList.contains('passos1')) passosAbertos = e.target.open; }, true);
// Anúncio da administração (nos dois ecrãs, até a pessoa o fechar)
function blocoAnuncio() {
  const an = Loja.anuncio(); let anVisto = ''; try { anVisto = localStorage.getItem('pl-anuncio') || ''; } catch (e) { /* sem acesso */ }
  return an && anVisto !== String(an.em) ? '<div class="aviso anuncio" role="status"><div><b>Da administração</b><p>' + ligacoes(esc(an.texto)) + '</p></div><button type="button" class="x" data-a="fechar-anuncio" data-em="' + an.em + '" aria-label="Fechar o anúncio">' + ico('fechar') + '</button></div>' : '';
}
function ecraTrabalhos() {
  const eu = Loja.eu(), h = new Date().getHours(), ola = h < 12 ? 'Bom dia' : h < 20 ? 'Boa tarde' : 'Boa noite';
  const meus = Loja.emCurso(), convs = Loja.convites(), paraTi = Loja.paraTi().slice(0, 3), comp = Loja.completo(DB.eu), nums = Loja.numeros();
  const porAvaliar = DB.pedidos.filter(p => p.freelancerUid === DB.eu && p.estado === 'concluido' && !p.avalDono);
  const abertos = DB.pedidos.filter(p => p.estado === 'aberto' && p.uid !== DB.eu && Loja.visivel(p) && !paraTi.includes(p)).slice(0, 3);
  const livres = Loja.pessoasVisiveis().filter(p => p.disponivel).slice(0, 3);

  // 0.25: pedido por acabar (o rascunho guarda-se sozinho enquanto se escreve)
  const rasc = Loja.rascunho(), temRasc = rasc && (String(rasc.titulo || '').trim() || String(rasc.precisa || '').trim());
  const avisoRasc = temRasc ? '<div class="card rasc1"><div><b>Tens um pedido por acabar</b><span class="muted sm">' + esc(String(rasc.titulo || rasc.precisa || '').trim().slice(0, 70)) + '</span></div><div class="acoes"><button type="button" class="btn mini pri" data-a="novo-pedido">Continuar</button><button type="button" class="btn mini" data-a="descartar-rascunho">Descartar</button></div></div>' : '';
  const hero = '<div class="hero"><div class="hero-l"><div class="col"><h2>Pede ajuda a quem sabe. Mostra o que sabes fazer.</h2><p>Cada trabalho feito conta para o portefólio.</p></div>' + pxPeca('trabalhos', innerWidth > 900 ? 168 : 116, 'flutua') + '</div><div class="acoes"><button type="button" class="btn branco" data-a="novo-pedido">Publicar um pedido</button><button type="button" class="btn vidro" data-a="ir" data-v="pedidos">Ver pedidos abertos</button></div></div>';
  // Quem já tem convites ou trabalhos vê-os primeiro; quem ainda não tem começa pelo convite a publicar.
  const temTrabalho = convs.length || meus.length || porAvaliar.length;
  let esq = (temTrabalho ? '' : hero) + avisoRasc;
  const areas = '<div class="col"><h2 class="h2">Em que área?</h2>' + areasPecas() + '</div>';
  if (convs.length) esq += '<div class="col"><h2 class="h2">Convites para ti</h2>' + convs.map(c => { const p = Loja.pedido(c.pedidoId), a = Loja.pessoa(p.uid); return '<div class="prop"><button type="button" class="quem" data-a="ver-pedido" data-id="' + esc(p.id) + '">' + avatar(a) + '<div><b>' + esc(p.titulo) + '</b><span>' + esc(a ? a.nome : '') + ' convidou-te ' + quando(c.criadoEm) + '</span></div></button><div class="acoes"><button type="button" class="btn mini" data-a="recusar" data-id="' + esc(c.id) + '">Recusar</button><button type="button" class="btn mini pri" data-a="aceitar" data-id="' + esc(c.id) + '">Aceitar e começar</button></div></div>'; }).join('') + '</div>';
  if (meus.length || porAvaliar.length) esq += '<div class="col"><h2 class="h2">Os teus trabalhos</h2><div class="lista">' + meus.concat(porAvaliar).map(p => cartaoPedido(p, true)).join('') + '</div></div>';
  if (temTrabalho) esq += hero;
  esq += areas;
  if (paraTi.length) esq += '<div class="col"><h2 class="h2">Pedidos nas tuas áreas</h2><div class="lista">' + paraTi.map(p => cartaoPedido(p)).join('') + '</div></div>';
  const pz = Loja.prazosPerto();
  if (pz.length) esq = '<div class="aviso warn" role="status"><b>Prazos a chegar.</b> ' + pz.slice(0, 4).map(x => '<button type="button" class="ligacao" data-a="ver-pedido" data-id="' + esc(x.p.id) + '">' + esc(x.p.titulo) + '</button>: ' + esc(x.texto)).join(' · ') + '</div>' + esq;
  let susFechado = false; try { susFechado = localStorage.getItem('pl-sus-fechado') === '1'; } catch (e) { /* sem acesso */ }
  if (!Loja.susFeito() && !susFechado && (Loja.concluidos(DB.eu) + DB.pedidos.filter(p => p.uid === DB.eu && p.estado === 'concluido').length) >= 1) esq += '<div class="card"><h2>Dois minutos para melhorar a app?</h2><p class="muted">Dez frases rápidas sobre o que achaste da app. Só se mostra a média.</p><div class="acoes"><button type="button" class="btn mini pri" data-a="sus">Responder</button><button type="button" class="btn mini" data-a="sus-depois">Agora não</button></div></div>';
  const rep = Loja.repetirAgora();
  if (rep.length) esq += '<div class="col"><h2 class="h2">Pedidos que se repetem</h2>' + rep.map(p => '<div class="card"><b class="quebra">' + esc(p.titulo) + '</b><p class="muted">Marcaste este pedido como ' + (p.recorrente === 'semanal' ? 'semanal' : 'mensal') + '. Já passou o tempo: queres publicá-lo outra vez?</p><button type="button" class="btn mini pri" data-a="repetir-pedido" data-id="' + esc(p.id) + '">Publicar outra vez</button></div>').join('') + '</div>';
  const reu = Loja.proximasReunioes();
  if (reu.length) esq = '<div class="card reunioes"><h2>Próximas reuniões</h2>' + reu.slice(0, 3).map(x => { const o = Loja.pessoa(x.c.uids.find(u => u !== DB.eu)); return '<button type="button" class="conv" data-a="ver-conversa" data-id="' + esc(x.c.id) + '">' + ico('calendario') + '<div><b>' + esc(dataLonga(x.m.reuniao.quando)) + ' às ' + hora(x.m.reuniao.quando) + '</b><span>' + esc((o ? 'Com ' + o.nome : 'Reunião') + (x.m.reuniao.onde ? ' · ' + x.m.reuniao.onde : '')) + '</span></div></button>'; }).join('') + '</div>' + esq;
  esq = blocoAnuncio() + blocoSessoesInicio() + esq;
  const par = Loja.parados();
  if (par.length) esq += '<div class="col"><h2 class="h2">Pedidos parados há mais de um mês</h2>' + par.map(p => '<div class="card"><b class="quebra">' + esc(p.titulo) + '</b><p class="muted">Ainda precisas disto? Se já não, fecha-o; se sim, mantém-no aberto mais 30 dias.</p><div class="acoes"><button type="button" class="btn mini" data-a="renovar" data-id="' + esc(p.id) + '">Manter aberto</button><button type="button" class="btn mini" data-a="fechar-parado" data-id="' + esc(p.id) + '">Já não preciso</button></div></div>').join('') + '</div>';
  const pp = Loja.primeirosPassos(alertasArea().length), ppFeitos = pp.filter(x => x.feito).length; let ppEsc = false; try { ppEsc = localStorage.getItem('pl-passos-' + DB.eu) === '1'; } catch (e) { /* sem acesso */ }
  let lado = ''; // primeiros passos e perfil por completar: na coluna do lado, para o feed ficar perto do topo
  if (ppFeitos < pp.length && !ppEsc) lado += '<details class="card passos1"' + (passosAbertos ? ' open' : '') + '><summary><span class="h2l"><b class="pp-t">Os teus primeiros passos</b><span class="muted sm">' + ppFeitos + ' de ' + pp.length + '</span></span><span class="barra" role="img" aria-label="' + ppFeitos + ' de ' + pp.length + ' passos feitos"><i style="width:' + Math.round(ppFeitos / pp.length * 100) + '%"></i></span><span class="pp-seg muted sm">A seguir: ' + esc((pp.find(x => !x.feito) || pp[0]).t) + '</span></summary><ol>' + pp.map(x => '<li class="' + (x.feito ? 'feito' : '') + '">' + (x.feito ? '<b>' + esc(x.t) + '</b>' : '<button type="button" class="ligacao" data-a="' + x.a + '"' + (x.v ? ' data-v="' + x.v + '"' : '') + '><b>' + esc(x.t) + '</b></button>') + '<span>' + esc(x.d) + '</span></li>').join('') + '</ol><button type="button" class="ligacao sm" data-a="esconder-passos">Esconder</button></details>';
  else if (comp.pct < 100) lado += '<div class="card"><h3>' + (eu.disponivel ? 'Completa o teu perfil' : 'Queres fazer trabalhos para os outros?') + '</h3><div class="barra" role="img" aria-label="Perfil ' + comp.pct + '% completo"><i style="width:' + comp.pct + '%"></i></div><p class="muted">Perfil ' + comp.pct + '% completo. Falta: ' + esc(comp.falta.join(', ').toLowerCase()) + '.</p><button type="button" class="btn" data-a="editar-perfil">Preencher o meu perfil</button></div>';

  let dir = pxPonteEstudo() + lado;   // 5.0: o que falta estudar hoje, sem sair daqui
  { const vg = Loja.vagas().filter(v => v.uid !== DB.eu && !Loja.candidatura(v.id)).slice(0, 2); if (vg.length) dir += '<div class="col"><h2 class="h2">Vagas para ti<button type="button" data-a="ir-vagas">Ver todas</button></h2><div class="lista">' + vg.map(cartaoVaga).join('') + '</div></div>'; }
  dir += '<div class="nums"><div class="num"><b>' + nums.abertos + '</b><span>' + (nums.abertos === 1 ? 'pedido aberto' : 'pedidos abertos') + '</span></div><div class="num"><b>' + nums.concluidos + '</b><span>' + (nums.concluidos === 1 ? 'trabalho concluído' : 'trabalhos concluídos') + '</span></div><div class="num"><b>' + nums.disponiveis + '</b><span>' + (nums.disponiveis === 1 ? 'pessoa disponível' : 'pessoas disponíveis') + '</span></div></div>';
  dir += '<div class="col"><h2 class="h2">Pedidos recentes<button type="button" data-a="ir" data-v="pedidos">Ver todos</button></h2>' + (abertos.length ? '<div class="lista">' + abertos.map(p => cartaoPedido(p)).join('') + '</div>' : vazio('Não há mais pedidos abertos', 'Quando alguém publicar um pedido, aparece aqui.', '', 'trabalhos')) + '</div>';
  const des = Loja.desafio();
  if (des) dir += '<div class="card desafio"><h2>Desafio do mês</h2><b class="quebra">' + esc(des.titulo) + '</b><p>' + ligacoes(esc(des.texto)) + '</p><span class="muted sm">' + (des.area ? esc(AREA(des.area).nome) + ' · ' : '') + 'Até ' + esc(diaCurto(des.ate)) + '</span><button type="button" class="btn mini" data-a="novo-pedido-desafio">Publicar um pedido para o desafio</button></div>';
  dir += '<div class="col"><h2 class="h2">Disponíveis agora<button type="button" data-a="ir" data-v="freelancers">Ver todos</button></h2>' + (livres.length ? '<div class="lista">' + livres.map(cartaoPessoa).join('') + '</div>' : vazio('Ninguém disponível de momento', 'Quem marcar o perfil como disponível aparece aqui.', '', 'perfil')) + '</div>';
  return '<h1 class="ola">' + ola + ', ' + esc(eu.nome.replace(/^Prof\.\s*/i, '').split(' ')[0]) + '</h1><div class="two"><div class="col g22">' + esq + '</div><div class="col g22">' + dir + '</div></div>';
}
function ecraInicio() {
  if (NAV.sub && NAV.sub.t === 'post') return ecraPost(NAV.sub.id);
  const dest = Loja.destaques();
  let dir = cartaoMini() + blocoConvites();
  { const sug = Loja.talvezConhecas(3); if (sug.length) dir += '<div class="col"><h2 class="h2">Pessoas que talvez conheças<button type="button" data-a="rede-seg" data-s="ligacoes">Ver mais</button></h2><div class="lista">' + sug.map(x => '<div class="prop fila">' + quemBtn(x.p, x.razao) + botaoLigacao(x.p.uid) + '</div>').join('') + '</div></div>'; }
  const mural = Loja.mural();
  if (mural.length) dir += '<div class="col"><h2 class="h2">Mural da comunidade</h2><div class="mural">' + mural.map(p => '<button type="button" class="mural-i" data-a="ver-pedido" data-id="' + esc(p.id) + '"><img loading="lazy" decoding="async" src="' + imgSegura(p.entrega.img) + '" alt=""><span>' + esc(p.titulo) + '</span></button>').join('') + '</div></div>';
  if (dest.length) dir += '<div class="card"><h2>Quem mais ajudou este mês</h2>' + dest.map((d, i) => '<div class="exp"><span class="lugar">' + (i + 1) + '</span>' + quemBtn(d.p, d.n === 1 ? '1 trabalho concluído' : d.n + ' trabalhos concluídos') + '</div>').join('') + '</div>';
  return pagina('Publicações') + '<div class="two"><div class="col g22">' + blocoAnuncio() + blocoFeed() + '</div><div class="col g22">' + dir + '</div></div>';
}
