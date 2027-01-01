/* Pronex_Link · 16-ecra-estudar.js
   9.13: Comunidade com um só sítio para publicar e uma só caixa de mensagens.
   Aqui estão: as publicações todas juntas (as da rede, as perguntas das Dúvidas e as do antigo Mural), «O que queres publicar?»,
   «Começar uma conversa», os grupos de estudo com «Estudar juntos», e a porta para quem ainda só tem conta em Estudar.
   A loja destas coisas é 02d-estudar.js; a caixa de mensagens é 08-ecra-conversas.js. */
'use strict';
/* ---------- a matéria de uma pergunta ----------
   As Dúvidas guardam uma área; nem todas as matérias de Estudar têm uma área só delas (Filosofia, por exemplo). Nessas, o nome da matéria
   vai na última linha do texto («Matéria: Filosofia»): lê-se bem em qualquer versão da app, e aqui aparece como etiqueta. */
const MATERIAS = Object.keys(PXD).map(id => ({ id, fig: PXD[id][0], nome: PXD[id][1], area: PXD[id][2] })).concat(AREAS.filter(a => !['mat', 'pt', 'ing', 'desenho', '3d', 'sites', 'exames', 'outra'].includes(a.id)).map(a => ({ id: 'a-' + a.id, fig: pecaArea(a.id), nome: a.nome, area: a.id })), [{ id: 'a-outra', fig: 'outra', nome: 'Outra', area: 'outra' }]);
const SO_AREA = { mat: 'mat', pt: 'portugues', ing: 'ingles', desenho: 'desenho', '3d': 'modelacao3d', sites: 'python' }, FIM_MATERIA = /\n*Matéria: ([^\n]{2,40})\s*$/;
function materiaDe(d) { const m = FIM_MATERIA.exec(d.texto || ''), x = m && MATERIAS.find(k => k.nome === m[1] && k.area === d.area); if (x) return x; const a = AREA(d.area); return { id: SO_AREA[d.area] || 'a-' + d.area, fig: pecaArea(d.area), nome: d.area === 'outra' ? 'Outra matéria' : a.nome, area: d.area, solta: true }; }
const textoDuvida = d => { const m = materiaDe(d); return m.solta ? d.texto || '' : String(d.texto || '').replace(FIM_MATERIA, ''); };
const comMateria = (texto, m) => { const so = !m || m.id === SO_AREA[m.area] || m.id.startsWith('a-'); texto = String(texto || '').trim(); return so ? texto : (texto ? texto + '\n\n' : '') + 'Matéria: ' + m.nome; };
const chipMateria = m => '<span class="chip mt" style="--k:' + corArea2(m) + '">' + esc(m.nome) + '</span>';
const corArea2 = m => (m.area === 'outra' || !m.solta) && PXD[m.id] ? pxCorDe(m.fig) : corArea(m.area);

