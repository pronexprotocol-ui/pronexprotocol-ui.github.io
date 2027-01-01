/* Pronex_Link · 15-ecra-estudo.js
   Ecrãs e ações do Estudo (0.14): a lista de dúvidas e de sessões, uma dúvida aberta com as respostas,
   uma sessão de estudo aberta e uma conversa de grupo (equipa de um pedido ou grupo da rede). */
'use strict';
const SEG_ESTUDO = [['duvidas', 'Dúvidas'], ['sessoes', 'Sessões de estudo']];
const ESTADOS_DUVIDA = [['todas', 'Todas'], ['abertas', 'Por resolver'], ['resolvidas', 'Resolvidas'], ['minhas', 'As minhas'], ['respondi', 'Que respondi']];
const chipExame = c => c ? '<span class="chip exame">Exame ' + esc(c) + ' · ' + esc(EXAME(c)) + '</span>' : '';
const nRespostas = n => n + (n === 1 ? ' resposta' : ' respostas');
const quandoSessao = s => dataLonga(s.quando) + ', ' + hora(s.quando) + '\u2060–\u2060' + hora(Loja.fimSessao(s));   // a hora não se parte em duas linhas

/* ---------- peças ---------- */
function cartaoDuvida(d) {
  const n = Loja.respostasDe(d.id).length, mt = materiaDe(d);
  return '<div class="ped"><button type="button" class="pedb" data-a="ver-duvida" data-id="' + esc(d.id) + '"><span class="ped-f" style="--k:' + corArea2(mt) + '">' + pxFigura(mt.fig, 96) + '</span><span class="ped-t"><strong>' + esc(d.titulo) + '</strong><span>' + esc(mt.nome) + ', ' + (n ? nRespostas(n) : 'ainda sem resposta') + '</span><span class="chips">' + (d.resolvida ? '<span class="chip ok">Resolvida</span>' : '') + (d.exame ? '<span class="chip">Exame ' + esc(d.exame) + '</span>' : '') + (d.oculto ? '<span class="chip bad">Ocultada</span>' : '') + '</span>' + quemPediu(d.uid, d.em) + '</span></button></div>';
}
// O que se diz do sítio de uma sessão a quem está a ver (9.14: o sítio certo só o vê quem se inscreveu).
const sitioSessao = s => (s.formato === 'online' ? 'Online' : (Loja.vejoSessao(s) && Loja.ondeSessao(s.id)) || 'Na escola');
function cartaoSessao(s) {
  const q = Loja.pessoa(s.uid), l = Loja.livres(s), eu = Loja.inscrito(s.id), minha = s.uid === DB.eu, dt = new Date(s.quando);
  return '<button type="button" class="card ses-c" data-a="ver-sessao" data-id="' + esc(s.id) + '"><span class="ses-d" aria-hidden="true"><b>' + dt.getDate() + '</b>' + esc(dt.toLocaleDateString('pt-PT', { month: 'short' }).replace('.', '')) + '</span>'
    + '<span class="duv-t"><b>' + esc(s.titulo) + '</b><span class="muted sm">' + esc(quandoSessao(s)) + ' · ' + esc(sitioSessao(s)) + '</span>'
    + '<span class="chips">' + chipArea(s.area) + (s.cancelada ? '<span class="chip bad">Cancelada</span>' : Loja.aDecorrer(s) ? '<span class="chip ok">A decorrer</span>' : '') + (minha ? '<span class="chip">Marcaste</span>' : eu ? '<span class="chip ok">' + ico('certo') + 'Inscrito</span>' : '') + (!s.cancelada ? '<span class="chip">' + (l ? l + (l === 1 ? ' lugar livre' : ' lugares livres') : 'Sem lugares') + '</span>' : '') + '</span>'
    + '<span class="muted sm">' + (Loja.eProfessor(s.uid) ? 'Com ' : 'Marcada por ') + esc(nomeCurto(q)) + '</span></span></button>';
}
// No perfil: o que a pessoa já ajudou nas dúvidas.
function blocoEstudoPerfil(p, souEu) {
  const n = Loja.numerosDuvidas(p.uid);
  if (!n.respostas) return '';
  return '<div class="card"><h2>Dúvidas</h2>' + (n.respostas ? '<div class="nums mini3"><div class="num"><b>' + n.respostas + '</b><span>' + (n.respostas === 1 ? 'resposta dada' : 'respostas dadas') + '</span></div><div class="num"><b>' + n.escolhidas + '</b><span>' + (n.escolhidas === 1 ? 'resolveu a dúvida' : 'resolveram a dúvida') + '</span></div><div class="num"><b>' + n.votos + '</b><span>' + (n.votos === 1 ? 'voto recebido' : 'votos recebidos') + '</span></div></div>'
    : '<p class="muted">Ainda não respondeste a dúvidas. Quem responde bem fica com a resposta no perfil.</p><button type="button" class="btn mini" data-a="ir-duvidas">Ver dúvidas por resolver</button>') + '</div>';
}

