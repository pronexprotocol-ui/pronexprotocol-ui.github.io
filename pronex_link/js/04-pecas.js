/* Pronex_Link · 04-pecas.js
   Navegação entre ecrãs e peças que se repetem em vários: cabeçalho, estado vazio, cartão de pedido e de pessoa. */
'use strict';
// Os ecrãs desta secção. O menu é o mesmo em toda a app PRONEX e está em js/marca.js (pxMenu): é lá que se diz em que
// separador aparece cada um e com que nome (Trabalhos: trabalhos, pedidos · Comunidade: inicio, freelancers, conversas ·
// Estudar: estudo · Perfil: perfil). Os endereços (#pedidos, #conversas…) já existiam antes do menu único e não mudam.
const ECRAS = ['trabalhos', 'pedidos', 'inicio', 'freelancers', 'conversas', 'estudo', 'perfil'];
const CASA = 'trabalhos';   // o ecrã em que a secção abre e para onde o botão «voltar» regressa
// NAV.v = ecrã ativo; NAV.sub = o que está aberto por cima dele (um pedido, uma pessoa, uma conversa).
let NAV = { v: CASA, sub: null };
const PILHA = [];
const FILTROS_INICIAIS = { perfTab: 'resumo', pnSep: 'res', pnQ: '', pedSeg: 'abertos', pedArea: '', pedQ: '', pedOrd: 'recentes', pedFmt: '', pesArea: '', pesQ: '', pesDisp: false, pesGuard: false, pesEscola: false, pedEscola: false, pesOrd: 'sugeridos', redeSeg: 'pessoas', vagaTipo: '', estSeg: 'duvidas', estArea: '', estExame: '', estEstado: 'todas', estQ: '', cvQ: '' };
const F = Object.assign({}, FILTROS_INICIAIS);