/* ---------- cartões ---------- */
const cabecaCartao = (uid, em, menu, extra) => { const q = Loja.quem(uid); return '<div class="post-h"><button type="button" class="pu" data-a="ver-pessoa" data-uid="' + esc(uid) + '" aria-label="Ver o perfil de ' + esc(nomeCurto(q)) + '">' + avatar(q) + '</button><div class="post-q"><span class="post-nome"><button type="button" class="ligacao" data-a="ver-pessoa" data-uid="' + esc(uid) + '"><b>' + esc(nomeCurto(q)) + '</b></button>' + (q && q.tipo === 'professor' ? '<span class="chip prof">Professor</span>' : '') + '</span><span class="muted sm">' + quando(em) + (extra || '') + '</span></div>' + menu + '</div>'; };
const blocoMelhor = (texto, uid) => { const q = Loja.quem(uid); return '<div class="melhor"><b>' + pxIco('certoc', 21) + 'Melhor resposta</b><p>' + ligacoes(esc(texto.length > 260 ? texto.slice(0, 250).replace(/\s\S*$/, '') + '…' : texto)) + '</p><span>' + esc(nomeCurto(q)) + '</span></div>'; };
const mencoes = t => t.replace(/(^|\s)@([A-Za-zÀ-ÿ0-9_]{2,30})/g, (m, a, n) => a + '<b class="men' + (norm(n) === norm(((Loja.eu() || {}).nome || '').split(' ')[0]) ? ' eu' : '') + '">@' + n + '</b>');
const REACAO_MURAL = id => REACOES_MURAL.find(r => r[0] === id) || REACOES_MURAL[0];
// Uma publicação que nasceu no Mural de Estudar: o mesmo aspeto das outras, com as respostas e as reações que já tinha.
function cartaoMural(p, sempre) {
  const r = Loja.reacoesMural(p.id), minha = r.minha ? REACAO_MURAL(r.minha) : null, cs = Loja.comsMural(p.id), aberto = sempre || COMENTARIOS_ABERTOS.has(p.id), perg = p.tipo === 'pergunta', best = perg && p.melhor && cs.find(c => c.id === p.melhor), x = ' data-id="' + esc(p.id) + '"';
  let h = '<article class="card post" id="post-' + esc(p.id) + '" aria-label="' + (perg ? 'Pergunta de ' : 'Publicação de ') + esc(nomeCurto(Loja.quem(p.uid))) + '">'
    + cabecaCartao(p.uid, p.em, '<button type="button" class="mais" data-a="mural-menu"' + x + ' aria-label="Mais opções da publicação">' + ico('mais3') + '</button>', p.oculto ? ' · <b class="bad">em revisão</b>' : '')
    + (perg || p.pin ? '<span class="chips tq">' + (p.pin ? '<span class="chip fx">' + pxIco('pino', 15) + 'Fixada</span>' : '') + (perg ? '<span class="chip pg">Pergunta</span>' : '') + '</span>' : '')
    + mencoes(textoPost(p.texto, p.id)) + (imgSegura(p.img) ? '<img loading="lazy" decoding="async" class="zoom post-img" tabindex="0" src="' + imgSegura(p.img) + '" alt="Imagem da publicação, sem descrição">' : '')
    + (best && !aberto ? blocoMelhor(best.texto, best.uid) : '')
    + '<div class="post-a" role="group" aria-label="Ações da publicação"><button type="button" data-a="reagir-mural"' + x + ' data-r="' + (minha ? minha[0] : 'gosto') + '" aria-pressed="' + !!minha + '" aria-label="' + (minha ? minha[1] : 'Gosto') + (r.total ? ', ' + r.total : '') + '">' + pxIco(minha ? minha[3] : 'gosto', 22, !!minha) + '<span>' + (minha ? minha[1] : 'Gosto') + '</span>' + (r.total ? '<b>' + r.total + '</b>' : '') + '</button>'
    + '<button type="button" data-a="abrir-coms-mural"' + x + ' aria-expanded="' + aberto + '" aria-label="' + (perg ? 'Responder' : 'Comentar') + (cs.length ? ', ' + cs.length : '') + '">' + pxIco('conversas', 22) + '<span>' + (perg ? 'Responder' : 'Comentar') + '</span>' + (cs.length ? '<b>' + cs.length + '</b>' : '') + '</button>'
    + '<button type="button" data-a="partilhar-mural"' + x + ' aria-label="Partilhar">' + pxIco('repetir', 22) + '<span>Partilhar</span></button></div>';
  if (aberto) h += '<div class="coms">' + cs.map(c => { const a = Loja.quem(c.uid), e = p.melhor === c.id, y = x + ' data-c="' + esc(c.id) + '"';
    return '<div class="com' + (e ? ' melhor-c' : '') + '"><button type="button" class="pu" data-a="ver-pessoa" data-uid="' + esc(c.uid) + '" aria-label="Ver o perfil de ' + esc(nomeCurto(a)) + '">' + avatar(a, 'p') + '</button><div class="com-c">' + (e && perg ? '<span class="com-m">' + pxIco('certoc', 18) + 'Melhor resposta</span>' : '') + '<div class="who"><b>' + esc(nomeCurto(a)) + '</b><span>' + quando(c.em) + '</span></div><p>' + mencoes(ligacoes(esc(c.texto))) + '</p><div class="com-a">'
      + (perg && p.uid === DB.eu && c.uid !== DB.eu ? '<button type="button" class="ligacao sm" data-a="melhor-mural"' + y + ' aria-pressed="' + e + '">' + (e ? 'Tirar a escolha' : 'É a melhor resposta') + '</button>' : '')
      + (c.uid === DB.eu || p.uid === DB.eu || Loja.admin() ? '<button type="button" class="ligacao sm" data-a="apagar-com-mural"' + y + '>Apagar</button>' : '<button type="button" class="ligacao sm" data-a="denunciar" data-tipo="muralcom" data-id="' + esc(p.id + '/' + c.id) + '">Denunciar</button>') + '</div></div></div>'; }).join('')
    + '<form class="linhaf com-f" id="f-comm"' + x + '>' + avatar(Loja.eu(), 'p') + '<label class="sr" for="com-' + esc(p.id) + '">' + (perg ? 'Escrever uma resposta' : 'Escrever um comentário') + '</label><input type="text" id="com-' + esc(p.id) + '" maxlength="500" placeholder="' + (perg ? 'Escreve uma resposta' : 'Escreve um comentário') + '" autocomplete="off"><button type="submit" class="btn mini pri">' + (perg ? 'Responder' : 'Comentar') + '</button></form></div>';
  return h + '</article>';
}
// Uma pergunta das Dúvidas, vista nas Publicações
function cartaoPergunta(d) {
  const rs = Loja.respostasDe(d.id), best = d.resolvida && rs.find(r => r.id === d.resolvida), m = materiaDe(d), tx = textoDuvida(d), x = ' data-id="' + esc(d.id) + '"';
  return '<article class="card post perg" id="post-' + esc(d.id) + '" aria-label="Pergunta de ' + esc(nomeCurto(Loja.quem(d.uid))) + '">'
    + cabecaCartao(d.uid, d.em, '<button type="button" class="mais" data-a="duvida-menu"' + x + ' aria-label="Mais opções da pergunta">' + ico('mais3') + '</button>', d.oculto ? ' · <b class="bad">ocultada pela moderação</b>' : '')
    + '<span class="chips tq"><span class="chip pg">Pergunta</span>' + chipMateria(m) + (d.exame ? '<span class="chip">Exame ' + esc(d.exame) + '</span>' : '') + '</span><p class="post-t"><b>' + esc(d.titulo) + '</b></p>' + textoPost(tx, d.id)
    + (imgSegura(d.img) ? '<img loading="lazy" decoding="async" class="zoom post-img" tabindex="0" src="' + imgSegura(d.img) + '" alt="Imagem da pergunta">' : '') + (best ? blocoMelhor(best.texto, best.uid) : '')
    + '<div class="post-a duas" role="group" aria-label="Ações da pergunta"><button type="button" data-a="ver-duvida"' + x + ' aria-label="' + (d.uid === DB.eu ? 'Ver as respostas' : 'Responder') + (rs.length ? ', ' + rs.length : '') + '">' + pxIco('conversas', 22) + '<span>' + (d.uid === DB.eu ? 'Respostas' : 'Responder') + '</span>' + (rs.length ? '<b>' + rs.length + '</b>' : '') + '</button><button type="button" data-a="enviar-duvida"' + x + ' aria-label="Partilhar">' + pxIco('repetir', 22) + '<span>Partilhar</span></button></div></article>';
}
/* ---------- as publicações todas juntas ---------- */
const PUB_VER = [['', 'Tudo'], ['perguntas', 'Perguntas'], ['ligacoes', 'Ligações']], PUB_PASSO = 20;
const cartaoDe = x => x.t === 'post' ? cartaoPost(Loja.post(x.id)) : x.t === 'mural' ? cartaoMural(Loja.muralPost(x.id)) : cartaoPergunta(Loja.duvida(x.id));
function blocoTudo() {
  const ver = PUB_VER.some(x => x[0] === F.pubVer) ? F.pubVer : '', L = Loja.feedTudo(ver), n = Math.max(PUB_PASSO, F.pubN || 0), O = L.slice(0, n).map(cartaoDe), P = ver ? [] : daPronex(), mais = L.length > n || (Nuvem.ativa() && !DB.est.muralTodo && DB.est.mural.length >= 40);
  let h = '', k = 0;
  // a PRONEX aparece no máximo uma vez em cada cinco; com poucas publicações, ajuda a que o ecrã não fique vazio
  if (O.length < 4) h = O.join('') + P.slice(0, O.length ? 2 : 4).join(''); else O.forEach((x, i) => { h += x; if (i % 4 === 3 && P[k]) h += P[k++]; });
  if (!O.length && ver === 'perguntas') h = vazio('Ainda não há perguntas', 'Faz a primeira: escolhes a matéria e quem souber responde.', '<button type="button" class="btn pri" data-a="nova-duvida">Fazer uma pergunta</button>', 'pergunta');
  if (!O.length && ver === 'ligacoes') h = vazio('Ainda sem publicações das tuas ligações', 'Aqui vês só o que publica quem está ligado a ti.', '<button type="button" class="btn pri" data-a="ir" data-v="freelancers">Ver pessoas</button>', 'comunidade');
  return '<div class="col feed"><div class="filtros" role="group" aria-label="Que publicações mostrar">' + PUB_VER.map(x => '<button type="button" data-a="pub-ver" data-v="' + x[0] + '" aria-pressed="' + (ver === x[0]) + '">' + x[1] + '</button>').join('') + '</div>' + h + (mais && O.length ? '<button type="button" class="btn w" data-a="pub-mais">Ver mais publicações</button>' : '') + '</div>';
}
function ecraMural(id) {
  const p = Loja.muralPost(id); if (!p || !Loja.muralVisivel().includes(p)) return btnVoltar() + vazio('Publicação indisponível', 'Pode ter sido apagada ou estar em revisão.');
  return btnVoltar() + '<h1 class="sr">Publicação de ' + esc(nomeCurto(Loja.quem(p.uid))) + '</h1><div class="narrow col">' + cartaoMural(p, true) + '</div>';
}
/* ---------- escolher ---------- */
const opEscolha = (a, fig, t, s, x) => '<button type="button" class="esc9" data-a="' + a + '"' + (x || '') + '>' + pxPeca(fig, 64) + '<span><b>' + t + '</b><small>' + s + '</small></span></button>';
const O_QUE_PUBLICAR = () => opEscolha('nova-publicacao', 'megafone', 'Uma publicação', 'Mostras um trabalho, uma dica ou uma ideia.') + opEscolha('nova-duvida', 'pergunta', 'Uma pergunta', 'Sobre uma matéria. Aparece também em Dúvidas.') + opEscolha('novo-pedido', 'trabalhos', 'Um pedido de trabalho', 'Precisas de alguém que faça uma coisa por ti.') + opEscolha('nova-sessao', 'calendario', 'Uma sessão de estudo', 'Marcas o dia, a hora e os lugares.');
const cartaoPublicar = () => '<section class="card esc9-c" aria-label="O que queres publicar?"><h2>O que queres publicar?</h2><div class="esc9-l">' + O_QUE_PUBLICAR() + '</div></section>';
const linkCopia = (h, ok) => copiar(location.origin + location.pathname + h, ok);

