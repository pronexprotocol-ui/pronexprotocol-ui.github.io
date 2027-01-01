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
const FILTROS_INICIAIS = { perfTab: 'resumo', pnSep: 'res', pnQ: '', pedSeg: 'abertos', pedArea: '', pedQ: '', pedOrd: 'recentes', pedFmt: '', pesArea: '', pesQ: '', pesDisp: false, pesGuard: false, pesEscola: false, pedEscola: false, pesOrd: 'sugeridos', redeSeg: 'pessoas', vagaTipo: '', lado: '', estSeg: 'duvidas', estArea: '', estMat: '', estExame: '', estEstado: 'todas', estQ: '', cvQ: '', cvF: '', pubVer: '', pubN: 0 };
/* 9.16: a área e a ordem de Pedidos e de Pessoas ficam guardadas neste aparelho. Um valor que a app não conheça não entra */
const FILTROS_FICAM = { pedArea: v => areaCerta(v), pedOrd: v => ['recentes', 'prazo'].includes(v), pesArea: v => areaCerta(v), pesOrd: v => ['sugeridos', 'avaliacao', 'trabalhos', 'recentes', 'nome'].includes(v) };
const areaCerta = v => v === '' || /^g:(criar|digital|estudo)$/.test(v) || AREAS.some(a => a.id === v);
function filtrosLidos() { const r = {}; try { const g = JSON.parse(localStorage.getItem('pl-filtros') || '{}') || {}; Object.keys(FILTROS_FICAM).forEach(k => { if (typeof g[k] === 'string' && FILTROS_FICAM[k](g[k])) r[k] = g[k]; }); } catch (e) { /* sem acesso */ } return r; }
const F = Object.assign({}, FILTROS_INICIAIS, filtrosLidos());
let filtrosAntes = JSON.stringify(Object.keys(FILTROS_FICAM).map(k => F[k]));
function guardarFiltros() { const a = JSON.stringify(Object.keys(FILTROS_FICAM).map(k => F[k])); if (a === filtrosAntes) return; filtrosAntes = a; try { localStorage.setItem('pl-filtros', JSON.stringify(Object.fromEntries(Object.keys(FILTROS_FICAM).map(k => [k, F[k]])))); } catch (e) { /* sem acesso */ } }

