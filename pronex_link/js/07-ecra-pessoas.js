/* Pronex_Link · 07-ecra-pessoas.js
   Lista de freelancers e o perfil de uma pessoa (o meu ou o de outra): apresentação, áreas, experiências,
   portefólio, selos, recomendações e avaliações. O separador Perfil mostra o meu perfil e as definições. */
'use strict';
function ecraFreelancers(sep) {
  if (NAV.sub && NAV.sub.t === 'pessoa') return ecraPessoa(NAV.sub.uid);
  const q = norm(F.pesQ.trim()), g = Loja.guardados().pessoas;
  let l = Loja.pessoasVisiveis().filter(p => p.areas.length);
  if (F.pesArea) l = l.filter(p => p.areas.some(a => naArea(F.pesArea, a)));
  if (F.pesDisp) l = l.filter(p => p.disponivel);
  if (F.pesGuard) l = l.filter(p => g.includes(p.uid));
  const minhaEscola = (Loja.eu().escola || '').trim(); if (F.pesEscola && minhaEscola) l = l.filter(p => norm(p.escola || '') === norm(minhaEscola));
  if (q) l = l.filter(p => norm(p.nome + ' ' + p.bio + ' ' + p.oferece + ' ' + p.ferramentas.join(' ') + ' ' + p.areas.map(a => AREA(a).nome).join(' ')).includes(q));
  const ORD = { sugeridos: (a, b) => (b.disponivel - a.disponivel) || (Loja.concluidos(b.uid) - Loja.concluidos(a.uid)) || (Loja.media(b.uid) - Loja.media(a.uid)), avaliacao: (a, b) => (Loja.media(b.uid) || 0) - (Loja.media(a.uid) || 0) || Loja.concluidos(b.uid) - Loja.concluidos(a.uid), trabalhos: (a, b) => Loja.concluidos(b.uid) - Loja.concluidos(a.uid), recentes: (a, b) => (b.criadoEm || 0) - (a.criadoEm || 0), nome: (a, b) => a.nome.localeCompare(b.nome, 'pt') };
  l.sort(ORD[F.pesOrd] || ORD.sugeridos);
  const ga = grupoDe(F.pesArea), on = [ga && (ga[2].includes(F.pesArea) ? AREA(F.pesArea).nome : ga[1]), q && '«' + F.pesQ.trim().slice(0, 18) + '»', F.pesDisp && 'Disponíveis', F.pesGuard && 'Guardados', F.pesEscola && minhaEscola && 'Da minha escola', { avaliacao: 'Melhor avaliação', trabalhos: 'Mais trabalhos', recentes: 'Chegaram há pouco', nome: 'Por nome' }[F.pesOrd]].filter(Boolean);
  return filaFiltrar(sep || '', on, 'pes-limpar', '<div class="af-g"><b>Área</b>' + filtrosArea('pes-area', F.pesArea) + '</div><label class="procura"><span class="sr">Procurar pessoas</span>' + ico('procurar') + '<input type="search" id="pes-q" placeholder="Nome, área ou programa" value="' + esc(F.pesQ) + '" autocomplete="off"></label>'
    + '<label class="sr" for="pes-ord">Ordenar</label><select id="pes-ord">' + [['sugeridos', 'Sugeridos'], ['avaliacao', 'Melhor avaliação'], ['trabalhos', 'Mais trabalhos'], ['recentes', 'Chegaram há pouco'], ['nome', 'Nome']].map(o => '<option value="' + o[0] + '"' + (F.pesOrd === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>'
    + '<label class="chk"><input type="checkbox" id="pes-disp"' + (F.pesDisp ? ' checked' : '') + '>Disponíveis</label><label class="chk"><input type="checkbox" id="pes-guard"' + (F.pesGuard ? ' checked' : '') + '>Guardados</label>' + (minhaEscola ? '<label class="chk"><input type="checkbox" id="pes-escola"' + (F.pesEscola ? ' checked' : '') + '>Da minha escola</label>' : ''))
    + '<div id="pes-lista" class="grelha">' + (l.length ? l.map(cartaoPessoa).join('') : '<div class="tudo">' + vazio(F.pesGuard && !g.length ? 'Ainda não guardaste ninguém' : 'Ninguém com esse filtro', F.pesGuard && !g.length ? 'Toca no marcador de um perfil para o encontrares aqui depois.' : 'Experimenta outra área ou apaga a pesquisa.', '', 'lupa') + '</div>') + '</div>';
}

/* 5.0: o cabeçalho do perfil é o mesmo em toda a app (comum/pronex.js, pxCabecalho): os números do estudo e dos trabalhos juntos.
   Do Study vêm o nível, os dias seguidos e o XP (gravados no perfil quando a pessoa entra); no meu perfil usa-se o resumo do aparelho, que é mais recente. */
function cabecalhoPessoa(p, souEu, feitos, av) {
  const st = Loja.study(p.uid) || {}, meu = souEu ? (pxResumoDe('study') || {}) : {}, mp = meu.perfil || {}, nivel = Math.max(1, Number(mp.nivel || st.nivel) || 1), dias = Number(meu.seq != null ? meu.seq : st.streak) || 0, xp = Number(mp.xp || st.xp) || 0;
  const curso = cursoVisivel(p) ? p.curso + (p.escola ? ' · ' + p.escola : '') : souEu ? 'Completa o teu perfil' : p.escola || '';
  const fichas = (p.disponivel ? '<span class="chip ok">Disponível</span>' : (p.areas.length ? '<span class="chip">Ocupado</span>' : '')) + (p.horas ? '<span class="chip">' + esc(p.horas) + '</span>' : '') + ((p.dias || []).length ? '<span class="chip">' + esc(DIAS_SEMANA.filter(k => p.dias.includes(k[0])).map(k => k[1]).join(', ')) + '</span>' : '')
    + (mp.liga ? '<span class="chip">' + pxPeca(PXL[mp.liga] || 'liga_bronze', 20) + 'Liga ' + esc(mp.liga) + '</span>' : '') + (p.exemplo ? '<span class="chip">Exemplo</span>' : '') + (souEu && p.cursoPrivado ? '<span class="chip">Curso: só tu o vês</span>' : '') + (Loja.suspensao(p.uid) && (souEu || Loja.eAdmin()) ? '<span class="chip bad">Suspensa</span>' : '');
  return pxCabecalho({ avatar: avatar(p, 'lg'), nome: p.nome, etiqueta: (p.tipo === 'professor' ? 'Professor' : 'Aluno') + (xp || st.nivel || mp.nivel ? ' · Nível ' + nivel : ''), linha: esc(curso), capa: imgSegura(p.capa), cor: (p.areas || []).length ? corArea(p.areas[0]) : '', fichas,
    acoes: souEu ? '<button type="button" class="btn pri" data-a="editar-perfil">' + ico('editar') + 'Editar perfil</button>' : '', extra: blocoCabecalhoRede(p, souEu),
    // 9.16: no perfil de outra pessoa, primeiro o que ela já fez e a nota; só depois os dias seguidos e o XP
    nums: (L => souEu ? L : [L[2], L[3], L[0], L[1]])([[dias, dias === 1 ? 'dia seguido' : 'dias seguidos', 'ofensiva', souEu ? '../pronex/#perfil' : ''], [pxNum(xp), 'XP no total', 'xp', souEu ? '../pronex/#perfil' : ''], [feitos, feitos === 1 ? 'trabalho feito' : 'trabalhos feitos', 'trabalhos'], [av.length ? Loja.media(p.uid).toFixed(1).replace('.', ',') : '', 'avaliação média', 'trofeu']]).filter(n => n[0] !== '') });
}
function ecraPessoa(uid) {
  const p = Loja.pessoa(uid), souEu = uid === DB.eu, eu = Loja.eu();
  if (!p || (!souEu && Loja.bloqueado(uid) && !Loja.bloqueei(uid))) return btnVoltar() + vazio('Este perfil não está disponível', 'A conta pode ter sido apagada.');
  const av = Loja.avaliacoes(uid), n = Loja.concluidos(uid), pf = Loja.portefolio(uid), sl = Loja.selos(uid), recs = Loja.recsDe(uid), cp = Loja.comoPede(uid), blq = Loja.bloqueei(uid);
  if (!souEu) Loja.registarVisita(uid);
  let h = (souEu && !NAV.sub ? '' : '<div class="linhaf entre">' + btnVoltar() + (souEu ? '' : btnGuardar('pessoas', uid, p.nome).replace('class="guard"', 'class="guard solto"')) + '</div>')
    + cabecalhoPessoa(p, souEu, n, av);
  const nv = Loja.nivel(uid), conf = Loja.confirmadas(uid), st = Loja.estatisticas(uid), B = blocosPerfilRede(p, souEu);
  if (blq) h += '<div class="aviso warn">Bloqueaste esta pessoa. Não veem os pedidos um do outro nem podem trabalhar juntos.</div><button type="button" class="btn" data-a="desbloquear" data-uid="' + esc(uid) + '">Desbloquear</button>';
  else if (!souEu) h += '<div class="acoes meio"><button type="button" class="btn pri" data-a="convidar" data-uid="' + esc(uid) + '">Convidar para um pedido</button><button type="button" class="btn" data-a="seguir" data-uid="' + esc(uid) + '" aria-pressed="' + Loja.seguidos().includes(uid) + '">' + (Loja.seguidos().includes(uid) ? 'A seguir' : 'Seguir') + '</button>' + (eu.tipo === 'professor' && p.tipo === 'aluno' ? '<button type="button" class="btn" data-a="recomendar" data-uid="' + esc(uid) + '">' + (recs.some(r => r.de === DB.eu) ? 'Editar recomendação' : 'Escrever recomendação') + '</button>' : '') + '</div>';
  const meu = souEu && !NAV.sub, seps = [['resumo', 'Portefólio'], ['sobre', 'Sobre'], ['aval', 'Avaliações']].concat(meu ? [['defs', 'Definições'], ['conta', 'Conta']] : []).concat(meu && Loja.eAdmin() ? [['painel', 'Painel']] : []);
  if (!meu && F.pesDe !== uid) { F.pesDe = uid; F.pesSep = 'resumo'; }
  let sep = meu ? F.perfTab : F.pesSep; if (!seps.some(x => x[0] === sep)) { sep = 'resumo'; if (meu) F.perfTab = sep; else F.pesSep = sep; }
  h += '<div class="seg" role="group" aria-label="Partes do perfil">' + seps.map(x => '<button type="button" data-a="' + (meu ? 'perf-tab' : 'pes-tab') + '" data-t="' + x[0] + '" aria-pressed="' + (sep === x[0]) + '">' + x[1] + '</button>').join('') + '</div>';
  const cartao = (t, c) => '<div class="card"><h2>' + t + '</h2>' + c + '</div>';
  let c = '';
  if (sep === 'defs') c = ecraDefinicoes(); else if (sep === 'conta') c = ecraConta(); else if (sep === 'painel') c = ecraPainel();
  else if (sep === 'resumo') {
    c = (souEu && pf.length ? '<div class="acoes"><button type="button" class="btn pri" data-a="editar-peca" data-id="">' + ico('mais') + 'Juntar trabalho</button><button type="button" class="btn" data-a="partilhar-perfil">' + ico('partilhar') + 'Partilhar</button><button type="button" class="btn" data-a="imprimir-portefolio">' + ico('documento') + 'PDF</button></div>' : '')
      + (pf.length ? '<div class="porte">' + pf.map(x => '<button type="button" class="peca" data-a="ver-peca" data-uid="' + esc(uid) + '" data-id="' + esc(x.id) + '" style="--k:' + corArea(x.area) + '">' + (imgSegura(x.img) ? '<img src="' + imgSegura(x.img) + '" alt="" loading="lazy" decoding="async">' : '<span class="peca-f">' + pxFigura(pecaArea(x.area), 160) + '</span>') + '<b>' + esc(x.titulo) + '</b><small>' + esc(AREA(x.area).nome) + '</small></button>').join('') + '</div>'
        : vazio(souEu ? 'Mostra o que sabes fazer' : 'Ainda sem trabalhos', souEu ? 'Junta o primeiro trabalho ao teu portefólio.' : 'Quando esta pessoa juntar trabalhos, aparecem aqui.', souEu ? '<button type="button" class="btn pri" data-a="editar-peca" data-id="">Juntar trabalho</button>' : '', 'foto')) + B.destaques + B.atividade;
  } else if (sep === 'sobre') {
    const niv = a => p.niveis[a] ? '<span class="muted sm">' + NIVEIS[p.niveis[a]] + '</span>' : '';
    if (p.bio) c += cartao(souEu ? 'Sobre mim' : 'Apresentação', '<p class="txt">' + esc(p.bio) + '</p>');
    if (p.areas.length) c += cartao('Áreas', '<ul class="areasniv">' + p.areas.map(a => '<li>' + pxPeca(pecaArea(a), 44) + '<b>' + esc(AREA(a).nome) + '</b>' + niv(a) + (conf[a] ? '<span class="chip ok">Confirmada</span>' : '') + '</li>').join('') + '</ul>' + (p.ferramentas.length ? '<span class="chips">' + p.ferramentas.map(f => '<span class="chip">' + esc(f) + '</span>').join('') + '</span>' : ''));
    if (p.oferece) c += cartao(souEu ? 'O que faço' : 'O que faz', '<p class="txt">' + esc(p.oferece) + '</p>');
    if (p.experiencias.length) c += cartao('Experiência', p.experiencias.map(e => '<div class="exp"><div><b>' + esc(e.titulo) + '</b><span>' + esc([e.onde, e.ano].filter(Boolean).join(', ')) + '</span></div>' + (souEu ? '<button type="button" class="x" data-a="editar-exp" data-id="' + esc(e.id) + '" aria-label="Editar a experiência ' + esc(e.titulo) + '">' + ico('editar') + '</button><button type="button" class="x" data-a="tirar-exp" data-id="' + esc(e.id) + '" aria-label="Apagar a experiência ' + esc(e.titulo) + '">' + ico('lixo') + '</button>' : '') + '</div>').join('') + (souEu ? '<button type="button" class="btn mini" data-a="editar-exp" data-id="">Juntar experiência</button>' : ''));
    c += B.formacao + B.competencias + B.estudo;
    if ((p.links || []).length) c += '<div class="ligacoes-ext">' + p.links.map(l => { let host = l; try { host = new URL(l).hostname.replace(/^www\./, ''); } catch (e) { /* ligação inválida */ } return /^https:\/\//.test(l) ? '<a href="' + esc(l) + '" target="_blank" rel="noopener noreferrer nofollow ugc">' + ico('partilhar') + esc(host) + '</a>' : ''; }).join('') + '</div>';
    const cq = souEu ? ((pxResumoDe('study') || {}).perfil || {}).conq || [] : [];   // 9.6: no meu perfil, uma só coleção: as de Trabalhos e as de Estudar
    if (sl.length || cq.length) c += cartao('Conquistas', '<ul class="pxselos">' + sl.map(s => [s.nome, s.desc]).concat(cq).map(s => '<li>' + pxPeca('trofeu', 48) + '<div><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></div></li>').join('') + '</ul>');
    if (souEu) {
      const falta = [[!p.bio, 'texto', 'Apresenta-te', 'editar-perfil'], [!p.areas.length, 'design', 'Escolhe as tuas áreas', 'editar-perfil'], [!p.destaque, 'ideia', 'Uma frase sobre ti', 'editar-cabecalho'], [!p.experiencias.length, 'trabalhos', 'Junta uma experiência', 'editar-exp'], [!(p.formacao || []).length, 'estudar', 'Junta a tua escola', 'nova-formacao']].filter(x => x[0]);
      if (falta.length) c += '<section class="px-s"><h2>Falta juntar</h2><div class="pxpl um">' + falta.map(x => '<button type="button" class="pxp" data-a="' + x[3] + '" data-id="">' + pxPeca(x[1], 60) + '<span><b>' + x[2] + '</b></span>' + pxIco('seguinte', 20) + '</button>').join('') + '</div></section>';
      c += '<div class="acoes"><button type="button" class="btn" data-a="imprimir-cv">' + ico('documento') + 'Currículo em PDF</button></div>' + B.visitas;
    } else if (!c) c = vazio('Ainda sem apresentação', 'Esta pessoa ainda não escreveu sobre si.', '', 'perfil');
  } else {
    const crit = Loja.criteriosDe(uid), lt = Loja.linhaTempo(uid);
    if (st.feitos || st.pedidos) c += '<div class="nums n3"><div class="num"><b>' + st.feitos + '</b><span>' + (st.feitos === 1 ? 'trabalho feito' : 'trabalhos feitos') + '</span></div><div class="num"><b>' + st.pedidos + '</b><span>' + (st.pedidos === 1 ? 'pedido' : 'pedidos') + '</span></div><div class="num"><b>' + (st.mediaDias == null ? '–' : String(st.mediaDias).replace('.', ',')) + '</b><span>dias até entregar</span></div></div>';
    if (st.feitos) c += '<div class="card nivel"><div><span class="muted sm">Nível em Trabalhos</span><b>' + esc(nv.nome) + '</b></div>' + (nv.prox ? '<div class="barra" role="img" aria-label="Faltam ' + nv.falta + ' trabalhos para ' + esc(nv.prox) + '"><i style="width:' + Math.round((nv.n - NIVEIS_CONTA[nv.i][0]) / (NIVEIS_CONTA[nv.i + 1][0] - NIVEIS_CONTA[nv.i][0]) * 100) + '%"></i></div><span class="muted sm">' + (nv.falta === 1 ? 'Falta 1 trabalho' : 'Faltam ' + nv.falta + ' trabalhos') + ' para «' + esc(nv.prox) + '»</span>' : '') + '</div>';
    if (av.length) c += cartao('Avaliações', (crit.length ? '<ul class="hbar crit" aria-label="Média por critério">' + crit.map(k => '<li><span>' + esc(k[0]) + '</span><i style="width:' + Math.round(k[1] / 5 * 100) + '%"></i><b>' + k[1].toFixed(1).replace('.', ',') + '</b></li>').join('') + '</ul>' : '') + av.map(x => { const q = Loja.pessoa(x.uid); return '<div class="aval"><div>' + estrelas(x.avaliacao.estrelas) + '</div><b class="b15">' + esc(x.titulo) + '</b>' + (x.avaliacao.texto ? '<p>' + esc(x.avaliacao.texto) + '</p>' : '') + '<span class="muted sm">' + esc(q ? q.nome : 'Conta apagada') + ', ' + quando(x.avaliacao.em) + '</span></div>'; }).join(''));
    if (cp.n) c += cartao('Como quem pede', '<div class="nums"><div class="num"><b>' + cp.media.toFixed(1).replace('.', ',') + '</b><span>em ' + cp.n + (cp.n === 1 ? ' avaliação' : ' avaliações') + '</span></div></div>');
    if (recs.length) c += cartao('Recomendações de professores', recs.map(r => { const q = Loja.pessoa(r.de); return '<div class="aval"><p>' + esc(r.texto) + '</p><span class="muted sm">' + esc(q ? q.nome : 'Conta apagada') + ', ' + quando(r.em) + '</span>' + (souEu || r.de === DB.eu ? '<button type="button" class="back" data-a="tirar-rec" data-id="' + esc(r.id) + '">Apagar recomendação</button>' : '') + '</div>'; }).join(''));
    c += B.recomendacoes;
    if (lt.length) c += cartao('Linha do tempo', '<ol class="tempo">' + lt.map(x => '<li><span class="muted sm">' + esc(dataLonga(x.em)) + '</span><button type="button" class="ligacao" data-a="ver-pedido" data-id="' + esc(x.p.id) + '">' + esc(x.p.titulo) + '</button></li>').join('') + '</ol>');
    if (!av.length && !recs.length && !B.recomendacoes) c += vazio('Ainda sem avaliações', souEu ? 'Aparecem depois do primeiro trabalho concluído.' : 'Esta pessoa ainda não foi avaliada.', '', 'trofeu');
  }
  h += '<div class="perfil-c' + (sep === 'resumo' ? ' largo' : '') + '">' + c + '</div>';
  if (meu) return h;
  if (!souEu) h += '<div class="acoes ligeiras">' + (blq ? '' : '<button type="button" class="back" data-a="bloquear" data-uid="' + esc(uid) + '">' + ico('escudo') + 'Bloquear</button>') + '<button type="button" class="back" data-a="denunciar" data-tipo="perfil" data-id="' + esc(uid) + '">' + ico('bandeira') + 'Denunciar</button></div>';
  return h;
}