/* ---------- grupos de estudo ---------- */
const faltam = ms => { const m = Math.max(1, Math.ceil(ms / 60000)); return m === 1 ? 'Falta 1 minuto.' : 'Faltam ' + m + ' minutos.'; };
function barraGrupo(s) {
  const r = Loja.salaDoGrupo(s.ref), n = r ? Object.keys(r.membros).length : 0, la = r && Loja.naSalaEst(r), corre = r && r.fim > Date.now(), t = !r ? '' : !corre ? 'O tempo acabou' : la && n === 1 ? 'Estás a estudar' : la ? 'Estás com mais ' + (n - 1) : n === 1 ? 'Está 1 a estudar' : 'Estão ' + n + ' a estudar';
  return '<div class="cv-gr"><button type="button" class="pxb1 s p" data-a="' + (r ? 'abrir-sala' : 'estudar-juntos') + '" data-id="' + esc(r ? r.id : s.ref) + '">' + pxIco('relogio', 19) + 'Estudar juntos</button><button type="button" class="pxb1 s p" data-a="convidar-grupo" data-id="' + esc(s.ref) + '">' + pxIco('mais', 19) + 'Convidar</button></div>'
    + (r && (corre || la) ? '<section class="cv-sala" aria-label="Sala de estudo">' + pxPeca('cronometro', 56) + '<div><b>' + t + '</b><span data-ate="' + r.fim + '">' + (corre ? faltam(r.fim - Date.now()) : 'Façam uma pausa de 5 minutos.') + '</span></div><button type="button" class="pxb1 p" data-a="' + (la ? 'abrir-sala' : 'entrar-sala') + '" data-id="' + esc(r.id) + '">' + (la ? 'Ver' : 'Entrar') + '</button></section>' : '');
}
// O relógio da sala: a mesma hora de fim para toda a gente
let RELOGIO = 0;
function folhaSala(id) {
  clearInterval(RELOGIO); const f = folha('Estudar juntos', '<div class="sala-r" data-sala="' + esc(id) + '"></div>'); let antes = '';
  const pinta = () => {
    const o = $('.sala-r', f); if (!o || !document.contains(o)) { clearInterval(RELOGIO); return; }
    const r = Loja.salaEst(id); if (!r || !Loja.naSalaEst(r)) { clearInterval(RELOGIO); fecharFolha(); desenhar(); return; }
    const ms = r.fim - Date.now(), corre = ms > 0, dono = r.dono === DB.eu, us = Object.keys(r.membros || {}).filter(u => !Loja.bloqueadoEst(u)), k = us.join() + corre + r.fim;
    if (k !== antes) { antes = k;
      o.innerHTML = '<p class="sala-t" role="timer" aria-label="Tempo que falta"></p><p class="muted">' + (corre ? 'Estão todos a estudar ao mesmo tempo, ' + r.min + ' minutos.' : 'O tempo acabou. Façam uma pausa de 5 minutos.') + '</p><div class="sala-q">' + us.map(u => { const q = Loja.quem(u); return '<span>' + avatar(q) + '<small>' + esc(u === DB.eu ? 'Tu' : nomeCurto(q).split(' ')[0]) + '</small>' + (dono && u !== DB.eu ? '<button type="button" class="ligacao sm" data-a="tirar-da-sala" data-id="' + esc(id) + '" data-uid="' + esc(u) + '" aria-label="Tirar ' + esc(nomeCurto(q)) + ' da sala">Tirar</button>' : '') + '</span>'; }).join('') + '</div><div class="acoes">' + (dono && !corre ? '<button type="button" class="btn pri" data-a="outro-ciclo" data-id="' + esc(id) + '">Outros ' + r.min + ' minutos</button>' : '') + '<button type="button" class="btn" data-a="sair-sala" data-id="' + esc(id) + '">Sair da sala</button></div>'; }
    const s = Math.max(0, Math.ceil(ms / 1000)); $('.sala-t', o).textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };
  pinta(); RELOGIO = setInterval(pinta, 1000);
}
setInterval(() => { document.querySelectorAll('[data-ate]').forEach(e => { const ms = +e.dataset.ate - Date.now(); if (ms > 0) { const t = faltam(ms); if (e.textContent !== t) e.textContent = t; } else if (ms > -30000 && DB) desenhar(); }); }, 15000);
const linhaPessoa = (u, extra, linha2) => '<div class="prop fila"><button type="button" class="quem" data-a="ver-pessoa" data-uid="' + esc(u) + '">' + avatar(Loja.quem(u)) + '<div><b>' + esc(u === DB.eu ? 'Tu' : nomeCurto(Loja.quem(u))) + '</b><span>' + esc(linha2 || '') + '</span></div></button>' + (extra || '') + '</div>';
function folhaMembros(id) {
  const g = Loja.gestudo(id); if (!g) return; const dono = g.dono === DB.eu, us = Object.keys(g.membros || {}), fora = Object.keys(g.expulsos || {});
  folha('Quem está em ' + g.nome, '<div class="lista">' + us.map(u => linhaPessoa(u, dono && u !== DB.eu ? '<button type="button" class="btn mini" data-a="tirar-do-grupo" data-id="' + esc(id) + '" data-uid="' + esc(u) + '">Tirar</button>' : '', u === g.dono ? 'Criou o grupo' : '')).join('') + '</div>'
    + (dono && fora.length ? '<h3 class="h3f">Tiraste do grupo</h3><p class="muted sm">Não voltam a entrar com o código.</p><div class="lista">' + fora.map(u => linhaPessoa(u, '<button type="button" class="btn mini" data-a="deixar-voltar" data-id="' + esc(id) + '" data-uid="' + esc(u) + '">Deixar voltar</button>')).join('') + '</div>' : ''));
}
// Uma ação que espera pelo servidor: o botão diz que está a tratar disso e, se falhar, a folha mostra porquê.
async function comEspera(botao, erroEl, fazer) {
  const t = botao && botao.textContent; if (botao) { botao.disabled = true; botao.textContent = 'Um momento…'; } if (erroEl) erroEl.hidden = true;
  const r = await fazer(); if (botao && document.contains(botao)) { botao.disabled = false; botao.textContent = t; }
  if (r.erro) { if (erroEl && document.contains(erroEl)) { erroEl.textContent = r.erro; erroEl.hidden = false; } else toast(r.erro); return null; }
  return r;
}