function ir(v) { PILHA.length = 0; NAV = { v, sub: null }; try { if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v); } catch (e) { /* sem histórico */ } desenhar(true); }
function abrir(sub, v) { PILHA.push(NAV); NAV = { v: v || NAV.v, sub }; desenhar(true); }
// Dentro do mensageiro, trocar de conversa não empilha ecrãs: «Voltar» sai sempre para a lista.
function abrirNoMensageiro(sub) { if (NAV.v === 'conversas' && NAV.sub && (NAV.sub.t === 'conversa' || NAV.sub.t === 'sala')) { NAV = { v: 'conversas', sub }; desenhar(true); } else abrir(sub, 'conversas'); }
function voltar() { NAV = PILHA.pop() || { v: NAV.v, sub: null }; desenhar(true); }
// Ligações diretas: #pedido/<id>, #pessoa/<uid>, #conversa/<id> (para partilhar um pedido, ou abrir a partir de um aviso).
function hashDe(nav) { const s = nav.sub; return s ? (s.t === 'pessoa' ? '#pessoa/' + s.uid : '#' + s.t + '/' + s.id) : '#' + nav.v; }
function lerLigacao(h) { const m = /^#?(pedido|pessoa|conversa|post|grupo|vaga|duvida|sessao|sala)\/([A-Za-z0-9_~-]{1,128})$/.exec(h || ''); return m ? { t: m[1], id: m[2], em: Date.now() } : null; }
let LIGACAO = lerLigacao(location.hash);
// Abre a ligação pendente quando o que ela aponta já chegou (com conta, os dados chegam aos poucos).
function abrirLigacao() {
  const l = LIGACAO; if (!l) return false;
  const existe = l.t === 'pedido' ? Loja.pedido(l.id) : l.t === 'pessoa' ? Loja.pessoa(l.id) : l.t === 'post' ? Loja.post(l.id) : l.t === 'grupo' ? Loja.grupo(l.id) : l.t === 'vaga' ? Loja.vaga(l.id) : l.t === 'duvida' ? Loja.duvida(l.id) : l.t === 'sessao' ? Loja.sessao(l.id) : l.t === 'sala' ? Loja.sala(l.id) : Loja.conversa(l.id);
  if (!existe) { if (Date.now() - l.em > 20000 || !Nuvem.ativa()) { LIGACAO = null; if (Date.now() - l.em < 60000) toast('Não encontrei o que essa ligação mostra. Pode ter sido apagado.'); } return false; }
  LIGACAO = null; PILHA.length = 0;
  if (l.t === 'pessoa' && l.id === DB.eu) NAV = { v: 'perfil', sub: null };
  else NAV = { v: { pedido: 'pedidos', vaga: 'pedidos', pessoa: 'freelancers', grupo: 'freelancers', post: 'inicio', duvida: 'estudo', sessao: 'estudo' }[l.t] || 'conversas', sub: l.t === 'pessoa' ? { t: 'pessoa', uid: l.id } : { t: l.t, id: l.id } };
  return true;
}
// Abre aquilo de que um aviso fala.
function irParaAlvo(alvo) { if (!alvo) return; if (alvo.t === 'post') abrir({ t: 'post', id: alvo.id }, 'inicio'); else if (alvo.t === 'vaga') abrir({ t: 'vaga', id: alvo.id }, 'pedidos'); else if (alvo.t === 'ligacao') { F.redeSeg = 'ligacoes'; ir('freelancers'); } else if (alvo.t === 'pedido') abrir({ t: 'pedido', id: alvo.id }, 'pedidos'); else if (alvo.t === 'duvida' || alvo.t === 'sessao') abrir({ t: alvo.t, id: alvo.id }, 'estudo'); else if (alvo.t === 'pessoa') { if (alvo.id === DB.eu) ir('perfil'); else abrir({ t: 'pessoa', uid: alvo.id }, 'freelancers'); } }

const pagina = (titulo, extra) => '<div class="pagehead"><h1>' + esc(titulo) + '</h1>' + (extra || '') + '</div>';
const btnVoltar = () => '<button type="button" class="back" data-a="voltar">' + ico('voltar') + 'Voltar</button>';
// peca: uma peça 3D; com «nex:» e o nome de uma animação, aparece o Nex a fazê-la
const vazio = (t, p, btn, peca) => '<div class="vazio">' + (/^nex:/.test(peca || '') ? pxNex('normal', 148, true, peca.slice(4)) : pxPeca(peca || 'caixa_vazia', 104)) + '<b>' + esc(t) + '</b><p>' + esc(p) + '</p>' + (btn || '') + '</div>';
const tagExemplo = p => (p && p.exemplo ? ' <span class="chip">Exemplo</span>' : '');
const btnGuardar = (t, id, nome) => { const on = Loja.guardado(t, id); return '<button type="button" class="guard" data-a="guardar" data-t="' + t + '" data-id="' + esc(id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Tirar dos guardados: ' : 'Guardar: ') + esc(nome) + '">' + ico('marcador') + '</button>'; };
const filtrosArea = (acao, sel) => '<div class="filtros" role="group" aria-label="Área"><button type="button" data-a="' + acao + '" data-area="" aria-pressed="' + (!sel) + '">Todas</button>' + AREAS.map(a => '<button type="button" data-a="' + acao + '" data-area="' + a.id + '" aria-pressed="' + (sel === a.id) + '">' + esc(a.nome) + '</button>').join('') + '</div>';
// 5.0: escolher a área pela imagem (Trabalhos > Resumo)
const areasPecas = () => '<div class="pxar" role="group" aria-label="Pedidos por área">' + AREAS.filter(a => a.id !== 'outra').map(a => pxCartao({ peca: pecaArea(a.id), titulo: a.nome, cor: a.cor, attr: 'data-a="ir-area" data-area="' + a.id + '"' })).join('') + '</div>';
const quemBtn = (p, linha2) => '<button type="button" class="quem" data-a="ver-pessoa" data-uid="' + esc(p ? p.uid : '') + '">' + avatar(p) + '<div><b>' + esc(p ? p.nome : 'Conta apagada') + tagExemplo(p) + '</b><span>' + esc(linha2 != null ? linha2 : rotuloTipo(p)) + '</span></div></button>';

// O que falta fazer num trabalho, visto por quem está a olhar.
function proximoPasso(p) {
  const meu = p.uid === DB.eu, f = Loja.pessoa(p.freelancerUid), dono = Loja.pessoa(p.uid);
  if (p.estado === 'aberto') { const n = Loja.propostasDe(p.id).filter(x => x.estado === 'pendente' && x.origem === 'proposta').length; return n ? (n === 1 ? 'Tens 1 proposta por ver' : 'Tens ' + n + ' propostas por ver') : 'À espera de propostas'; }
  if (p.estado === 'em_curso') return meu ? (f ? f.nome : 'Alguém') + ' está a trabalhar nisto' : 'Falta entregares o trabalho';
  if (p.estado === 'entregue') return meu ? 'Confirma a entrega e avalia' : (Loja.podeFecharSozinho(p) ? 'Sem resposta há mais de ' + LIMITES.diasSemResposta + ' dias: já podes fechar' : 'À espera que ' + (dono ? dono.nome : 'quem pediu') + ' confirme');
  if (p.estado === 'concluido' && !meu && !p.avalDono) return 'Falta avaliares quem pediu';
  return '';
}
function cartaoPedido(p, comPasso) {
  const a = Loja.pessoa(p.uid), passo = comPasso ? proximoPasso(p) : '', n = Loja.propostasDe(p.id).filter(x => x.estado === 'pendente' && x.origem === 'proposta').length;
  return '<div class="ped">' + btnGuardar('pedidos', p.id, p.titulo) + '<button type="button" class="pedb" data-a="ver-pedido" data-id="' + esc(p.id) + '"><span class="pedl">' + pxPeca(pecaArea(p.area), 60) + '<span class="pedl-t"><span class="chips">' + chipArea(p.area) + (p.estado !== 'aberto' || comPasso ? chipEstado(p.estado) : '') + (Loja.vagasLivres(p) > 0 && (p.vagas || 1) > 1 ? '<span class="chip ok">' + (Loja.vagasLivres(p) === 1 ? 'Falta 1 na equipa' : 'Faltam ' + Loja.vagasLivres(p) + ' na equipa') + '</span>' : '') + (p.tipo !== 'projeto' ? '<span class="chip">' + esc(TIPO(p.tipo).nome) + '</span>' : '') + chipPrazo(p) + (p.oculto ? '<span class="chip bad">Oculto pela moderação</span>' : '') + '</span><strong class="pedt">' + esc(p.titulo) + '</strong></span></span>'
    + (passo ? '<p class="ped-passo">' + esc(passo) + '</p>' : '<p>' + esc(p.precisa) + '</p>')
    + '<span class="pe">' + avatar(a, 'p') + '<b>' + esc(a ? a.nome : 'Conta apagada') + '</b>' + (a && a.tipo === 'professor' ? '<span class="chip pri">Professor</span>' : '') + '<span>' + (p.estado === 'aberto' && n ? (n === 1 ? '1 proposta · ' : n + ' propostas · ') : '') + quando(p.criadoEm) + '</span></span></button></div>';
}
function cartaoPessoa(p) {
  const n = Loja.avaliacoes(p.uid).length;
  return '<div class="pes">' + btnGuardar('pessoas', p.uid, p.nome) + '<button type="button" class="pesb" data-a="ver-pessoa" data-uid="' + esc(p.uid) + '"><span class="topo">' + avatar(p) + '<div><b>' + esc(p.nome) + '</b><span>' + esc(rotuloTipo(p)) + '</span></div></span>'
    + '<span class="chips">' + p.areas.slice(0, 3).map(chipArea).join('') + '</span>'
    + (p.bio ? '<p>' + esc(p.bio) + '</p>' : '')
    + '<span class="pe">' + (n ? estrelas(Loja.media(p.uid)) + '<span>' + n + (n === 1 ? ' avaliação' : ' avaliações') + '</span>' : '<span>Ainda sem avaliações</span>') + '<span>' + (p.disponivel ? '<span class="chip ok">Disponível</span>' : '<span class="chip">Ocupado</span>') + '</span></span></button></div>';
}