/* ---------- ecrãs ---------- */
function ecraEstudo() {
  const sub = NAV.sub;
  if (sub && sub.t === 'duvida') return ecraDuvida(sub.id);
  if (sub && sub.t === 'sessao') return ecraSessao(sub.id);
  if (sub && sub.t === 'pessoa') return ecraPessoa(sub.uid);
  const seg = SEG_ESTUDO.some(s => s[0] === F.estSeg) ? F.estSeg : 'duvidas';
  const topo = pagina(seg === 'sessoes' ? 'Sessões de estudo' : 'Dúvidas', '<button type="button" class="pxb1" data-a="' + (seg === 'sessoes' ? 'nova-sessao">Marcar uma sessão' : 'nova-duvida">Fazer uma pergunta') + '</button>'), sep = pxQuemPerguntar(seg);   // 9.16: uma só fila: ao Nex, às pessoas, sessões de estudo
  if (seg === 'sessoes') {
    const minhas = Loja.sessoes({ minhas: true }), outras = Loja.sessoes({ area: F.estArea }).filter(s => !minhas.includes(s));
    return topo + filaFiltrar(sep, [nomeArea(F.estArea)].filter(Boolean), 'duv-limpar', '<div class="af-g"><b>Área</b>' + filtrosArea('est-area', F.estArea) + '</div>')
      + (minhas.length ? '<div class="col"><h2 class="h2">As tuas sessões</h2><div class="lista">' + minhas.map(cartaoSessao).join('') + '</div></div>' : '')
      + '<div class="col"><h2 class="h2">Próximas sessões</h2>' + (outras.length ? '<div class="lista">' + outras.map(cartaoSessao).join('') + '</div>' : vazio('Não há sessões marcadas', 'Marca uma: escolhe a matéria, o dia, onde é e quantos lugares há.', '', 'calendario')) + '</div>';
  }
  // 9.16: filtra-se pelas dez matérias de Estudar (e pelas outras áreas), não pelas áreas de trabalho
  const mts = MATERIAS.filter(m => PXD[m.id] || DB.duvidas.some(d => materiaDe(d).id === m.id)), mt = MATERIAS.find(m => m.id === F.estMat), l = Loja.duvidas({ area: '', exame: F.estExame, estado: F.estEstado, q: F.estQ }).filter(d => !mt || materiaDe(d).id === mt.id);
  const on = [mt && mt.nome, F.estExame && 'Exame ' + F.estExame, F.estEstado !== 'todas' && (ESTADOS_DUVIDA.find(e => e[0] === F.estEstado) || [])[1], F.estQ.trim() && '«' + F.estQ.trim().slice(0, 18) + '»'].filter(Boolean);
  return topo + filaFiltrar(sep, on, 'duv-limpar', '<label class="sr" for="dv-mat">Matéria</label><select id="dv-mat"><option value="">Todas as matérias</option>' + mts.map(m => '<option value="' + m.id + '"' + (F.estMat === m.id ? ' selected' : '') + '>' + esc(m.nome) + '</option>').join('') + '</select><label class="procura"><span class="sr">Procurar nas dúvidas</span>' + ico('procurar') + '<input type="search" id="dv-q" placeholder="Procurar nas dúvidas" value="' + esc(F.estQ) + '" autocomplete="off"></label>'
    + '<label class="sr" for="dv-exame">Exame</label><select id="dv-exame"><option value="">Todos os exames</option>' + EXAMES.map(e => '<option value="' + e[0] + '"' + (F.estExame === e[0] ? ' selected' : '') + '>' + e[0] + ' · ' + esc(e[1]) + '</option>').join('') + '</select>'
    + '<label class="sr" for="dv-estado">Mostrar</label><select id="dv-estado">' + ESTADOS_DUVIDA.map(e => '<option value="' + e[0] + '"' + (F.estEstado === e[0] ? ' selected' : '') + '>' + e[1] + '</option>').join('') + '</select>')
    + '<div class="lista" id="duv-lista">' + (l.length ? l.slice(0, 80).map(cartaoDuvida).join('') : vazio(on.length ? 'Nenhuma dúvida com estes filtros' : 'Ainda não há dúvidas', 'Pergunta o que não percebeste numa aula ou num exame. Alunos e professores respondem.', '', 'comunidade')) + '</div>' + (mt ? ponteMateria(mt.area, mt) : '');
}
// 5.0: da dúvida para a matéria. Se a área tem disciplina no Study, há um cartão que abre o trilho dela.
const ponteMateria = (area, m) => { const d = m && PXD[m.id] ? m.id : (PXA[area] || [])[1]; return d ? pxPonte({ peca: PXD[d][0], titulo: 'Estudar ' + PXD[d][1], texto: 'Abre as aulas e os exercícios de ' + PXD[d][1], href: pxDisciplina(d) }) : ''; };
function ecraDuvida(id) {
  const d = Loja.duvida(id);
  if (!d || !Loja.podeVerDuvida(d)) return btnVoltar() + vazio('Dúvida indisponível', 'Pode ter sido apagada ou ocultada.');
  const q = Loja.pessoa(d.uid), minha = d.uid === DB.eu, rs = Loja.respostasDe(id), mod = Loja.eAdmin(), aMinha = Loja.resposta(id + '_' + DB.eu);
  let h = '<div class="narrow col meio">' + btnVoltar() + '<article class="card duv">' + '<div class="autor">' + quemBtn(q, (Loja.eProfessor(d.uid) ? 'Professor · ' : '') + 'Perguntou ' + quando(d.em) + (d.editadoEm ? ' · editado' : '')) + '<button type="button" class="mais" data-a="duvida-menu" data-id="' + esc(id) + '" aria-label="Mais opções da dúvida">' + ico('mais3') + '</button></div>'
    + '<h1>' + esc(d.titulo) + '</h1><span class="chips">' + (materiaDe(d).solta ? chipArea(d.area) : chipMateria(materiaDe(d))) + chipExame(d.exame) + (d.resolvida ? '<span class="chip ok">' + ico('certo') + 'Resolvida</span>' : '') + (d.oculto ? '<span class="chip bad">Ocultada pela moderação</span>' : '') + '</span>'
    + (textoDuvida(d) ? '<p class="txt">' + ligacoes(esc(textoDuvida(d))) + '</p>' : '') + (imgSegura(d.img) ? '<img loading="lazy" decoding="async" class="zoom post-img" tabindex="0" src="' + imgSegura(d.img) + '" alt="Imagem da dúvida">' : '')
    + (!minha && !d.oculto ? '<div class="acoes"><button type="button" class="btn pri" data-a="responder-duvida" data-id="' + esc(id) + '">' + (aMinha ? ico('editar') + 'Mudar a minha resposta' : ico('conversas') + 'Responder') + '</button></div>' : '')
    + (minha && !rs.length ? '<div class="aviso">Quando alguém responder, recebes um aviso. Se resolveres sozinho, junta a explicação ao texto: ajuda quem tiver a mesma dúvida.</div>' : '')
    + (minha && rs.length && !d.resolvida ? '<div class="aviso">Alguma resposta resolveu a tua dúvida? Toca em «Resolveu a minha dúvida» para a marcar.</div>' : '') + '</article>';
  h += '<h2 class="h2">' + nRespostas(rs.length) + '</h2>';
  h += rs.length ? rs.map(r => {
    const a = Loja.pessoa(r.uid), prof = Loja.eProfessor(r.uid), esc1 = d.resolvida === r.id, v = Loja.votosDe(r.id), votei = Loja.votei(r.id);
    return '<article class="card dresp' + (esc1 ? ' escolhida' : '') + (prof ? ' prof' : '') + '" aria-label="Resposta de ' + esc(nomeCurto(a)) + '">'
      + (esc1 ? '<span class="selo-r">' + ico('certo') + 'Resolveu a dúvida</span>' : '')
      + '<div class="autor">' + quemBtn(a, quando(r.em) + (r.editadoEm ? ' · editada' : '')) + (prof ? '<span class="chip prof">Professor</span>' : '') + '<button type="button" class="mais" data-a="resposta-menu" data-id="' + esc(r.id) + '" aria-label="Mais opções da resposta">' + ico('mais3') + '</button></div>'
      + '<p class="txt">' + ligacoes(esc(r.texto)) + '</p>' + (imgSegura(r.img) ? '<img loading="lazy" decoding="async" class="zoom post-img" tabindex="0" src="' + imgSegura(r.img) + '" alt="Imagem da resposta">' : '') + (r.oculto ? '<p class="bad sm">Ocultada pela moderação</p>' : '')
      + '<div class="acoes curtas">' + (r.uid !== DB.eu ? '<button type="button" class="btn mini' + (votei ? ' pri' : '') + '" data-a="votar-resposta" data-id="' + esc(r.id) + '" aria-pressed="' + votei + '">' + ico('gosto') + (votei ? 'Ajudou-me' : 'Ajudou') + ' · ' + v + '</button>' : '<span class="muted sm">' + v + (v === 1 ? ' pessoa disse que ajudou' : ' pessoas disseram que ajudou') + '</span>')
      + (minha ? '<button type="button" class="btn mini' + (esc1 ? '' : ' ok') + '" data-a="escolher-resposta" data-d="' + esc(id) + '" data-id="' + esc(r.id) + '" aria-pressed="' + esc1 + '">' + ico('certo') + (esc1 ? 'Tirar a escolha' : 'Resolveu a minha dúvida') + '</button>' : '') + '</div></article>';
  }).join('') : vazio('Ainda sem respostas', minha ? 'Partilha a dúvida com quem sabe da matéria.' : 'Sabes a resposta? Explica passo a passo.');
  h += ponteMateria(d.area, materiaDe(d));
  if (mod && !minha) h += '<div class="acoes ligeiras"><button type="button" class="back" data-a="ocultar-duvida" data-id="' + esc(id) + '" data-o="' + (d.oculto ? '0' : '1') + '">' + ico('escudo') + (d.oculto ? 'Mostrar a dúvida' : 'Ocultar a dúvida (moderação)') + '</button></div>';
  return h + '</div>';
}
function ecraSessao(id) {
  const s = Loja.sessao(id);
  if (!s || (s.oculto && s.uid !== DB.eu && !Loja.eAdmin())) return btnVoltar() + vazio('Sessão indisponível', 'Pode ter sido apagada ou ocultada.');
  const q = Loja.pessoa(s.uid), minha = s.uid === DB.eu, vejo = Loja.vejoSessao(s), onde = vejo ? Loja.ondeSessao(id) : '', ins = Loja.inscritos(id), n = Loja.ocupados(s), eu = Loja.inscrito(id), l = Loja.livres(s), passou = Loja.fimSessao(s) <= Date.now();
  let h = btnVoltar() + '<div class="narrow col"><div class="card ses">' + '<h1>' + esc(s.titulo) + '</h1><span class="chips">' + chipArea(s.area) + (s.cancelada ? '<span class="chip bad">Cancelada</span>' : passou ? '<span class="chip">Já aconteceu</span>' : Loja.aDecorrer(s) ? '<span class="chip ok">A decorrer</span>' : '') + (s.oculto ? '<span class="chip bad">Ocultada pela moderação</span>' : '') + '</span>'
    + '<dl class="ficha"><dt>Quando</dt><dd>' + esc(quandoSessao(s)) + '</dd><dt>' + (s.formato === 'online' ? 'Online' : 'Onde') + '</dt><dd>' + (onde ? ligacoes(esc(onde)) : s.formato === 'online' ? (vejo ? 'A ligação chega pela conversa' : 'A ligação vê-se depois de te inscreveres') : vejo ? 'Na escola' : 'Na escola. O sítio certo vê-se depois de te inscreveres.') + '</dd><dt>Lugares</dt><dd>' + n + ' de ' + s.lugares + (l && !s.cancelada ? ' (' + l + (l === 1 ? ' livre' : ' livres') + ')' : '') + '</dd></dl>'
    + (s.texto ? '<p class="txt">' + ligacoes(esc(s.texto)) + '</p>' : '')
    + '<div class="autor">' + quemBtn(q, (Loja.eProfessor(s.uid) ? 'Professor · ' : '') + 'Marcou ' + quando(s.em)) + '</div><div class="acoes">';
  if (minha) h += !s.cancelada && !passou ? '<button type="button" class="btn" data-a="editar-sessao" data-id="' + esc(id) + '">' + ico('editar') + 'Mudar o local ou a descrição</button><button type="button" class="btn perigo" data-a="cancelar-sessao" data-id="' + esc(id) + '">Cancelar a sessão</button>' : '';
  else if (!s.cancelada && !passou) h += eu ? '<button type="button" class="btn" data-a="desinscrever" data-id="' + esc(id) + '">Desistir</button>' : s.quando > Date.now() ? '<button type="button" class="btn pri" data-a="inscrever" data-id="' + esc(id) + '"' + (l ? '' : ' disabled') + '>' + (l ? 'Inscrever-me' : 'Sem lugares') + '</button>' : '';
  if ((minha || eu) && !s.cancelada && !passou) h += '<button type="button" class="btn" data-a="sessao-ics" data-id="' + esc(id) + '">' + ico('calendario') + 'Juntar ao calendário</button>';
  if (!minha) h += '<button type="button" class="btn" data-a="denunciar" data-tipo="sessao" data-id="' + esc(id) + '">' + ico('bandeira') + 'Denunciar</button>';
  if (!minha && Loja.eAdmin()) h += '<button type="button" class="btn" data-a="ocultar-sessao" data-id="' + esc(id) + '" data-o="' + (s.oculto ? '0' : '1') + '">' + (s.oculto ? 'Mostrar' : 'Ocultar (moderação)') + '</button>';
  h += '</div>' + (s.cancelada && eu ? '<div class="aviso warn">Esta sessão foi cancelada por quem a marcou.</div>' : '') + '</div>';
  h += '<div class="card"><h2>Inscritos (' + n + ')</h2>' + (!vejo && n ? '<p class="muted">' + (n === 1 ? 'Vai uma pessoa. O nome vê-se' : 'Vão ' + n + ' pessoas. Os nomes veem-se') + ' depois de te inscreveres.</p>' : ins.length ? '<div class="lista">' + ins.map(i => '<div class="prop fila">' + quemBtn(Loja.pessoa(i.uid), 'Inscreveu-se ' + quando(i.em)) + (minha && !passou ? '<button type="button" class="btn mini" data-a="tirar-inscrito" data-id="' + esc(id) + '" data-uid="' + esc(i.uid) + '">Tirar</button>' : '') + '</div>').join('') + '</div>' : '<p class="muted">Ainda ninguém se inscreveu.</p>') + '</div>';
  return h + '</div>';
}
/* ---------- ações ---------- */
let PERG = null;   // 5.0: pergunta que vem do Study (disciplina e texto), por preencher no formulário
const MATERIAS_LOGO = 7;   // quantas se veem antes de «Ver todas»
function formDuvida(d) {
  const pg = d ? null : PERG, sel = d ? '' : (pg && (pg.disc || (MATERIAS.find(m => m.area === pg.area) || {}).id)) || '';
  const tab = m => '<button type="button" role="radio" aria-checked="' + (m.id === sel) + '" data-mt="' + m.id + '" style="--k:' + corArea2(m) + '">' + esc(m.nome) + '</button>', logo = MATERIAS.slice(0, MATERIAS_LOGO), resto = MATERIAS.slice(MATERIAS_LOGO);
  return '<form class="form" novalidate>'
    + (d ? '' : '<div class="campo"><span class="lb" id="dv-ml">Matéria</span><div class="mts" id="dv-m" role="radiogroup" aria-labelledby="dv-ml">' + logo.map(tab).join('') + '<button type="button" class="mts-v" data-todas' + (resto.some(m => m.id === sel) ? ' hidden' : '') + '>Ver todas</button><span class="mts-r"' + (resto.some(m => m.id === sel) ? '' : ' hidden') + '>' + resto.map(tab).join('') + '</span></div></div>')
    + campo('dv-t', 'A tua pergunta', '<textarea id="dv-t" rows="2" maxlength="140" placeholder="Ex.: Como calculo a derivada de uma função composta?">' + esc(d ? d.titulo : pg ? pg.titulo : '') + '</textarea>')
    + campo('dv-x', 'Explica melhor (opcional)', '<textarea id="dv-x" rows="4" maxlength="1450" placeholder="O que já tentaste, em que exercício, onde ficaste parado.">' + esc(d ? textoDuvida(d) : pg ? pg.texto : '') + '</textarea>', 'Não escrevas o teu nome completo, o telefone ou o email.')
    + (d ? '' : htmlImagem('dv-i', 'Imagem do exercício (opcional)', '') + campo('dv-e', 'É de um exame nacional? (opcional)', '<select id="dv-e"><option value="">Não</option>' + EXAMES.map(e => '<option value="' + e[0] + '"' + (F.estExame === e[0] ? ' selected' : '') + '>' + e[0] + ' · ' + esc(e[1]) + '</option>').join('') + '</select>')
      + '<p class="muted sm">Fica em Publicações e em Dúvidas, dentro de Estudar. Marcas a melhor resposta quando a tiveres.</p>')
    + ERRO + '<button type="submit" class="btn pri w">' + (d ? 'Guardar' : 'Publicar a pergunta') + '</button></form>';
}
// Ficheiro de calendário (.ics) para a sessão: abre no calendário do telemóvel ou do computador.
// 9.16: um só ficheiro de calendário para sessões, reuniões e prazos. o = { id, titulo, de, ate (em milissegundos) ou dia ('AAAA-MM-DD'), onde, texto, antes }
function ics(o) {
  const z = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''), t = x => String(x || '').replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n'), dia = o.dia && o.dia.replace(/-/g, '');
  const seg = o.dia && new Date(Date.parse(o.dia + 'T12:00:00Z') + 86400000).toISOString().slice(0, 10).replace(/-/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PRONEX//PT', 'BEGIN:VEVENT', 'UID:' + o.id + '@pronex', 'DTSTAMP:' + z(Date.now()), o.dia ? 'DTSTART;VALUE=DATE:' + dia : 'DTSTART:' + z(o.de), o.dia ? 'DTEND;VALUE=DATE:' + seg : 'DTEND:' + z(o.ate), 'SUMMARY:' + t(o.titulo), o.onde ? 'LOCATION:' + t(o.onde) : '', 'DESCRIPTION:' + t(o.texto), 'BEGIN:VALARM', 'TRIGGER:-' + (o.antes || 'PT30M'), 'ACTION:DISPLAY', 'DESCRIPTION:' + t(o.titulo), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
}
function darIcs(nome, texto) { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: 'text/calendar' })); a.download = nome + '.ics'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); } catch (e) { toast('Não foi possível criar o ficheiro.'); } }
const icsSessao = s => ics({ id: s.id, titulo: s.titulo, de: s.quando, ate: Loja.fimSessao(s), onde: s.formato === 'online' ? 'Online' : Loja.ondeSessao(s.id) || 'Na escola', texto: (s.texto ? s.texto + '\n' : '') + location.origin + location.pathname + '#sessao/' + s.id });
Object.assign(ACOES, {
  'estudo-seg': d => { F.estSeg = d.s; desenhar(true); },
  'duv-limpar': () => { F.estArea = F.estMat = F.estExame = F.estQ = ''; F.estEstado = 'todas'; F.afinar = false; desenhar(); },
  'est-area': d => { F.estArea = d.area; desenhar(); },
  'ir-duvidas': () => { F.estSeg = 'duvidas'; F.estEstado = 'abertas'; ir('estudo'); },
  'ver-duvida': d => abrir({ t: 'duvida', id: d.id }, 'estudo'),
  'ver-sessao': d => abrir({ t: 'sessao', id: d.id }, 'estudo'),
  'ver-sala': d => abrirNoMensageiro({ t: 'sala', id: d.id }),
  'nova-duvida': () => folha('Fazer uma pergunta', formDuvida(null), f => {
    PERG = null;
    const img = campoImagem(f, 'dv-i', '', 900), g = $('#dv-m', f); radios(g);
    g.addEventListener('click', e => { if (!e.target.closest('[data-todas]')) return; e.target.hidden = true; const r = $('.mts-r', g); r.hidden = false; r.firstElementChild.focus(); });
    $('form', f).addEventListener('submit', e => { e.preventDefault(); const t = $('#dv-t', f).value.replace(/\s*\n\s*/g, ' '), x = $('#dv-x', f).value, s = $('[aria-checked=true]', g), m = s && MATERIAS.find(k => k.id === s.dataset.mt); if (!m) { const er = $('.erro', f); er.textContent = 'Escolhe a matéria da pergunta.'; er.hidden = false; $('[role=radio]', g).focus(); return; } verificarAntes([t, x], () => { const r = Loja.perguntarDuvida({ titulo: t, texto: comMateria(x, m), area: m.area, exame: $('#dv-e', f).value, img: img() }); if (resultado(r, $('.erro', f), 'Pergunta publicada')) abrir({ t: 'duvida', id: r.id }, 'estudo'); }); });
  }),
  'duvida-menu': d => {
    const x = Loja.duvida(d.id); if (!x) return; const minha = x.uid === DB.eu;
    folha('Dúvida', '<div class="lista">' + '<button type="button" class="conv" id="dm-ligar"><div><b>Copiar a ligação</b><span>Para enviar a quem sabe da matéria.</span></div></button>'
      + (minha ? '<button type="button" class="conv" id="dm-edit"><div><b>Mudar o texto</b></div></button><button type="button" class="conv" id="dm-ap"><div><b>Apagar a dúvida</b><span>Saem também as respostas.</span></div></button>' : '<button type="button" class="conv" id="dm-den"><div><b>Denunciar a dúvida</b></div></button>') + '</div>', f => {
      $('#dm-ligar', f).addEventListener('click', () => { fecharFolha(); copiar(location.origin + location.pathname + '#duvida/' + x.id, 'Ligação copiada'); });
      const ed = $('#dm-edit', f), ap = $('#dm-ap', f), dn = $('#dm-den', f);
      if (ed) ed.addEventListener('click', () => { fecharFolha(); folha('Mudar a dúvida', formDuvida(x), g => { $('form', g).addEventListener('submit', e => { e.preventDefault(); const t = $('#dv-t', g).value.replace(/\s*\n\s*/g, ' '), tx = $('#dv-x', g).value; verificarAntes([t, tx], () => resultado(Loja.editarDuvida(x.id, { titulo: t, texto: comMateria(tx, materiaDe(x)) }), $('.erro', g), 'Dúvida guardada')); }); }); });
      if (ap) ap.addEventListener('click', () => { fecharFolha(); confirmar('Apagar a dúvida?', 'Saem também as respostas. Não dá para voltar atrás.', 'Apagar', () => { if (resultado(Loja.apagarDuvida(x.id), null, 'Dúvida apagada')) voltar(); }, true); });
      if (dn) dn.addEventListener('click', () => { fecharFolha(); ACOES.denunciar({ tipo: 'duvida', id: x.id }, { autor: x.uid, citacao: x.titulo }); });
    });
  },
  'responder-duvida': d => {
    const x = Loja.duvida(d.id), ant = Loja.resposta(d.id + '_' + DB.eu); if (!x) return;
    folha(ant ? 'Mudar a minha resposta' : 'Responder', '<form class="form" novalidate><p class="muted">' + esc(x.titulo) + '</p>' + campo('rd-t', 'A tua resposta', '<textarea id="rd-t" rows="7" maxlength="2000" placeholder="Explica passo a passo. Se puderes, diz onde se aprende isto (página do manual, aula).">' + esc(ant ? ant.texto : '') + '</textarea>', 'Explica, não dês só o resultado: assim a pessoa aprende.')
      + htmlImagem('rd-i', 'Imagem (opcional)', '') + ERRO + '<button type="submit" class="btn pri w">' + (ant ? 'Guardar' : 'Publicar a resposta') + '</button></form>', f => {
      const img = campoImagem(f, 'rd-i', ant ? ant.img : '', 900);
      $('form', f).addEventListener('submit', e => { e.preventDefault(); const t = $('#rd-t', f).value; verificarAntes([t], () => resultado(Loja.responderDuvida(d.id, t, img()), $('.erro', f), ant ? 'Resposta guardada' : 'Resposta publicada')); });
    });
  },
  'resposta-menu': d => {
    const r = Loja.resposta(d.id); if (!r) return; const minha = r.uid === DB.eu, mod = Loja.eAdmin();
    folha('Resposta', '<p class="citacao">' + esc(r.texto.slice(0, 240)) + '</p><div class="lista">' + '<button type="button" class="conv" id="rm-cp"><div><b>Copiar o texto</b></div></button>'
      + (minha ? '<button type="button" class="conv" id="rm-ed"><div><b>Mudar a resposta</b></div></button><button type="button" class="conv" id="rm-ap"><div><b>Apagar a resposta</b></div></button>' : '<button type="button" class="conv" id="rm-den"><div><b>Denunciar a resposta</b></div></button>')
      + (mod && !minha ? '<button type="button" class="conv" id="rm-oc"><div><b>' + (r.oculto ? 'Mostrar a resposta' : 'Ocultar a resposta') + '</b><span>Moderação</span></div></button>' : '') + '</div>', f => {
      $('#rm-cp', f).addEventListener('click', () => { fecharFolha(); copiar(r.texto, 'Texto copiado'); });
      const ed = $('#rm-ed', f), ap = $('#rm-ap', f), dn = $('#rm-den', f), oc = $('#rm-oc', f);
      if (ed) ed.addEventListener('click', () => { fecharFolha(); ACOES['responder-duvida']({ id: r.duvidaId }); });
      if (ap) ap.addEventListener('click', () => { fecharFolha(); confirmar('Apagar a resposta?', 'Saem também os votos que recebeu.', 'Apagar', () => resultado(Loja.apagarResposta(r.id), null, 'Resposta apagada'), true); });
      if (dn) dn.addEventListener('click', () => { fecharFolha(); ACOES.denunciar({ tipo: 'resposta', id: r.id }, { autor: r.uid, citacao: r.texto }); });
      if (oc) oc.addEventListener('click', () => resultado(Loja.ocultarResposta(r.id, !r.oculto), null, r.oculto ? 'Resposta visível' : 'Resposta ocultada'));
    });
  },
  'votar-resposta': d => { const r = Loja.votar(d.id); if (r.erro) toast(r.erro); desenhar(); },
  'escolher-resposta': d => { const tinha = (Loja.duvida(d.d) || {}).resolvida === d.id; resultado(Loja.escolherResposta(d.d, d.id), null, tinha ? 'Escolha tirada' : 'Dúvida marcada como resolvida'); },
  'ocultar-duvida': d => resultado(Loja.ocultarDuvida(d.id, d.o === '1'), null, d.o === '1' ? 'Dúvida ocultada' : 'Dúvida visível'),
  'nova-sessao': () => {
    const am = new Date(Date.now() + 86400000);
    folha('Marcar uma sessão de estudo', '<form class="form" novalidate>' + campo('ss-t', 'Título', '<input id="ss-t" maxlength="100" placeholder="Ex.: Revisões de Física e Química para o exame">')
      + campo('ss-a', 'Matéria ou área', '<select id="ss-a">' + AREAS.map(a => '<option value="' + a.id + '"' + ((F.estArea || 'mat') === a.id ? ' selected' : '') + '>' + esc(a.nome) + '</option>').join('') + '</select>')
      + '<div class="linhaf">' + campo('ss-d', 'Dia', '<input type="date" id="ss-d" min="' + hojeISO() + '" value="' + isoDe(am) + '">') + campo('ss-h', 'Hora', '<input type="time" id="ss-h" value="16:00" step="300">') + campo('ss-du', 'Duração', '<select id="ss-du">' + [[30, '30 min'], [45, '45 min'], [60, '1 hora'], [90, '1 h 30'], [120, '2 horas'], [180, '3 horas']].map(x => '<option value="' + x[0] + '"' + (x[0] === 60 ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select>') + '</div>'
      + '<div class="linhaf">' + campo('ss-f', 'Formato', '<select id="ss-f">' + FORMATOS_SESSAO.map(x => '<option value="' + x[0] + '">' + x[1] + '</option>').join('') + '</select>') + campo('ss-l', 'Lugares', '<input type="number" id="ss-l" min="2" max="30" value="8" inputmode="numeric">') + '</div>'
      + campo('ss-o', 'Onde', '<input id="ss-o" maxlength="120" placeholder="Ex.: Biblioteca, sala 12">', Loja.sitioReservado() ? 'Só o vê quem se inscrever. Se for online, podes pôr aqui a ligação.' : 'Online: diz onde vai estar a ligação (por exemplo, «na conversa do grupo»). Não ponhas a ligação aqui se a sessão for só para alguns.')
      + campo('ss-x', 'O que vão fazer (opcional)', '<textarea id="ss-x" rows="3" maxlength="800" placeholder="Matéria, o que levar, para quem é."></textarea>') + ERRO + '<button type="submit" class="btn pri w">Marcar a sessão</button></form>', f => {
      $('form', f).addEventListener('submit', e => {
        e.preventDefault(); const dt = $('#ss-d', f).value, h = $('#ss-h', f).value, q = dt && h ? new Date(dt + 'T' + h).getTime() : 0, t = $('#ss-t', f).value, o = $('#ss-o', f).value, x = $('#ss-x', f).value;
        verificarAntes([t, o, x], () => { const r = Loja.marcarSessao({ titulo: t, area: $('#ss-a', f).value, quando: q, duracao: $('#ss-du', f).value, formato: $('#ss-f', f).value, lugares: $('#ss-l', f).value, onde: o, texto: x }); if (resultado(r, $('.erro', f), 'Sessão marcada')) abrir({ t: 'sessao', id: r.id }, 'estudo'); });
      });
    });
  },
  'editar-sessao': d => { const s = Loja.sessao(d.id); if (!s) return;
    folha('Mudar a sessão', '<form class="form" novalidate>' + campo('se-o', 'Onde', '<input id="se-o" maxlength="120" value="' + esc(Loja.ondeSessao(d.id)) + '">') + campo('se-x', 'O que vão fazer', '<textarea id="se-x" rows="4" maxlength="800">' + esc(s.texto) + '</textarea>') + '<p class="muted sm">Para mudar o dia ou a hora, cancela e marca outra: quem se inscreveu pode já não poder.</p>' + ERRO + '<button type="submit" class="btn pri w">Guardar</button></form>', f => {
      $('form', f).addEventListener('submit', e => { e.preventDefault(); const o = $('#se-o', f).value, x = $('#se-x', f).value; verificarAntes([o, x], () => resultado(Loja.editarSessao(d.id, { onde: o, texto: x }), $('.erro', f), 'Sessão guardada')); });
    }); },
  'cancelar-sessao': d => confirmar('Cancelar a sessão?', 'Quem se inscreveu vê «Cancelada» em Trabalhos. Não dá para voltar atrás.', 'Cancelar a sessão', () => resultado(Loja.cancelarSessao(d.id), null, 'Sessão cancelada'), true),
  inscrever: d => resultado(Loja.inscrever(d.id), null, 'Inscrição feita. Vês o lembrete em Trabalhos no dia antes.'),
  desinscrever: d => confirmar('Desistir da sessão?', 'O teu lugar fica livre para outra pessoa.', 'Desistir', () => resultado(Loja.desinscrever(d.id), null, 'Desististe da sessão')),
  'tirar-inscrito': d => confirmar('Tirar esta pessoa da sessão?', 'O lugar fica livre.', 'Tirar', () => resultado(Loja.desinscrever(d.id, d.uid), null, 'Pessoa tirada da sessão')),
  'ocultar-sessao': d => resultado(Loja.ocultarSessao(d.id, d.o === '1'), null, d.o === '1' ? 'Sessão ocultada' : 'Sessão visível'),
  'sessao-ics': d => { const s = Loja.sessao(d.id); if (s) darIcs('sessao-' + s.id, icsSessao(s)); },
  'prazo-ics': d => { const p = Loja.pedido(d.id); if (p && p.prazo) darIcs('prazo-' + p.id, ics({ id: 'prazo-' + p.id, titulo: 'Entregar: ' + p.titulo, dia: p.prazo, antes: 'P1D', texto: location.origin + location.pathname + '#pedido/' + p.id })); },
  'reuniao-ics': d => { const c = Loja.conversa(d.c), m = c && c.msgs.find(x => x.id === d.m); if (!m || !m.reuniao) return; const o = Loja.pessoa(c.uids.find(u => u !== DB.eu)); darIcs('reuniao-' + m.id, ics({ id: m.id, titulo: 'Reunião' + (o ? ' com ' + o.nome : ''), de: m.reuniao.quando, ate: m.reuniao.quando + 1800000, onde: m.reuniao.onde, texto: 'Marcada na PRONEX.' })); },
  'salamsg-menu': d => {
    const m = Loja.msgsSala(d.s).find(x => x.id === d.m); if (!m) return; const meu = m.uid === DB.eu, cn = Loja.canalDe(d.s), g = cn && Loja.gestudo(cn), posso = meu || (cn && (Loja.admin() || (g && g.dono === DB.eu)));
    folha('Mensagem', '<p class="citacao">' + esc(semCitacao(m.texto) || 'Imagem') + '</p><div class="lista"><button type="button" class="conv" id="sm-rp"><div><b>Responder</b><span>A tua mensagem mostra a que estás a responder.</span></div></button>' + (m.texto ? '<button type="button" class="conv" id="sm-cp"><div><b>Copiar o texto</b></div></button>' : '')
      + (posso ? '<button type="button" class="conv" id="sm-ap"><div><b>Apagar mensagem</b><span>Deixa de aparecer a toda a gente.</span></div></button>' : '') + (!meu ? '<button type="button" class="conv" id="sm-den"><div><b>Denunciar mensagem</b><span>A moderação vê o texto da mensagem.</span></div></button>' : '') + '</div>', f => {
      const cp = $('#sm-cp', f), ap = $('#sm-ap', f), dn = $('#sm-den', f);
      $('#sm-rp', f).addEventListener('click', () => { fecharFolha(); RESPOSTA = { c: d.s, id: m.id, uid: m.uid, nome: nomeCurto(Loja.quem(m.uid)), texto: semCitacao(m.texto) || 'Imagem' }; desenhar(); const t = $('#msg-t'); if (t) t.focus(); });
      if (cp) cp.addEventListener('click', () => { fecharFolha(); copiar(semCitacao(m.texto), 'Texto copiado'); });
      if (ap) ap.addEventListener('click', () => { fecharFolha(); confirmar('Apagar esta mensagem?', 'Deixa de aparecer na conversa.', 'Apagar', () => resultado(Loja.apagarMsgSala(m.id, d.s), null, 'Mensagem apagada'), true); });
      if (dn) dn.addEventListener('click', () => { fecharFolha(); ACOES.denunciar({ tipo: 'salamsg', id: d.s + '/' + m.id }, { autor: m.uid, citacao: m.texto || 'Imagem' }); });
    });
  }
});