/* ---------- quem só tem conta em Estudar ----------
   As conversas e as publicações abrem-se com a conta de Estudar, sem preencher mais nada. O que precisa do perfil de Trabalhos (publicar, pedir, ligar-se a alguém)
   pede-o nessa altura, uma vez, e depois faz o que a pessoa tinha pedido. */
const ABERTOS = ['conversas', 'inicio'], LER = ['duvida', 'pessoa', 'post', 'mural', 'sala', 'conversa'];
const SEM_PERFIL = new Set(['ir', 'voltar', 'fechar-folha', 'recarregar', 'sair', 'regras', 'privacidade', 'avisos', 'procurar', 'instalar', 'novidades', 'ler-avisos', 'ver-anuncio', 'fechar-anuncio', 'post-mais', 'ver-post', 'ver-mural', 'ver-video', 'ver-pessoa', 'ver-sala', 'ver-duvida', 'enviar-post', 'enviar-duvida', 'pub-ver', 'pub-mais', 'cv-ver', 'abrir-comentarios', 'ver-reacoes',
  'publicar', 'nova-conversa', 'criar-grupo-estudo', 'entrar-grupo-estudo', 'convidar-grupo', 'copiar-codigo', 'sala-menu', 'membros-grupo', 'tirar-do-grupo', 'deixar-voltar', 'sair-grupo-estudo', 'apagar-grupo-estudo', 'estudar-juntos', 'entrar-sala', 'abrir-sala', 'sair-sala', 'outro-ciclo', 'tirar-da-sala', 'salamsg-menu',
  'mural-menu', 'reagir-mural', 'escolher-reacao-mural', 'ver-reacoes-mural', 'abrir-coms-mural', 'partilhar-mural', 'melhor-mural', 'apagar-com-mural', 'bloquear-est', 'denunciar', 'pedir-perfil', 'rede-seg', 'esconder-passos']);