function ir(v) { PILHA.length = 0; F.afinar = false; NAV = { v, sub: null }; try { if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v); } catch (e) { /* sem histórico */ } desenhar(true); }
function abrir(sub, v) { PILHA.push(NAV); NAV = { v: v || NAV.v, sub }; desenhar(true); }
// Dentro do mensageiro, trocar de conversa não empilha ecrãs: «Voltar» sai sempre para a lista.
function abrirNoMensageiro(sub) { if (NAV.v === 'conversas' && NAV.sub && (NAV.sub.t === 'conversa' || NAV.sub.t === 'sala')) { NAV = { v: 'conversas', sub }; desenhar(true); } else abrir(sub, 'conversas'); }
function voltar() { NAV = PILHA.pop() || { v: NAV.v, sub: null }; desenhar(true); }
// Ligações diretas: #pedido/<id>, #pessoa/<uid>, #conversa/<id> (para partilhar um pedido, ou abrir a partir de um aviso).
function hashDe(nav) { const s = nav.sub; return s ? (s.t === 'pessoa' ? '#pessoa/' + s.uid : '#' + s.t + '/' + s.id) : '#' + nav.v; }
function lerLigacao(h) { const m = /^#?(pedido|pessoa|conversa|post|mural|grupo|vaga|duvida|sessao|sala)\/([A-Za-z0-9_~-]{1,128})$/.exec(h || ''); return m ? { t: m[1], id: m[2], em: Date.now() } : null; }
let LIGACAO = lerLigacao(location.hash);
// Abre a ligação pendente quando o que ela aponta já chegou (com conta, os dados chegam aos poucos).
function abrirLigacao() {
  const l = LIGACAO; if (!l) return false;
  const existe = l.t === 'pedido' ? Loja.pedido(l.id) : l.t === 'pessoa' ? Loja.pessoa(l.id) : l.t === 'mural' ? Loja.muralPost(l.id) : l.t === 'post' ? Loja.post(l.id) : l.t === 'grupo' ? Loja.grupo(l.id) : l.t === 'vaga' ? Loja.vaga(l.id) : l.t === 'duvida' ? Loja.duvida(l.id) : l.t === 'sessao' ? Loja.sessao(l.id) : l.t === 'sala' ? Loja.sala(l.id) : Loja.conversa(l.id);
  if (!existe) { if (Date.now() - l.em > (Nuvem.aLer() ? 60000 : 20000) || !Nuvem.ativa()) { LIGACAO = null; if (Date.now() - l.em < 90000) toast('Não encontrei o que essa ligação mostra. Pode ter sido apagado.'); } return false; }
  LIGACAO = null; PILHA.length = 0;
  if (l.t === 'pessoa' && l.id === DB.eu) NAV = { v: 'perfil', sub: null };
  else NAV = { v: { pedido: 'pedidos', vaga: 'pedidos', pessoa: 'freelancers', grupo: 'freelancers', post: 'inicio', mural: 'inicio', duvida: 'estudo', sessao: 'estudo' }[l.t] || 'conversas', sub: l.t === 'pessoa' ? { t: 'pessoa', uid: l.id } : { t: l.t, id: l.id } };
  return true;
}
// Abre aquilo de que um aviso fala.
function irParaAlvo(alvo) { if (!alvo) return; if (alvo.t === 'post') abrir({ t: 'post', id: alvo.id }, 'inicio'); else if (alvo.t === 'vaga') abrir({ t: 'vaga', id: alvo.id }, 'pedidos'); else if (alvo.t === 'ligacao') { F.redeSeg = 'ligacoes'; ir('freelancers'); } else if (alvo.t === 'pedido') abrir({ t: 'pedido', id: alvo.id }, 'pedidos'); else if (alvo.t === 'duvida' || alvo.t === 'sessao') abrir({ t: alvo.t, id: alvo.id }, 'estudo'); else if (alvo.t === 'pessoa') { if (alvo.id === DB.eu) ir('perfil'); else abrir({ t: 'pessoa', uid: alvo.id }, 'freelancers'); } }

// 9.0: a primeira vista de cada ecrã: uma cor, um título e no máximo um botão
const PAGINAS = { 'Pedidos abertos': ['#FF9A52', 'trabalhos', 'Trabalhos que alguém precisa que façam. Escolhe um e manda a tua proposta.'], Pessoas: ['#FF8CC6', 'comunidade', 'Quem está cá, o que sabe fazer e se tem tempo agora.'], 'Publicações': ['#FF8CC6', 'aviao', 'Mostra um trabalho, faz uma pergunta ou pede ajuda.'], 'Dúvidas': ['#35D6A4', 'pergunta', 'Pergunta o que não percebeste. A melhor resposta sobe para o topo.'], 'Sessões de estudo': ['#35D6A4', 'quadro', 'Marca uma hora para estudar com outras pessoas, na escola ou online.'], Vagas: ['#FF9A52', 'bandeira', 'Estágios, projetos e equipas à procura de alguém como tu.'] };
const pagina = (titulo, extra, frase) => { const p = PAGINAS[titulo] || ['#5B7CFF', '']; return pxPainel({ cor: p[0], figura: p[1], nome: titulo, frase: frase || p[2] || '', acoes: extra || '', classe: 'baixo' }); };
const btnVoltar = () => '<button type="button" class="back" data-a="voltar">' + ico('voltar') + 'Voltar</button>';
// peca: uma peça 3D; com «nex:» e o nome de um gesto (comum/kz.js), aparece ele a fazê-lo
const vazio = (t, p, btn, peca) => '<div class="vazio">' + (/^nex:/.test(peca || '') ? pxNex(peca.slice(4), 200, true) : pxPeca(peca || 'caixa_vazia', 104)) + '<b>' + esc(t) + '</b><p>' + esc(p) + '</p>' + (btn || '') + '</div>';
const tagExemplo = p => (p && p.exemplo ? ' <span class="chip">Exemplo</span>' : '');
const btnGuardar = (t, id, nome) => { const on = Loja.guardado(t, id); return '<button type="button" class="guard" data-a="guardar" data-t="' + t + '" data-id="' + esc(id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Tirar dos guardados: ' : 'Guardar: ') + esc(nome) + '">' + ico('marcador') + '</button>'; };
/* 9.0: as áreas em grupos: primeiro o grupo, depois a área lá dentro. Num filtro, «g:estudo» quer dizer o grupo inteiro. */
const GRUPOS_AREA = [['criar', 'Imagem e som', ['design', 'desenho', 'foto', 'video', 'som']], ['digital', 'Sites e 3D', ['sites', '3d']], ['estudo', 'Estudo', ['mat', 'pt', 'ing', 'fq', 'exames', 'texto']]];
const grupoDe = sel => GRUPOS_AREA.find(g => sel === 'g:' + g[0] || g[2].includes(sel));
const naArea = (sel, id) => !sel || sel === id || (sel.startsWith('g:') && ((GRUPOS_AREA.find(g => 'g:' + g[0] === sel) || [])[2] || []).includes(id));
const filtrosArea = (acao, sel) => {
  const g = grupoDe(sel), b = (v, n, on) => '<button type="button" data-a="' + acao + '" data-area="' + v + '" aria-pressed="' + on + '">' + esc(n) + '</button>';
  return '<div class="filtros" role="group" aria-label="Área">' + b('', 'Tudo', !sel) + GRUPOS_AREA.map(x => b('g:' + x[0], x[1], !!g && g[0] === x[0])).join('') + '</div>'
    + (g ? '<div class="filtros sub" role="group" aria-label="' + esc(g[1]) + '">' + g[2].map(id => b(sel === id ? 'g:' + g[0] : id, AREA(id).nome, sel === id)).join('') + '</div>' : '');
};
/* 9.16: uma só fila antes de cada lista: os separadores e, no fim, «Filtrar». O que se escolhe abre por baixo; o que está escolhido lê-se sempre, com «Limpar» ao lado.
   No telemóvel, «Filtrar» é só o ícone (o nome continua lá para quem ouve o ecrã) e os separadores deslizam se não couberem. */
const barraFila = (seg, f) => '<div class="fil16"><div class="fil">' + seg + (f ? '<details class="afinar"' + (F.afinar ? ' open' : '') + '><summary' + (f.on.length ? ' class="on"' : '') + '>' + pxIco('filtro', 20) + '<span>Filtrar</span></summary></details>' : '') + '</div>'
  + (f ? '<div class="fil-p">' + f.dentro + '</div>' + (f.on.length ? '<p class="fil-on"><span>' + esc(f.on.join(', ')) + '</span><button type="button" class="ligacao" data-a="' + f.limpar + '">Limpar</button></p>' : '') : '') + '</div>';
const grupoCampo = (t, c) => '<div class="af-g"><b>' + t + '</b>' + c + '</div>';
const nomeArea = sel => { const g = grupoDe(sel); return g ? (g[2].includes(sel) ? AREA(sel).nome : g[1]) : sel ? AREA(sel).nome : ''; };
// 5.0: escolher a área pela imagem (Trabalhos > Resumo)
const areasPecas = () => { const g = GRUPOS_AREA.find(x => x[0] === F.areaG) || GRUPOS_AREA[0]; return '<div class="filtros" role="group" aria-label="Grupo de áreas">' + GRUPOS_AREA.map(x => '<button type="button" data-a="area-grupo" data-g="' + x[0] + '" aria-pressed="' + (x === g) + '">' + x[1] + '</button>').join('') + '</div><div class="pxar" role="group" aria-label="Pedidos por área">' + g[2].map(id => pxCartao({ peca: pecaArea(id), fundo: corArea(id), titulo: AREA(id).nome, attr: 'data-a="ir-area" data-area="' + id + '"' })).join('') + '</div>'; };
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
// quem publicou e quando, na última linha de um cartão
const quemPediu = (uid, em) => { const q = Loja.pessoa(uid); return '<span class="ped-q">' + avatar(q, 'p') + '<b>' + esc(q ? nomeCurto(q) : 'Conta apagada') + '</b><span>' + (q && q.tipo === 'professor' ? 'Professor, ' : '') + '<time title="' + esc(dataLonga(em)) + '">' + quando(em) + '</time></span></span>'; };
function cartaoPedido(p, comPasso) {
  const passo = comPasso ? proximoPasso(p) : '', n = Loja.propostasDe(p.id).filter(x => x.estado === 'pendente' && x.origem === 'proposta').length, pe = pecaArea(p.area);
  return '<div class="ped">' + btnGuardar('pedidos', p.id, p.titulo) + '<button type="button" class="pedb" data-a="ver-pedido" data-id="' + esc(p.id) + '"><span class="ped-f" style="--k:' + corArea(p.area) + '">' + pxFigura(pe, 96) + '</span><span class="ped-t"><strong>' + esc(p.titulo) + '</strong><span>' + esc(passo || AREA(p.area).nome) + '</span>'
    + (comPasso ? '' : '<span class="ped-r">' + esc(p.precisa) + '</span>') + '<span class="chips">' + (comPasso ? chipEstado(p.estado) : '') + (tipoCerto(p.tipo, p.area) !== 'projeto' ? '<span class="chip">' + esc(TIPO(p.tipo).nome) + '</span>' : '') + chipPrazo(p) + chipTamanho(p) + (p.estado === 'aberto' && n && !comPasso ? '<span class="chip">' + (n === 1 ? '1 proposta' : n + ' propostas') + '</span>' : '') + (Loja.vagasLivres(p) > 0 && (p.vagas || 1) > 1 ? '<span class="chip ok">' + (Loja.vagasLivres(p) === 1 ? 'Falta 1 pessoa' : 'Faltam ' + Loja.vagasLivres(p) + ' pessoas') + '</span>' : '') + (p.oculto ? '<span class="chip bad">Oculto pela moderação</span>' : '') + '</span>' + (comPasso ? '' : quemPediu(p.uid, p.criadoEm)) + '</span></button></div>';
}
function cartaoPessoa(p) {
  const n = Loja.avaliacoes(p.uid).length;
  return '<div class="pes">' + btnGuardar('pessoas', p.uid, p.nome) + '<button type="button" class="pesb" data-a="ver-pessoa" data-uid="' + esc(p.uid) + '">' + avatar(p, 'g') + '<b>' + esc(p.nome) + '</b><span>' + esc(rotuloTipo(p)) + '</span>' + (p.areas.length ? '<span class="pes-a">' + esc(p.areas.slice(0, 3).map(a => AREA(a).nome).join(', ')) + '</span>' : '') + (p.bio ? '<span class="pes-b">' + esc(p.bio) + '</span>' : '')
    + (n ? '<span class="pes-e">' + estrelas(Loja.media(p.uid)) + '<small>' + n + (n === 1 ? ' avaliação' : ' avaliações') + '</small></span>' : '<span class="pes-n">Ainda sem avaliações</span>') + (p.disponivel ? '<span class="pes-d">Tem tempo agora</span>' : '<span class="pes-d nao">Sem tempo agora</span>') + '</button></div>';
}