const soEstudo = () => !!(DB && Loja.eu() && Loja.eu().soEstudo);
// ler abre-se sempre: uma pergunta, uma publicação, uma conversa ou o perfil de alguém
const faltaPerfil = () => { if (!soEstudo()) return false; const t = NAV.sub && NAV.sub.t; return t ? !LER.includes(t) : !ABERTOS.includes(NAV.v); };
// quem chega por uma ligação (por exemplo, o endereço antigo da Conversa) não para no pedido do perfil: abre-se logo o ecrã onde ela vai aparecer
function ligacaoSemPerfil() {
  if (!LIGACAO || !LER.includes(LIGACAO.t) || !soEstudo()) return false;
  const t = LIGACAO.t; if (abrirLigacao()) return true;
  if (LIGACAO && NAV.v === 'trabalhos' && !NAV.sub) NAV = { v: t === 'sala' || t === 'conversa' ? 'conversas' : 'inicio', sub: null };
  return false;
}
function pedirPerfil(depois) {
  folha('Só falta confirmar', '<p class="muted">Para publicares, pedires ajuda e te ligares a pessoas. Só se faz uma vez.</p>' + formPerfil(Nuvem.doRegisto()), f => {
    // as regras leem-se aqui mesmo, sem perder o que já se escreveu
    const rg = $('[data-a="regras"]', f), sr = $('[data-a="sair"]', f); if (sr) sr.remove(); if (rg) { rg.removeAttribute('data-a'); rg.addEventListener('click', () => { const u = $('.regras', f); if (u) u.remove(); else rg.closest('label').insertAdjacentHTML('afterend', '<ul class="regras">' + REGRAS.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>'); }); }
    ligarPerfil($('#f-perfil', f), () => { fecharFolha(); if (!Loja.guiaVisto()) Loja.verGuia(); desenhar(); if (depois) setTimeout(depois, 80); });
  });
}
function folhaEstudante(uid) {
  const p = Loja.quem(uid); if (!p) return toast('O perfil desta pessoa ainda não chegou. Tenta daqui a pouco.'); const bl = Loja.bloqueei(uid), nums = [[p.nivel, 'nível'], [p.streak, p.streak === 1 ? 'dia seguido' : 'dias seguidos'], [p.xp, 'XP'], [p.total, p.total === 1 ? 'exercício' : 'exercícios']];
  folha(p.nome, '<div class="quem grande">' + avatar(p, 'g') + '<div><b>' + esc(p.nome) + '</b><span>' + esc([p.curso, p.escola].filter(Boolean).join(', ') || 'Estuda na PRONEX') + '</span></div></div>' + (p.bio ? '<p>' + esc(p.bio) + '</p>' : '')
    + '<div class="nums n4">' + nums.map(n => '<div class="num"><b>' + pxNum(n[0] || 0) + '</b><span>' + n[1] + '</span></div>').join('') + '</div><p class="muted sm">Ainda não tem perfil em Trabalhos: por isso não recebe pedidos nem mensagens diretas.</p>'
    + '<div class="acoes"><button type="button" class="btn" data-a="bloquear-est" data-uid="' + esc(uid) + '">' + (bl ? 'Desbloquear' : 'Bloquear') + '</button><button type="button" class="btn" data-a="denunciar" data-tipo="perfilest" data-id="' + esc(uid) + '/nick">Denunciar</button></div>');
}

Object.assign(ACOES, {
  'pub-ver': d => { F.pubVer = d.v; F.pubN = 0; desenhar(); },
  'pub-mais': () => { F.pubN = Math.max(PUB_PASSO, F.pubN || 0) + PUB_PASSO; Loja.verMaisMural(); desenhar(); },
  'cv-ver': d => { F.cvF = d.v; desenhar(); },
  publicar: () => folha('O que queres publicar?', '<div class="esc9-l">' + O_QUE_PUBLICAR() + '</div>'),
  'pedir-perfil': () => pedirPerfil(),
  'enviar-duvida': d => linkCopia('#duvida/' + d.id, 'Ligação da pergunta copiada'),

  /* ----- o que está no Mural ----- */
  'ver-mural': d => { fecharFolha(); abrir({ t: 'mural', id: d.id }, 'inicio'); },
  'reagir-mural': d => { const r = Loja.reagirMural(d.id, d.r); if (r.erro) toast(r.erro); else desenhar(); },
  'escolher-reacao-mural': d => folha('Reagir', '<div class="reacoes-esc">' + REACOES_MURAL.map(r => '<button type="button" data-r="' + r[0] + '" aria-pressed="' + (Loja.reacoesMural(d.id).minha === r[0]) + '">' + selaReacao([r[3], r[1], r[2]]) + r[1] + '</button>').join('') + '</div>', f => {
    f.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; const r = Loja.reagirMural(d.id, b.dataset.r); fecharFolha(); if (r.erro) toast(r.erro); else desenhar(); });
  }),
  'ver-reacoes-mural': d => { const de = Loja.reacoesMural(d.id).de, us = Object.keys(de).filter(u => Loja.quem(u) && !Loja.bloqueadoEst(u)); folha('Reações (' + us.length + ')', '<div class="lista">' + us.map(u => { const r = REACAO_MURAL(de[u]); return linhaPessoa(u, selaReacao([r[3], r[1], r[2]]), r[1]); }).join('') + '</div>'); },
  'abrir-coms-mural': d => { if (COMENTARIOS_ABERTOS.has(d.id)) COMENTARIOS_ABERTOS.delete(d.id); else { COMENTARIOS_ABERTOS.add(d.id); if (Nuvem.ativa()) Nuvem.est.lerComs(d.id).then(() => { if (DB) desenhar(); }); } desenhar(); setTimeout(() => { const i = document.getElementById('com-' + d.id); if (i && COMENTARIOS_ABERTOS.has(d.id)) i.focus({ preventScroll: false }); }, 30); },
  'partilhar-mural': d => linkCopia('#mural/' + d.id, 'Ligação da publicação copiada'),
  'melhor-mural': d => { const r = Loja.melhorMural(d.id, d.c); if (r.erro) toast(r.erro); else { toast(Loja.muralPost(d.id).melhor ? 'Escolhida como a melhor resposta' : 'Escolha tirada'); desenhar(); } },
  'apagar-com-mural': d => confirmar('Apagar o comentário?', 'Não dá para desfazer.', 'Apagar', () => { if (resultado(Loja.apagarComMural(d.id, d.c), null, 'Comentário apagado')) desenhar(); }, true),
  'mural-menu': d => {
    const p = Loja.muralPost(d.id); if (!p) return; const meu = p.uid === DB.eu, op = (id, t, s) => '<button type="button" class="conv" id="' + id + '"><div><b>' + t + '</b>' + (s ? '<span>' + s + '</span>' : '') + '</div></button>', n = Loja.reacoesMural(p.id).total;
    folha(p.tipo === 'pergunta' ? 'Pergunta' : 'Publicação', '<div class="lista">' + op('mm-ab', 'Abrir a publicação') + op('mm-re', 'Reagir de outra forma') + (n ? op('mm-vr', 'Ver quem reagiu') : '') + op('mm-cp', 'Copiar a ligação') + (Loja.admin() ? op('mm-fx', p.pin ? 'Desafixar' : 'Fixar no topo', 'Só o administrador.') : '')
      + (meu || Loja.admin() ? op('mm-ap', 'Apagar') : '') + (!meu ? op('mm-dn', 'Denunciar', 'O administrador vê e decide.') : '') + '</div>', f => {
      const on = (id, fn) => { const b = $('#' + id, f); if (b) b.addEventListener('click', fn); };
      on('mm-ab', () => ACOES['ver-mural']({ id: p.id })); on('mm-re', () => ACOES['escolher-reacao-mural']({ id: p.id })); on('mm-vr', () => ACOES['ver-reacoes-mural']({ id: p.id }));
      on('mm-cp', () => { fecharFolha(); ACOES['partilhar-mural']({ id: p.id }); });
      on('mm-fx', () => { if (resultado(Loja.fixarMural(p.id), null, p.pin ? 'Fixada no topo' : 'Já não está fixada')) desenhar(); });
      on('mm-ap', () => confirmar('Apagar a publicação?', 'Saem também as reações e as respostas. Não dá para desfazer.', 'Apagar', () => { if (resultado(Loja.apagarMural(p.id), null, 'Publicação apagada')) { if (NAV.sub && NAV.sub.t === 'mural') voltar(); else desenhar(); } }, true));
      on('mm-dn', () => ACOES.denunciar({ tipo: 'mural', id: p.id }));
    });
  },

  /* ----- começar uma conversa ----- */
  'nova-conversa': () => folha('Começar uma conversa', '<div class="esc9-l">' + opEscolha('falar-com', 'perfil', 'Falar com uma pessoa', 'Escolhes alguém das tuas ligações.') + opEscolha('criar-grupo-estudo', 'comunidade', 'Criar um grupo de estudo', 'Dás-lhe um nome e convidas com um código.') + opEscolha('entrar-grupo-estudo', 'pista', 'Entrar num grupo', 'Escreves o código que te deram.') + '</div>'),
  'falar-com': () => {
    const l = Loja.ligados().map(Loja.pessoa).filter(Boolean).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
    folha('Falar com uma pessoa', l.length ? (l.length > 7 ? '<label class="sr" for="fc-q">Procurar pelo nome</label><input type="search" id="fc-q" placeholder="Procurar pelo nome" autocomplete="off">' : '') + '<div class="lista" id="fc-l">' + l.map(p => '<button type="button" class="conv" data-a="mensagem-direta" data-uid="' + esc(p.uid) + '" data-n="' + esc(norm(p.nome)) + '">' + avatar(p) + '<div><b>' + esc(p.nome) + '</b><span>' + esc(p.destaque || rotuloTipo(p)) + '</span></div></button>').join('') + '</div>'
      : vazio('Ainda não tens ligações', 'Só trocas mensagens com quem está ligado a ti. Procura a pessoa e toca em «Ligar».', '<button type="button" class="btn pri" data-a="ir" data-v="freelancers">Ver pessoas</button>', 'comunidade'), f => {
      const q = $('#fc-q', f); if (q) q.addEventListener('input', () => { const v = norm(q.value); f.querySelectorAll('#fc-l .conv').forEach(b => { b.hidden = !!v && !b.dataset.n.includes(v); }); });
    });
  },
  'criar-grupo-estudo': () => folha('Criar um grupo de estudo', '<form class="form" novalidate>' + campo('ge-n', 'Nome do grupo', '<input id="ge-n" maxlength="30" placeholder="Ex.: Filosofia para o teste" autocomplete="off">', 'Com o nome de uma matéria, o grupo leva a figura dela.') + ERRO + '<button type="submit" class="btn pri w">Criar o grupo</button></form>', f => {
    $('form', f).addEventListener('submit', async e => { e.preventDefault(); const r = await comEspera($('.btn.pri', f), $('.erro', f), () => Loja.criarGrupoEstudo($('#ge-n', f).value)); if (!r) return; ACOES['ver-sala']({ id: 'ge~' + r.id }); ACOES['convidar-grupo']({ id: r.id }); });
  }),
  'entrar-grupo-estudo': d => folha('Entrar num grupo', '<form class="form" novalidate>' + campo('ge-c', 'O código que te deram', '<input id="ge-c" maxlength="120" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc((d && d.c) || '') + '">', 'Quem entra lê também as mensagens anteriores.') + ERRO + '<button type="submit" class="btn pri w">Entrar no grupo</button></form>', f => {
    $('form', f).addEventListener('submit', async e => { e.preventDefault(); const r = await comEspera($('.btn.pri', f), $('.erro', f), () => Loja.entrarGrupoEstudo($('#ge-c', f).value)); if (!r) return; fecharFolha(); toast('Entraste no grupo'); ACOES['ver-sala']({ id: 'ge~' + r.id }); });
  }),
  'convidar-grupo': d => { const g = Loja.gestudo(d.id); if (!g) return; const c = g.id.replace(/^g_/, '');
    folha('Convidar para ' + g.nome, '<p class="muted">Quem tiver o código entra no grupo e lê a conversa toda. Envia-o só a quem queres lá.</p><p class="cod9" aria-label="Código do grupo">' + esc(c) + '</p><div class="acoes"><button type="button" class="btn pri" data-a="copiar-codigo" data-c="' + esc(c) + '">' + ico('copiar') + 'Copiar o código</button>' + (navigator.share ? '<button type="button" class="btn" id="cg-env">' + ico('partilhar') + 'Enviar</button>' : '') + '</div>', f => {
      const b = $('#cg-env', f); if (b) b.addEventListener('click', () => navigator.share({ title: 'PRONEX', text: 'Entra no meu grupo de estudo na PRONEX, «' + g.nome + '». Em Comunidade, Mensagens, toca em «Nova» e em «Entrar num grupo». O código é ' + c }).catch(() => { /* cancelado */ }));
    }); },
  'copiar-codigo': d => copiar(d.c, 'Código copiado'),
  'sala-menu': d => {
    const s = Loja.sala(d.id); if (!s) return; const op = (a, t, x, h) => '<button type="button" class="conv" data-a="' + a + '" data-id="' + esc(s.ref) + '"' + (h || '') + '><div><b>' + t + '</b>' + (x ? '<span>' + x + '</span>' : '') + '</div></button>', g = s.tipo === 'ge' && Loja.gestudo(s.ref), meu = g && g.dono === DB.eu, calar = '<button type="button" class="conv" data-a="silenciar" data-id="' + esc(d.id) + '"><div><b>' + (Loja.muda(d.id) ? 'Voltar a avisar' : 'Silenciar') + '</b><span>' + (Loja.muda(d.id) ? 'Está silenciada neste aparelho.' : 'Uma hora, até amanhã ou sempre.') + '</span></div></button>';
    folha(s.nome, '<div class="lista">' + (g ? op('membros-grupo', 'Ver quem está no grupo', pessoasN(s.membros.length)) + op('convidar-grupo', 'Convidar com o código') + op('estudar-juntos', 'Estudar juntos', 'Um relógio igual para todos.') + calar + (meu ? op('apagar-grupo-estudo', 'Apagar o grupo', 'Deixa de existir para toda a gente.') : op('sair-grupo-estudo', 'Sair do grupo'))
      : '<p class="muted">Esta conversa é de toda a gente que tem conta na PRONEX. Não escrevas moradas, telefones nem dados de outras pessoas.</p>' + calar + op('regras', 'Ler as regras') + CANAIS_ABERTOS.filter(c => c[0] !== s.ref).map(c => '<button type="button" class="conv" data-a="ver-sala" data-id="ca~' + c[0] + '"><div><b>Ir para ' + esc(c[1]) + '</b></div></button>').join('')) + '</div>');
  },
  'membros-grupo': d => folhaMembros(d.id),
  'tirar-do-grupo': d => confirmar('Tirar ' + nomeCurto(Loja.quem(d.uid)) + ' do grupo?', 'Deixa de ver a conversa e não volta a entrar com o código.', 'Tirar do grupo', () => { const r = Loja.tirarDoGrupo(d.id, d.uid); if (r.erro) return toast(r.erro); toast('Já não está no grupo'); desenhar(); folhaMembros(d.id); }, true),
  'deixar-voltar': d => { const r = Loja.deixarVoltar(d.id, d.uid); if (r.erro) return toast(r.erro); toast('Pode voltar a entrar com o código'); folhaMembros(d.id); },
  'sair-grupo-estudo': d => confirmar('Sair do grupo?', 'Deixas de ver a conversa. Para voltares, precisas do código.', 'Sair do grupo', () => { if (resultado(Loja.sairGrupoEstudo(d.id), null, 'Saíste do grupo')) { if (NAV.sub && NAV.sub.id === 'ge~' + d.id) voltar(); } }, true),
  'apagar-grupo-estudo': d => confirmar('Apagar o grupo?', 'O grupo e a conversa deixam de aparecer a toda a gente. Não dá para voltar atrás.', 'Apagar o grupo', () => { if (resultado(Loja.apagarGrupoEstudo(d.id), null, 'Grupo apagado')) { if (NAV.sub && NAV.sub.id === 'ge~' + d.id) voltar(); } }, true),
  'estudar-juntos': d => { const aberta = Loja.salaDoGrupo(d.id); if (aberta && aberta.fim > Date.now()) return ACOES[Loja.naSalaEst(aberta) ? 'abrir-sala' : 'entrar-sala']({ id: aberta.id });
    folha('Estudar juntos', '<p class="muted">Abres um relógio igual para todos. Quem está no grupo vê que estás a estudar e pode juntar-se.</p><div class="marcas" role="radiogroup" aria-label="Durante quanto tempo">' + [[25, '25 minutos'], [50, '50 minutos'], [90, '1 hora e meia']].map((x, i) => '<button type="button" role="radio" aria-checked="' + !i + '" data-min="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' + ERRO + '<button type="button" class="btn pri w" id="ej-ok">Começar</button>', f => {
      const g = $('[role=radiogroup]', f); radios(g); $('#ej-ok', f).addEventListener('click', async e => { const m = +$('[aria-checked=true]', g).dataset.min, r = await comEspera(e.currentTarget, $('.erro', f), () => Loja.abrirSala(d.id, m)); if (r) { desenhar(); folhaSala(r.id); } });
    }); },
  'entrar-sala': async (d, b) => { const r = await comEspera(b, null, () => Loja.entrarSala(d.id)); if (r) { desenhar(); folhaSala(d.id); } },
  'abrir-sala': d => folhaSala(d.id),
  'sair-sala': d => { clearInterval(RELOGIO); if (resultado(Loja.sairSala(d.id), null, 'Saíste da sala')) desenhar(); },
  'outro-ciclo': d => { const r = Loja.outroCiclo(d.id); if (r.erro) toast(r.erro); else desenhar(); },
  'tirar-da-sala': d => { const r = Loja.tirarDaSala(d.id, d.uid); if (r.erro) toast(r.erro); else desenhar(); },
  'bloquear-est': d => { if (!Loja.bloqueei(d.uid)) { ACOES.bloquear(d); return; } if (resultado(Loja.bloquearEst(d.uid), null, 'Pessoa desbloqueada')) desenhar(); }
});
