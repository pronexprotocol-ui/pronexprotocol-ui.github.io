/* Pronex_Link · 02-loja.js
   Onde os dados vivem. Os ecrãs só LEEM de `DB` (e das leituras `Loja.…`) e só ESCREVEM através das ações `Loja.…()`.
   Cada ação valida tudo, grava e devolve { ok: true } ou { erro: 'texto para mostrar' }.
   Nesta versão os dados ficam guardados neste aparelho (modo de demonstração). Para ligar às contas da
   Pronex_Study troca-se o interior das ações por escritas no Firebase: os ecrãs não mudam. Ver ESTRUTURA.md.
   Secções: 1 guardar · 2 leituras · 3 perfil · 4 pedidos · 5 trabalho · 6 conversas e avisos · 7 comunidade · 8 conta */
'use strict';
const CHAVE = 'pronex-link-v1';
let DB = null;

const Loja = (function () {
  const DIA = 86400000;
  const novoId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const limpa = (s, max) => String(s == null ? '' : s).trim().slice(0, max);
  const eLink = l => /^https:\/\/[^\s]+\.[^\s]+$/i.test(l);
  // Insultos: a mesma regra da Pronex_Study. Devolve o erro a mostrar, ou ''.
  const filtro = (...textos) => { for (const t of textos) { const e = filtroPublicacao(t); if (e) return e; } return ''; };
  // Ritmo: com conta, o servidor recusa escritas muito seguidas; aqui avisa-se antes, com uma frase clara.
  const ultimo = { msg: 0, post: 0 };
  function ritmo(tipo) {
    if (typeof Nuvem === 'undefined' || !Nuvem.ativa()) return '';
    const falta = Math.ceil((ultimo[tipo] + RITMO[tipo] * 1000 - Date.now()) / 1000);
    return falta > 0 ? 'Espera ' + falta + (falta === 1 ? ' segundo' : ' segundos') + ' antes de ' + (tipo === 'msg' ? 'enviar outra mensagem.' : 'publicar outra vez.') : '';
  }
  const marcar = tipo => { ultimo[tipo] = Date.now(); };
  // Suspensão: a mesma da Pronex_Study (bans). Com conta vem do servidor; na demonstração fica em DB.bans.
  function suspensao(uid) {
    uid = uid || DB.eu;
    if (typeof Nuvem !== 'undefined' && Nuvem.ativa()) return uid === DB.eu ? Nuvem.suspensao() : (DB.bans || {})[uid] || null;
    const b = (DB.bans || {})[uid]; return b && (!b.ate || b.ate > Date.now()) ? b : null;
  }
  function bloqueadoPorSuspensao() { const b = suspensao(); return b ? 'A tua conta está suspensa' + (b.ate ? ' até ' + new Date(b.ate).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' }) : '') + '. Podes ver a app, mas não podes publicar.' : ''; }

  /* ---------- 1. Guardar ---------- */
  let memoria = null, semEspaco = false;
  function ler() { try { const raw = localStorage.getItem(CHAVE); if (raw) return JSON.parse(raw); } catch (e) { /* sem armazenamento */ } return memoria; }
  function gravar() {
    if (typeof Nuvem !== 'undefined' && Nuvem.ativa()) return Nuvem.enviar() === true;
    memoria = DB;
    try { localStorage.setItem(CHAVE, JSON.stringify(DB)); semEspaco = false; return true; }
    catch (e) { semEspaco = true; return false; }
  }
  // Faz uma mudança e desfaz tudo se não couber no aparelho (acontece com imagens grandes).
  function comEspaco(mudar) {
    const antes = JSON.stringify(DB); mudar();
    if (typeof Nuvem !== 'undefined' && Nuvem.ativa()) { const r = Nuvem.enviar(); if (r === true) return { ok: true }; DB = JSON.parse(antes); return { erro: r }; }
    if (gravar()) return { ok: true };
    DB = JSON.parse(antes); memoria = DB;
    return { erro: 'Não há espaço neste aparelho para guardar isto. Usa uma imagem mais pequena ou apaga imagens antigas.' };
  }
  function vazio() {
    const ex = dadosExemplo(Date.now());
    return Object.assign({ v: 2, eu: '', minha: '', tema: 'escuro', texto: 'normal', denuncias: [], lidas: {}, avisos: [], guardados: {}, bloqueios: {}, rascunhos: {}, guia: {}, bans: {} }, ex);
  }
  function iniciar() {
    const d = ler();
    DB = d && d.pessoas && Array.isArray(d.pedidos) ? d : vazio();
    // dados gravados por versões anteriores: junta o que falta sem apagar nada
    const ex = DB.v === 2 ? null : dadosExemplo(Date.now());
    ['propostas', 'conversas', 'denuncias', 'avisos', 'perguntas', 'recs', 'pecas'].forEach(k => { if (!Array.isArray(DB[k])) DB[k] = ex && ex[k] && k !== 'propostas' && k !== 'conversas' ? ex[k] : []; });
    // 0.13: a rede (publicações, ligações, grupos, vagas). Quem já tinha a demonstração recebe os exemplos do tutorial.
    { const ex2 = REDE_COLS.some(k => !Array.isArray(DB[k])) ? dadosExemplo(Date.now()) : null; REDE_COLS.forEach(k => { if (!Array.isArray(DB[k])) DB[k] = ex2[k] || []; });
      if (!Array.isArray(DB.salamsgs)) DB.salamsgs = (ex2 && ex2.salamsgs) || []; // 0.14: conversas de grupo
      if (ex2) Object.keys(ex2.pessoas).forEach(u => { if (DB.pessoas[u]) ['destaque', 'escola', 'aberto', 'formacao', 'destaques'].forEach(c => { if (DB.pessoas[u][c] === undefined && ex2.pessoas[u][c] !== undefined) DB.pessoas[u][c] = ex2.pessoas[u][c]; }); }); }
    // 0.3: o portefólio passou para uma lista própria (pecas); os trabalhos feitos aqui calculam-se a partir dos pedidos
    Object.values(DB.pessoas).forEach(p => { (p.portefolio || []).forEach(x => { if (x.origem !== 'trabalho' && !DB.pecas.some(k => k.id === x.id)) DB.pecas.push({ id: x.id, uid: p.uid, titulo: x.titulo, desc: x.desc || '', area: x.area, img: x.img || '', link: x.link || '', em: p.criadoEm || 0 }); }); delete p.portefolio; });
    DB.propostas.forEach(x => { if (!x.dono) x.dono = (pedido(x.pedidoId) || {}).uid || ''; });
    DB.perguntas.forEach(x => { if (!x.dono) x.dono = (pedido(x.pedidoId) || {}).uid || ''; });
    ['lidas', 'guardados', 'bloqueios', 'rascunhos', 'guia', 'bans'].forEach(k => { if (!DB[k] || typeof DB[k] !== 'object') DB[k] = {}; });
    { const e = DB.est && typeof DB.est === 'object' ? DB.est : dadosExemplo(Date.now()).est; [['grupos', []], ['salas', []], ['msgs', {}], ['ult', {}], ['mural', []], ['coms', {}], ['perfis', {}], ['bloq', []]].forEach(([k, v]) => { if (!e[k]) e[k] = v; }); DB.est = e; }   // 9.13: as conversas abertas, os grupos de estudo e o Mural
    if (!DB.study || typeof DB.study !== 'object') DB.study = (dadosExemplo(Date.now()).study) || {};
    Object.values(DB.pessoas).forEach(p => { if (!(p.cor >= 0 && p.cor < CORES)) p.cor = corInicial(p.uid); });
    Object.values(DB.pessoas).forEach(p => { p.foto = p.foto || ''; p.ferramentas = p.ferramentas || []; p.niveis = p.niveis || {}; p.horas = p.horas || ''; p.experiencias = p.experiencias || []; p.areas = p.areas || []; });
    DB.pedidos.forEach(p => { p.tarefas = p.tarefas || []; p.entregas = p.entregas || (p.entrega ? [p.entrega] : []); p.formato = p.formato || ''; p.img = p.img || ''; });
    if (!DB.texto) DB.texto = 'normal';
    DB.v = 2;
    if (DB.eu && !DB.pessoas[DB.eu]) DB.eu = '';
  }
  function repor() { DB = vazio(); gravar(); }

  /* ---------- 2. Leituras ---------- */
  const eAdmin = () => (typeof Nuvem !== 'undefined' && Nuvem.ativa() ? Nuvem.admin() || Nuvem.moderador() : true);
  const soModerador = () => typeof Nuvem !== 'undefined' && Nuvem.ativa() && !Nuvem.admin() && Nuvem.moderador();
  const corInicial = uid => { let h = 0; for (const c of String(uid)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 6; };
  const eu = () => DB.pessoas[DB.eu] || null;
  // Nível, sequência e XP da Pronex_Study (só para mostrar).
  const study = uid => ((DB.pessoas[uid] || {}).study) || (DB.study || {})[uid] || null;
  const pessoa = uid => DB.pessoas[uid] || null;
  const pedido = id => DB.pedidos.find(p => p.id === id) || null;
  // 9.14: uma só lista de bloqueios para Estudar e Trabalhos. Com conta, está escrita nos dois sítios (as regras de cada lado leem o seu) e vale o que estiver em qualquer deles.
  const comConta = () => typeof Nuvem !== 'undefined' && Nuvem.ativa();
  const listaBloqueios = () => [...new Set((DB.bloqueios[DB.eu] || []).concat(comConta() && DB.est ? DB.est.bloq : []))];
  const bloqueei = uid => (DB.bloqueios[DB.eu] || []).includes(uid) || (comConta() && !!DB.est && DB.est.bloq.includes(uid));
  const bloqueado = uid => bloqueei(uid) || (DB.bloqueios[uid] || []).includes(DB.eu); // em qualquer dos sentidos
  // Um pedido aparece nas listas se não foi ocultado pela moderação e se não há bloqueio com quem o publicou.
  const visivel = p => (p.uid === DB.eu || p.freelancerUid === DB.eu) || (!p.oculto && !bloqueado(p.uid));
  const pessoasVisiveis = () => Object.values(DB.pessoas).filter(p => p.uid !== DB.eu && !bloqueado(p.uid));
  const propostasDe = pedidoId => DB.propostas.filter(p => p.pedidoId === pedidoId);
  const conversa = id => DB.conversas.find(c => c.id === id) || null;
  // A conversa de um pedido é a de quem o está a fazer agora (se alguém desistir, a conversa antiga fica fechada).
  // A conversa deste pedido para mim: se estou na equipa, a minha; senão (quem pediu), a de quem faz.
  const conversaAtiva = pedidoId => { const p = pedido(pedidoId); if (!p || !p.freelancerUid) return null; const quem = membro(p, DB.eu) ? DB.eu : p.freelancerUid; return DB.conversas.find(c => c.pedidoId === pedidoId && c.uids[1] === quem) || null; };
  const conversaDe = (pedidoId, uid) => DB.conversas.find(c => c.pedidoId === pedidoId && c.uids[1] === uid) || null;
  // Conversa direta (sem pedido): aberta enquanto as duas pessoas estiverem ligadas.
  const conversaFechada = c => { if (!c.pedidoId) { const o = c.uids.find(u => u !== DB.eu); return bloqueado(o) || !(Loja.estadoLigacao && Loja.estadoLigacao(o) === 'ligado'); } const p = pedido(c.pedidoId); return !p || p.estado === 'cancelado' || !naEquipa(p, c.uids[1]) || bloqueado(c.uids.find(u => u !== DB.eu)); };
  const ultima = c => (c.msgs.length ? c.msgs[c.msgs.length - 1].em : 0);
  const minhasConversas = () => DB.conversas.filter(c => c.uids.includes(DB.eu)).sort((a, b) => ultima(b) - ultima(a));
  const naoLidas = c => { const k = (DB.lidas[DB.eu] || {})[c.id] || 0; return c.msgs.filter(m => m.em > k && m.uid !== DB.eu && m.por !== DB.eu).length; };
  /* 9.16: silenciar uma conversa. Fica só neste aparelho (pl-mudas): { conversa: até quando, em milissegundos }. A conversa continua na lista; só deixa de contar e de avisar */
  let mudasDe = null; const mudas = () => { if (!mudasDe) { try { mudasDe = JSON.parse(localStorage.getItem('pl-mudas')) || {}; } catch (e) { mudasDe = {}; } } return mudasDe; };
  const muda = id => (mudas()[id] || 0) > Date.now();
  function silenciar(id, ate) { const m = mudas(); if (ate) m[id] = ate; else delete m[id]; Object.keys(m).forEach(k => { if (m[k] <= Date.now()) delete m[k]; }); try { localStorage.setItem('pl-mudas', JSON.stringify(m)); } catch (e) { /* vale até fechar a app */ } }
  const totalNaoLidas = () => minhasConversas().reduce((n, c) => n + (muda(c.id) ? 0 : naoLidas(c)), 0);
  // Equipas: num pedido «Alguém para a equipa» com vagas > 1, além de quem faz (freelancerUid) entram outras pessoas
  // em p.equipa = { uid: id da proposta aceite }. Cada uma tem a sua conversa e o trabalho entra no portefólio de todas.
  const membro = (p, uid) => !!(p && p.equipa && p.equipa[uid]);
  const naEquipa = (p, uid) => !!p && (p.freelancerUid === uid || membro(p, uid));
  const vagasLivres = p => (p && ['aberto', 'em_curso'].includes(p.estado) ? Math.max(0, (p.vagas || 1) - (p.freelancerUid ? 1 : 0) - Object.keys(p.equipa || {}).length) : 0);
  const avaliacoes = uid => DB.pedidos.filter(p => naEquipa(p, uid) && p.estado === 'concluido' && p.avaliacao).sort((a, b) => b.avaliacao.em - a.avaliacao.em);
  const mediaDe = l => (l.length ? l.reduce((s, n) => s + n, 0) / l.length : 0);
  const media = uid => mediaDe(avaliacoes(uid).map(p => p.avaliacao.estrelas));
  const feitos = uid => DB.pedidos.filter(p => naEquipa(p, uid) && p.estado === 'concluido');
  const concluidos = uid => feitos(uid).length;
  // Média de cada critério (só das avaliações que o têm). Devolve [[nome, média, quantas]].
  const criteriosDe = uid => CRITERIOS.map(c => { const l = avaliacoes(uid).map(p => (p.avaliacao.criterios || {})[c[0]]).filter(n => n >= 1); return [c[1], l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0, l.length]; }).filter(x => x[2]);
  // Como a pessoa se porta quando é ela a pedir (avaliada por quem fez o trabalho).
  const comoPede = uid => { const l = DB.pedidos.filter(p => p.uid === uid && p.avalDono).map(p => p.avalDono.estrelas); return { n: l.length, media: mediaDe(l) }; };
  const convites = () => DB.propostas.filter(p => p.uid === DB.eu && p.origem === 'convite' && p.estado === 'pendente' && (pedido(p.pedidoId) || {}).estado === 'aberto');
  const emCurso = () => DB.pedidos.filter(p => (p.uid === DB.eu && ['aberto', 'em_curso', 'entregue'].includes(p.estado)) || (naEquipa(p, DB.eu) && ['em_curso', 'entregue'].includes(p.estado))).sort((a, b) => b.criadoEm - a.criadoEm);
  const avisos = () => DB.avisos.filter(a => a.para === DB.eu).sort((a, b) => b.em - a.em).slice(0, 40);
  const avisosPorLer = () => DB.avisos.filter(a => a.para === DB.eu && !a.lido).length;
  const guardados = () => DB.guardados[DB.eu] || (DB.guardados[DB.eu] = { pedidos: [], pessoas: [] });
  const guardado = (t, id) => guardados()[t].includes(id);
  const perguntasDe = pedidoId => DB.perguntas.filter(q => q.pedidoId === pedidoId).sort((a, b) => a.em - b.em);
  // Portefólio: o que a pessoa juntou (pecas) e os trabalhos concluídos aqui que quem pediu deixou mostrar.
  function portefolio(uid) {
    const proprios = DB.pecas.filter(x => x.uid === uid).sort((a, b) => (b.em || 0) - (a.em || 0)).map(x => Object.assign({ origem: 'proprio' }, x));
    const feitosAqui = DB.pedidos.filter(p => naEquipa(p, uid) && p.estado === 'concluido' && p.portefolioOk && p.entrega).sort((a, b) => (b.concluidoEm || 0) - (a.concluidoEm || 0))
      .map(p => ({ id: 'pt_' + p.id, uid, titulo: p.titulo, desc: p.entrega.texto, area: p.area, img: p.entrega.img, link: p.entrega.link, origem: 'trabalho', pedidoId: p.id, de: p.uid }));
    return feitosAqui.concat(proprios).sort((a, b) => (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0));
  }
  const recsDe = uid => DB.recs.filter(r => r.para === uid).sort((a, b) => b.em - a.em);
  // O que falta para o perfil estar completo.
  function completo(uid) {
    const p = pessoa(uid); if (!p) return { pct: 0, falta: [] };
    const itens = [[!!p.curso, p.tipo === 'professor' ? 'Matéria ou área' : 'Ano e curso'], [p.bio.length >= 20, 'Apresentação'], [p.areas.length > 0, 'Pelo menos uma área'], [p.oferece.length >= 10, 'O que te disponibilizas a fazer'], [p.experiencias.length > 0, 'Uma experiência'], [portefolio(uid).length > 0, 'Um trabalho no portefólio']];
    return { pct: Math.round(itens.filter(i => i[0]).length / itens.length * 100), falta: itens.filter(i => !i[0]).map(i => i[1]) };
  }
  function selos(uid) {
    const f = feitos(uid), av = avaliacoes(uid);
    const n = { concluidos: f.length, avaliacoes: av.length, media: media(uid), areas: new Set(f.map(p => p.area)).size, ajudas: f.filter(p => p.tipo === 'ajuda').length, recs: recsDe(uid).filter(r => (pessoa(r.de) || {}).tipo === 'professor').length, completo: completo(uid).pct };
    return SELOS.filter(s => s.ok(n));
  }
  // Quem concluiu mais trabalhos nos últimos 30 dias.
  function destaques() {
    const desde = Date.now() - 30 * DIA, m = {};
    DB.pedidos.forEach(p => { if (p.estado === 'concluido' && p.freelancerUid && (p.concluidoEm || 0) >= desde) m[p.freelancerUid] = (m[p.freelancerUid] || 0) + 1; });
    return Object.keys(m).filter(u => pessoa(u) && !bloqueado(u)).map(u => ({ p: pessoa(u), n: m[u] })).sort((a, b) => b.n - a.n).slice(0, 3);
  }
  // Com conta, os números vêm do resumo diário do servidor (link_stats/geral) quando existe; senão, conta-se aqui.
  const numeros = () => (typeof Nuvem !== 'undefined' && Nuvem.ativa() && Nuvem.stats() ? { abertos: Nuvem.stats().abertos || 0, concluidos: Nuvem.stats().concluidos || 0, disponiveis: Nuvem.stats().disponiveis || 0 } : numerosAqui());
  const numerosAqui = () => ({ abertos: DB.pedidos.filter(p => p.estado === 'aberto' && !p.oculto).length, concluidos: DB.pedidos.filter(p => p.estado === 'concluido').length, disponiveis: Object.values(DB.pessoas).filter(p => p.disponivel).length });
  // Pedidos abertos nas minhas áreas a que ainda não respondi.
  const paraTi = () => { const e = eu(); return e && e.areas.length ? DB.pedidos.filter(p => p.estado === 'aberto' && p.uid !== DB.eu && visivel(p) && e.areas.includes(p.area) && !DB.propostas.some(x => x.pedidoId === p.id && x.uid === DB.eu)) : []; };
  // Pessoas disponíveis na área de um pedido meu, que ainda não foram convidadas nem responderam.
  const sugeridos = p => pessoasVisiveis().filter(q => q.disponivel && q.areas.includes(p.area) && !DB.propostas.some(x => x.pedidoId === p.id && x.uid === q.uid)).sort((a, b) => concluidos(b.uid) - concluidos(a.uid)).slice(0, 3);
  // Dias que faltam para o prazo (negativo = atrasado). null se não há prazo ou o trabalho já acabou.
  function prazoInfo(p) {
    if (!p.prazo || ['concluido', 'cancelado'].includes(p.estado)) return null;
    const [a, m, d] = p.prazo.split('-').map(Number), h = new Date(); h.setHours(0, 0, 0, 0);
    return Math.round((new Date(a, m - 1, d) - h) / DIA);
  }
  const podeFecharSozinho = p => p.estado === 'entregue' && p.freelancerUid === DB.eu && p.entrega && Date.now() - p.entrega.em > LIMITES.diasSemResposta * DIA;

  // ----- peças internas -----
  function avisar(para, texto, alvo) { if (para && para !== DB.eu && pessoa(para)) DB.avisos.push({ id: novoId('av_'), para, de: DB.eu, texto: limpa(texto, 160), alvo: alvo || null, em: Date.now(), lido: false }); if (DB.avisos.length > 400) DB.avisos.splice(0, DB.avisos.length - 400); }
  // 0.21: as regras só aceitam os textos de sistema que a app escreve; o nome vai sem pontos e tudo numa linha.
  const nomeSis = () => nomeEu().replace(/[.\n]/g, '').trim().slice(0, 40) || 'Alguém';
  function sistema(c, texto) { if (c) c.msgs.push({ id: novoId('m_'), uid: '', por: DB.eu, texto: String(texto).replace(/\s*\n\s*/g, ' '), em: Date.now() }); }
  const nomeEu = () => (eu() || {}).nome || 'Alguém';
  const alvoPedido = id => ({ t: 'pedido', id });

  /* ---------- 3. Perfil ---------- */
  function criarPerfil(d) {
    const nome = limpa(d.nome, 40);
    if (nome.length < 2) return { erro: 'Escreve o teu nome.' };
    const fl = filtro(nome, d.curso); if (fl) return { erro: fl };
    if (!d.idade || !d.regras) return { erro: 'Para entrar, marca as caixas de confirmação.' };
    const uid = typeof Nuvem !== 'undefined' && Nuvem.ativa() ? Nuvem.uid() : novoId('u_');
    DB.pessoas[uid] = { uid, nome, tipo: d.tipo === 'professor' ? 'professor' : 'aluno', curso: limpa(d.curso, 60), bio: '', oferece: '', areas: [], niveis: {}, ferramentas: [], horas: '', foto: d.foto || '', cor: d.cor >= 0 && d.cor < CORES ? d.cor : corInicial(uid), disponivel: false, experiencias: [], criadoEm: Date.now() };
    DB.eu = uid; DB.minha = uid; gravar();
    return { ok: true };
  }
  function editarPerfil(d) {
    const dias = (d.dias || []).filter(x => DIAS_SEMANA.some(k => k[0] === x));
    const links = [...new Set(String(d.links || '').split(/\s+/).map(x => x.trim()).filter(Boolean))];
    if (links.some(x => !eLink(x))) return { erro: 'As ligações têm de começar por https://' };
    if (links.length > 4) return { erro: 'Põe no máximo 4 ligações.' };
    const p = eu(); if (!p) return { erro: 'Sem perfil.' };
    const nome = limpa(d.nome, 40);
    if (nome.length < 2) return { erro: 'Escreve o teu nome.' };
    const areas = (d.areas || []).filter(a => AREAS.some(x => x.id === a)).slice(0, 6);
    if (d.disponivel && !areas.length) return { erro: 'Escolhe pelo menos uma área para apareceres como disponível.' };
    const fl = filtro(nome, d.curso, d.bio, d.oferece, d.horas, d.ferramentas); if (fl) return { erro: fl };
    const cor = Number(d.cor) >= 0 && Number(d.cor) < CORES ? Math.floor(Number(d.cor)) : (p.cor || 0);
    const niveis = {}; areas.forEach(a => { const n = Number((d.niveis || {})[a]); if (n >= 1 && n <= 3) niveis[a] = n; });
    const ferramentas = [...new Set(String(d.ferramentas || '').split(',').map(f => limpa(f, 24)).filter(Boolean))].slice(0, 10);
    return comEspaco(() => Object.assign(p, { nome, curso: limpa(d.curso, 60), bio: limpa(d.bio, 400), oferece: limpa(d.oferece, 400), areas, niveis, ferramentas, horas: limpa(d.horas, 40), foto: d.foto || '', cor, disponivel: !!d.disponivel, dias, cursoPrivado: !!d.cursoPrivado, escola: limpa(d.escola, 60), links }));
  }
  function guardarExperiencia(d) {
    const p = eu(), titulo = limpa(d.titulo, 80);
    if (!titulo) return { erro: 'Escreve o que fizeste.' };
    const fl = filtro(d.titulo, d.onde); if (fl) return { erro: fl };
    const e = { titulo, onde: limpa(d.onde, 60), ano: limpa(d.ano, 9) }, ex = d.id && p.experiencias.find(x => x.id === d.id);
    if (!ex && p.experiencias.length >= LIMITES.experiencias) return { erro: 'Já tens ' + LIMITES.experiencias + ' experiências. Apaga uma antes de juntares outra.' };
    if (ex) Object.assign(ex, e); else p.experiencias.unshift(Object.assign({ id: novoId('e_') }, e));
    gravar(); return { ok: true };
  }
  function tirarExperiencia(id) { const p = eu(); const x = p.experiencias.find(e => e.id === id); const ap = guardarApagado('experiencia', x, x && x.titulo); p.experiencias = p.experiencias.filter(e => e.id !== id); gravar(); return ap; }
  // Uma peça própria em destaque: aparece primeiro no portefólio.
  function destacarPeca(id) { const x = DB.pecas.find(k => k.id === id && k.uid === DB.eu); if (!x) return { erro: 'Só destacas trabalhos teus.' }; const on = !x.destaque; DB.pecas.forEach(k => { if (k.uid === DB.eu && k.destaque) delete k.destaque; }); if (on) x.destaque = true; gravar(); return { ok: true, on }; }
  // Números pessoais para o perfil.
  function estatisticas(uid) {
    const feitos = DB.pedidos.filter(p => p.freelancerUid === uid && p.estado === 'concluido');
    const dias = feitos.filter(p => p.inicioEm && p.entrega && p.entrega.em).map(p => Math.max(0, (p.entrega.em - p.inicioEm) / DIA));
    const conta = {}; feitos.forEach(p => { conta[p.area] = (conta[p.area] || 0) + 1; });
    const top = Object.keys(conta).sort((a, b) => conta[b] - conta[a])[0] || '';
    return { feitos: feitos.length, pedidos: DB.pedidos.filter(p => p.uid === uid).length, mediaDias: dias.length ? Math.round(dias.reduce((a, b) => a + b, 0) / dias.length * 10) / 10 : null, area: top };
  }
  // Trabalhos a decorrer com o prazo a 2 dias ou menos (ou passado), e tarefas com data nos próximos 2 dias.
  function prazosPerto() {
    const iso = isoDe(new Date(Date.now() + 2 * DIA));
    const out = [];
    DB.pedidos.filter(p => p.estado === 'em_curso' && (p.freelancerUid === DB.eu || p.uid === DB.eu)).forEach(p => {
      if (p.prazo && p.prazo <= iso) out.push({ p, texto: 'Prazo do trabalho: ' + diaCurto(p.prazo) });
      (p.tarefas || []).filter(t => !t.feito && t.ate && t.ate <= iso).forEach(t => out.push({ p, texto: 'Tarefa «' + t.texto + '» até ' + diaCurto(t.ate) }));
    });
    return out;
  }
  function guardarPeca(d) {
    const titulo = limpa(d.titulo, 80), link = limpa(d.link, 300);
    if (!titulo) return { erro: 'Dá um título ao trabalho.' };
    const fl = filtro(d.titulo, d.desc); if (fl) return { erro: fl };
    if (link && !eLink(link)) return { erro: 'A ligação tem de começar por https://' };
    const ex = d.id && DB.pecas.find(x => x.id === d.id && x.uid === DB.eu);
    if (!ex && DB.pecas.filter(x => x.uid === DB.eu).length >= LIMITES.pecas) return { erro: 'O portefólio já tem ' + LIMITES.pecas + ' trabalhos. Tira um antes de juntares outro.' };
    return comEspaco(() => { const n = { titulo, desc: limpa(d.desc, 400), area: AREA(d.area).id, img: d.img || '', link }; if (ex) Object.assign(ex, n); else DB.pecas.unshift(Object.assign({ id: novoId('p_'), uid: DB.eu, em: Date.now() }, n)); });
  }
  /* 0.25: o que se apaga fica 30 dias em «Apagados recentemente» (só neste aparelho) e pode ser reposto. */
  function guardarApagado(tipo, x, rotulo) {
    if (!x) return '';
    const a = { id: novoId('ap_'), tipo, uid: DB.eu, em: Date.now(), rotulo: String(rotulo || '').slice(0, 80), x: JSON.parse(JSON.stringify(x)) };
    const l = LISTA_LOCAL.ler('pl-apagados').filter(k => Date.now() - k.em < 30 * DIA); l.unshift(a);
    try { localStorage.setItem('pl-apagados', JSON.stringify(l.slice(0, 40))); } catch (e) { try { localStorage.setItem('pl-apagados', JSON.stringify([Object.assign({}, a, { x: Object.assign({}, a.x, { img: '' }) })].concat(l.slice(1, 20).map(k => Object.assign({}, k, { x: Object.assign({}, k.x, { img: '' }) }))))); } catch (e2) { return ''; } }
    return a.id;
  }
  const apagados = () => LISTA_LOCAL.ler('pl-apagados').filter(k => k.uid === DB.eu && Date.now() - k.em < 30 * DIA);
  function reporApagado(id) {
    const l = LISTA_LOCAL.ler('pl-apagados'), a = l.find(k => k.id === id && k.uid === DB.eu); if (!a) return { erro: 'Já não está nos apagados.' };
    const r = a.tipo === 'peca' ? guardarPeca(Object.assign({}, a.x, { id: '' })) : a.tipo === 'experiencia' ? guardarExperiencia(Object.assign({}, a.x, { id: '' })) : { erro: 'Não sei repor isto.' };
    if (r && r.ok) LISTA_LOCAL.gravar('pl-apagados', l.filter(k => k.id !== id));
    return r;
  }
  function tirarPeca(id) { const x = DB.pecas.find(e => e.id === id && e.uid === DB.eu); const ap = guardarApagado('peca', x, x && x.titulo); DB.pecas = DB.pecas.filter(e => !(e.id === id && e.uid === DB.eu)); gravar(); return ap; }

  /* ---------- 4. Pedidos ---------- */
  function validarPedido(d) {
    const titulo = limpa(d.titulo, 90), precisa = limpa(d.precisa, 800), objetivo = limpa(d.objetivo, 500);
    if (titulo.length < 6) return { erro: 'Dá um título mais completo ao pedido.' };
    if (precisa.length < 15) return { erro: 'Explica melhor o que precisas.' };
    if (objetivo.length < 10) return { erro: 'Diz o que queres alcançar.' };
    const fl = filtro(titulo, precisa, objetivo, d.finalidade); if (fl) return { erro: fl };
    if (!d.naoNota) return { erro: 'Confirma que não é um trabalho que conta para nota.' };
    const prazo = /^\d{4}-\d{2}-\d{2}$/.test(d.prazo || '') ? d.prazo : '';
    if (prazo && prazo < hojeISO()) return { erro: 'O prazo já passou. Escolhe uma data a partir de hoje.' };
    const vagas = TIPO(d.tipo).id === 'equipa' ? Math.min(5, Math.max(1, parseInt(d.vagas, 10) || 1)) : 1;
    return { v: { tipo: tipoCerto(TIPO(d.tipo).id, AREA(d.area).id), area: AREA(d.area).id, titulo, precisa, objetivo, finalidade: limpa(d.finalidade, 300), prazo, formato: FORMATOS.some(f => f.id === d.formato) ? d.formato : '', img: d.img || '', portefolioOk: !!d.portefolioOk, ...(vagas > 1 ? { vagas } : {}), ...(['semanal', 'mensal'].includes(d.recorrente) ? { recorrente: d.recorrente } : {}), ...(['p', 'm', 'g'].includes(d.tamanho) && Nuvem.aceita96() ? { tamanho: d.tamanho } : {}) } };
  }
  function publicarPedido(d) {
    const sp = bloqueadoPorSuspensao(); if (sp) return { erro: sp };
    const r = validarPedido(d); if (r.erro) return r;
    const rt = ritmo('post'); if (rt) return { erro: rt };
    if (DB.pedidos.filter(p => p.uid === DB.eu && p.estado === 'aberto').length >= LIMITES.pedidosAbertos) return { erro: 'Já tens ' + LIMITES.pedidosAbertos + ' pedidos abertos. Fecha ou cancela um antes de publicares outro.' };
    const p = Object.assign({ id: novoId('pd_'), uid: DB.eu, estado: 'aberto', freelancerUid: '', tarefas: [], entregas: [], oculto: false, criadoEm: Date.now() }, r.v);
    const g = comEspaco(() => { DB.pedidos.unshift(p); delete DB.rascunhos[DB.eu]; });
    if (!g.erro) { marcar('post'); contarUso('publicar'); }
    return g.erro ? g : { ok: true, id: p.id };
  }
  function editarPedido(id, d) {
    const sp = bloqueadoPorSuspensao(); if (sp) return { erro: sp };
    const p = pedido(id); if (!p || p.uid !== DB.eu || p.estado !== 'aberto') return { erro: 'Só dá para editar um pedido enquanto está aberto.' };
    const r = validarPedido(d); if (r.erro) return r;
    const g = comEspaco(() => { Object.assign(p, r.v); if (!r.v.vagas) delete p.vagas; if (!r.v.recorrente) delete p.recorrente; p.editadoEm = Date.now(); });
    return g.erro ? g : { ok: true, id };
  }
  // Pedidos abertos há mais de 30 dias sem propostas por ver: quem publicou decide se mantém ou fecha.
  const parados = () => DB.pedidos.filter(p => p.uid === DB.eu && p.estado === 'aberto' && Date.now() - (p.editadoEm || p.criadoEm) > 30 * DIA && !DB.propostas.some(x => x.pedidoId === p.id && x.estado === 'pendente'));
  function renovarPedido(id) { const p = pedido(id); if (!p || p.uid !== DB.eu || p.estado !== 'aberto') return { erro: 'Este pedido já não está aberto.' }; p.editadoEm = Date.now(); gravar(); return { ok: true }; }
  // Professor confirmado pelo administrador depois de ter entrado como aluno.
  function passarProfessor() { const e = eu(); if (!e) return { erro: 'Sem conta.' }; e.tipo = 'professor'; e.disponivel = false; gravar(); return { ok: true }; }
  // Anúncio: pode ter data de fim (ate) e ser só para professores (para).
  const anuncio = () => { const a = (typeof Nuvem !== 'undefined' && Nuvem.ativa() ? Nuvem.anuncio() : DB.anuncio) || null; if (!a) return null; if (a.ate && a.ate < hojeISO()) return null; if (a.para === 'professores' && !eAdmin() && (pessoa(DB.eu) || {}).tipo !== 'professor') return null; return a; };
  // Primeiros passos de quem chegou agora: o caminho até ao primeiro trabalho, com o que já está feito.
  function primeirosPassos(areasSeguidas) { // areasSeguidas: quantas áreas a pessoa segue nos alertas (fica no aparelho)
    const e = eu(); if (!e) return [];
    const prof = e.tipo === 'professor', c = completo(DB.eu);
    return [
      { t: 'Completa o teu perfil', d: 'Uma apresentação e as tuas áreas ajudam os outros a confiar em ti.', feito: c.pct >= 60, a: 'editar-perfil' },
      { t: 'Segue as áreas que te interessam', d: 'És avisado quando aparece um pedido novo nelas.', feito: areasSeguidas > 0, a: 'ir-alertas' },
      prof ? { t: 'Publica um pedido ou recomenda um aluno', d: 'Uma recomendação tua vale muito no portefólio de um aluno.', feito: DB.pedidos.some(p => p.uid === DB.eu) || DB.recs.some(r => r.de === DB.eu), a: 'ir', v: 'freelancers' }
        : { t: 'Publica um pedido ou envia uma proposta', d: 'Pede ajuda a quem sabe, ou oferece-te para um pedido aberto.', feito: DB.pedidos.some(p => p.uid === DB.eu) || DB.propostas.some(x => x.uid === DB.eu), a: 'ir', v: 'pedidos' },
      { t: 'Conclui o teu primeiro trabalho', d: 'A pedir ou a fazer: fica no portefólio com a avaliação.', feito: DB.pedidos.some(p => p.estado === 'concluido' && (p.uid === DB.eu || p.freelancerUid === DB.eu)), a: 'ir', v: 'pedidos' }
    ];
  }
  function cancelarPedido(id, motivo) {
    const p = pedido(id); motivo = limpa(motivo, 200);
    if (!p || p.uid !== DB.eu || !['aberto', 'em_curso'].includes(p.estado)) return { erro: 'Este pedido já não pode ser cancelado.' };
    if (p.estado === 'em_curso' && motivo.length < 5) return { erro: 'Já há alguém a trabalhar nisto. Explica porque cancelas.' };
    const fl = filtro(motivo); if (fl) return { erro: fl };
    sistema(conversaAtiva(id), 'O pedido foi cancelado por quem o publicou.' + (motivo ? ' Motivo: ' + String(motivo).slice(0, 200) : ''));
    avisar(p.freelancerUid, nomeEu() + ' cancelou o pedido «' + p.titulo + '».', alvoPedido(id));
    p.estado = 'cancelado'; p.motivo = motivo;
    DB.propostas.forEach(x => { if (x.pedidoId === id && x.estado === 'pendente') x.estado = 'recusada'; });
    gravar(); return { ok: true };
  }
  function enviarProposta(pedidoId, texto, dias) {
    const p = pedido(pedidoId); texto = limpa(texto, 600); dias = Math.round(Number(dias));
    if (!p || !(p.estado === 'aberto' || vagasLivres(p) > 0)) return { erro: 'Este pedido já não está aberto.' };
    if (p.uid === DB.eu) return { erro: 'Não podes responder ao teu próprio pedido.' };
    if (naEquipa(p, DB.eu)) return { erro: 'Já estás neste trabalho.' };
    if (bloqueado(p.uid)) return { erro: 'Não podes responder a este pedido.' };
    if (texto.length < 15) return { erro: 'Explica como podes ajudar.' };
    const fl = filtro(texto) || bloqueadoPorSuspensao() || ritmo('post'); if (fl) return { erro: fl };
    if (!(dias >= 1 && dias <= 365)) return { erro: 'Diz em quantos dias contas entregar (de 1 a 365).' };
    if (DB.propostas.some(x => x.pedidoId === pedidoId && x.uid === DB.eu && x.estado === 'pendente')) return { erro: 'Já respondeste a este pedido.' };
    const hoje = typeof Nuvem !== 'undefined' && Nuvem.ativa() ? Nuvem.cotaHoje() : DB.propostas.filter(x => x.uid === DB.eu && x.origem === 'proposta' && new Date(x.criadoEm).toDateString() === new Date().toDateString()).length;
    if (hoje >= LIMITE_PROPOSTAS_DIA) return { erro: 'Já enviaste ' + LIMITE_PROPOSTAS_DIA + ' propostas hoje. Amanhã podes enviar mais.' };
    if (DB.propostas.filter(x => x.uid === DB.eu && x.estado === 'pendente' && x.origem === 'proposta' && (pedido(x.pedidoId) || {}).estado === 'aberto').length >= LIMITES.propostasPendentes) return { erro: 'Tens ' + LIMITES.propostasPendentes + ' propostas à espera de resposta. Retira uma antes de enviares outra.' };
    DB.propostas.push({ id: novoId('pr_'), pedidoId, dono: p.uid, uid: DB.eu, texto, dias, origem: 'proposta', estado: 'pendente', criadoEm: Date.now() });
    avisar(p.uid, nomeEu() + ' enviou uma proposta para «' + p.titulo + '».', alvoPedido(p.id));
    gravar(); marcar('post'); contarUso('proposta'); return { ok: true };
  }
  function convidar(pedidoId, uid) {
    const p = pedido(pedidoId);
    if (!p || p.uid !== DB.eu || p.estado !== 'aberto') return { erro: 'Escolhe um pedido teu que esteja aberto.' };
    if (uid === DB.eu || !pessoa(uid) || bloqueado(uid)) return { erro: 'Não é possível convidar esta pessoa.' };
    if (DB.propostas.some(x => x.pedidoId === pedidoId && x.uid === uid && x.estado === 'pendente')) return { erro: 'Esta pessoa já tem um convite ou uma proposta neste pedido.' };
    DB.propostas.push({ id: novoId('pr_'), pedidoId, dono: p.uid, uid, texto: '', dias: 0, origem: 'convite', estado: 'pendente', criadoEm: Date.now() });
    avisar(uid, nomeEu() + ' convidou-te para «' + p.titulo + '».', alvoPedido(p.id));
    gravar(); return { ok: true };
  }
  // Quem pede aceita uma proposta; quem foi convidado aceita o convite. Nos dois casos o trabalho começa.
  function aceitar(propostaId) {
    const pr = DB.propostas.find(x => x.id === propostaId), p = pr && pedido(pr.pedidoId);
    if (!pr || !p || pr.estado !== 'pendente') return { erro: 'Esta proposta já não está disponível.' };
    if (!(pr.origem === 'convite' ? pr.uid === DB.eu : p.uid === DB.eu)) return { erro: 'Não és tu que decides esta proposta.' };
    if (p.estado === 'em_curso' && pr.origem === 'proposta' && vagasLivres(p) > 0) return juntarEquipa(p, pr);
    if (p.estado !== 'aberto') return { erro: 'Esta proposta já não está disponível.' };
    pr.estado = 'aceite';
    // numa equipa com mais vagas, as outras propostas ficam à espera (podem entrar a seguir)
    if ((p.vagas || 1) <= 1) DB.propostas.forEach(x => { if (x.pedidoId === p.id && x.id !== pr.id && x.estado === 'pendente') { x.estado = 'recusada'; if (x.origem === 'proposta') avisar(x.uid, 'O pedido «' + p.titulo + '» foi entregue a outra pessoa.', alvoPedido(p.id)); } });
    p.estado = 'em_curso'; p.freelancerUid = pr.uid; p.propostaId = pr.id; p.inicioEm = Date.now();
    const cid = 'cv_' + p.id + '_' + pr.uid;
    let c = conversa(cid); if (!c) { c = { id: cid, pedidoId: p.id, uids: [p.uid, pr.uid], msgs: [] }; DB.conversas.push(c); }
    sistema(c, 'O trabalho começou. Combinem aqui os detalhes.');
    avisar(pr.origem === 'convite' ? p.uid : pr.uid, pr.origem === 'convite' ? nomeEu() + ' aceitou o teu convite para «' + p.titulo + '».' : nomeEu() + ' escolheu-te para «' + p.titulo + '».', alvoPedido(p.id));
    gravar(); contarUso('comecar'); return { ok: true, conversaId: c.id };
  }
  // Junta mais uma pessoa a uma equipa já em curso. Quando as vagas acabam, as propostas que sobram são recusadas.
  function juntarEquipa(p, pr) {
    pr.estado = 'aceite'; p.equipa = Object.assign({}, p.equipa, { [pr.uid]: pr.id }); p.novoMembro = pr.uid;
    const cid = 'cv_' + p.id + '_' + pr.uid;
    let c = conversa(cid); if (!c) { c = { id: cid, pedidoId: p.id, uids: [p.uid, pr.uid], msgs: [] }; DB.conversas.push(c); }
    sistema(c, 'Entraste na equipa deste trabalho. Combinem aqui a tua parte.');
    avisar(pr.uid, nomeEu() + ' juntou-te à equipa de «' + p.titulo + '».', alvoPedido(p.id));
    if (!vagasLivres(p)) DB.propostas.forEach(x => { if (x.pedidoId === p.id && x.estado === 'pendente' && x.origem === 'proposta') { x.estado = 'recusada'; avisar(x.uid, 'A equipa de «' + p.titulo + '» ficou completa.', alvoPedido(p.id)); } });
    gravar(); return { ok: true, conversaId: c.id };
  }
  // Quem está na equipa (sem ser quem faz) sai: deixa de escrever na conversa e o trabalho não entra no portefólio.
  function sairEquipa(pedidoId) {
    const p = pedido(pedidoId); if (!p || !membro(p, DB.eu) || p.estado !== 'em_curso') return { erro: 'Não estás na equipa deste trabalho.' };
    const e = Object.assign({}, p.equipa); delete e[DB.eu]; p.equipa = e;
    const c = conversaDe(p.id, DB.eu); if (c) sistema(c, nomeSis() + ' saiu da equipa.');
    avisar(p.uid, nomeEu() + ' saiu da equipa de «' + p.titulo + '».', alvoPedido(p.id));
    gravar(); return { ok: true };
  }
  function recusar(propostaId) {
    const pr = DB.propostas.find(x => x.id === propostaId), p = pr && pedido(pr.pedidoId);
    if (!pr || !p || pr.estado !== 'pendente') return { erro: 'Esta proposta já foi decidida.' };
    if (!(pr.uid === DB.eu || p.uid === DB.eu)) return { erro: 'Não és tu que decides esta proposta.' };
    pr.estado = 'recusada';
    if (pr.uid !== DB.eu) avisar(pr.uid, 'A tua proposta para «' + p.titulo + '» não foi escolhida.', alvoPedido(p.id));
    else if (pr.origem === 'convite') avisar(p.uid, nomeEu() + ' recusou o convite para «' + p.titulo + '».', alvoPedido(p.id));
    gravar(); return { ok: true };
  }

  /* ---------- 5. Trabalho em curso ---------- */
  // Quem faz desiste: o pedido volta a ficar aberto para outra pessoa.
  function desistir(pedidoId, motivo) {
    const p = pedido(pedidoId); motivo = limpa(motivo, 200);
    if (!p || p.freelancerUid !== DB.eu || p.estado !== 'em_curso') return { erro: 'Só dá para desistir de um trabalho em curso.' };
    if (motivo.length < 5) return { erro: 'Explica porque desistes.' };
    const fl = filtro(motivo); if (fl) return { erro: fl };
    sistema(conversaAtiva(p.id), nomeSis() + ' desistiu do trabalho. Motivo: ' + String(motivo).slice(0, 200) + ' O pedido voltou a ficar aberto.');
    avisar(p.uid, nomeEu() + ' desistiu de «' + p.titulo + '». O pedido voltou a ficar aberto.', alvoPedido(p.id));
    p.estado = 'aberto'; p.freelancerUid = ''; p.propostaId = ''; p.entrega = null;
    gravar(); return { ok: true };
  }
  function entregar(pedidoId, d) {
    const p = pedido(pedidoId), texto = limpa(d.texto, 800), link = limpa(d.link, 300);
    if (!p || p.freelancerUid !== DB.eu || p.estado !== 'em_curso') return { erro: 'Este trabalho não está à espera de entrega.' };
    if (texto.length < 10) return { erro: 'Descreve o que entregas.' };
    const fl = filtro(texto); if (fl) return { erro: fl };
    if (link && !eLink(link)) return { erro: 'A ligação tem de começar por https://' };
    return comEspaco(() => {
      const imgs = (d.imgs || []).filter(Boolean).slice(0, 2);
      p.entrega = Object.assign({ texto, link, img: d.img || '', em: Date.now(), alteracoes: '' }, imgs.length ? { imgs } : {}); p.entregas = p.entregas.map(e => { const x = Object.assign({}, e, { img: '' }); delete x.imgs; return x; }).concat([p.entrega]).slice(-5); p.estado = 'entregue';
      sistema(conversaAtiva(p.id), 'O trabalho foi entregue. Falta quem pediu confirmar.');
      avisar(p.uid, nomeEu() + ' entregou «' + p.titulo + '». Confirma e avalia.', alvoPedido(p.id));
    });
  }
  function pedirAlteracoes(pedidoId, texto) {
    const p = pedido(pedidoId); texto = limpa(texto, 600);
    if (!p || p.uid !== DB.eu || p.estado !== 'entregue') return { erro: 'Este trabalho não está entregue.' };
    if (texto.length < 10) return { erro: 'Explica o que falta mudar.' };
    const fl = filtro(texto); if (fl) return { erro: fl };
    p.estado = 'em_curso'; p.entrega = Object.assign({}, p.entrega, { alteracoes: texto }); p.entregas = p.entregas.slice(0, -1).concat([p.entrega]);
    const c = conversaAtiva(p.id); if (c) c.msgs.push({ id: novoId('m_'), uid: DB.eu, texto: 'Pedi alterações: ' + texto, em: Date.now() });
    avisar(p.freelancerUid, nomeEu() + ' pediu alterações em «' + p.titulo + '».', alvoPedido(p.id));
    gravar(); return { ok: true };
  }
  // Quem pediu confirma e avalia. Se autorizou, o trabalho entra no portefólio de quem o fez.
  function concluir(pedidoId, d) {
    const p = pedido(pedidoId), estrelas = Math.round(Number(d.estrelas));
    if (!p || p.uid !== DB.eu || p.estado !== 'entregue') return { erro: 'Este trabalho não está entregue.' };
    if (!(estrelas >= 1 && estrelas <= 5)) return { erro: 'Escolhe de 1 a 5 estrelas.' };
    { const fl = filtro(d.texto); if (fl) return { erro: fl }; }
    const criterios = {}; CRITERIOS.forEach(c => { const n = Math.round(Number((d.criterios || {})[c[0]])); if (n >= 1 && n <= 5) criterios[c[0]] = n; });
    p.estado = 'concluido'; p.concluidoEm = Date.now(); p.avaliacao = Object.assign({ estrelas, texto: limpa(d.texto, 400), em: Date.now() }, Object.keys(criterios).length ? { criterios } : {});
    // a equipa toda fica a saber (quem faz e cada membro, na sua conversa)
    [p.freelancerUid].concat(Object.keys(p.equipa || {})).forEach(u => {
      sistema(conversaDe(p.id, u), 'Trabalho concluído e avaliado.' + (p.portefolioOk ? ' Já está no portefólio de quem o fez.' : ''));
      avisar(u, nomeEu() + ' confirmou «' + p.titulo + '» e deu ' + estrelas + (estrelas === 1 ? ' estrela' : ' estrelas') + (u === p.freelancerUid ? '.' : ' à equipa.'), alvoPedido(p.id));
    });
    gravar(); contarUso('concluir'); return { ok: true };
  }
  // Quem pediu não respondeu dentro do prazo: quem fez fecha o trabalho, sem avaliação.
  function fecharSozinho(pedidoId) {
    const p = pedido(pedidoId);
    if (!p || !podeFecharSozinho(p)) return { erro: 'Ainda não passaram ' + LIMITES.diasSemResposta + ' dias desde a entrega.' };
    p.estado = 'concluido'; p.concluidoEm = Date.now(); p.semResposta = true;
    sistema(conversaAtiva(p.id), 'Trabalho fechado por quem o fez, por falta de resposta durante ' + LIMITES.diasSemResposta + ' dias.');
    avisar(p.uid, '«' + p.titulo + '» foi fechado por falta de resposta.', alvoPedido(p.id));
    gravar(); return { ok: true };
  }
  // Quem fez o trabalho avalia quem o pediu.
  function avaliarDono(pedidoId, d) {
    const p = pedido(pedidoId), estrelas = Math.round(Number(d.estrelas));
    if (!p || p.freelancerUid !== DB.eu || p.estado !== 'concluido' || p.avalDono) return { erro: 'Este trabalho não pode ser avaliado.' };
    if (!(estrelas >= 1 && estrelas <= 5)) return { erro: 'Escolhe de 1 a 5 estrelas.' };
    { const fl = filtro(d.texto); if (fl) return { erro: fl }; }
    p.avalDono = { estrelas, texto: limpa(d.texto, 400), em: Date.now() };
    avisar(p.uid, nomeEu() + ' avaliou a forma como pediste «' + p.titulo + '».', alvoPedido(p.id));
    gravar(); return { ok: true };
  }
  const noTrabalho = p => p && (p.uid === DB.eu || p.freelancerUid === DB.eu) && ['em_curso', 'entregue'].includes(p.estado);
  function juntarTarefa(pedidoId, texto, ate) {
    const p = pedido(pedidoId); texto = limpa(texto, 100);
    if (!noTrabalho(p)) return { erro: 'Só quem está no trabalho mexe nas tarefas.' };
    if (!texto) return { erro: '' };
    { const fl = filtro(texto); if (fl) return { erro: fl }; }
    if (p.tarefas.length >= LIMITES.tarefas) return { erro: 'A lista já tem ' + LIMITES.tarefas + ' tarefas.' };
    const t = { id: novoId('tf_'), texto, feito: false }; if (/^\d{4}-\d{2}-\d{2}$/.test(ate || '')) t.ate = ate;
    p.tarefas.push(t); gravar(); return { ok: true };
  }
  function marcarTarefa(pedidoId, id) { const p = pedido(pedidoId), t = noTrabalho(p) && p.tarefas.find(x => x.id === id); if (!t) return { erro: 'Tarefa indisponível.' }; t.feito = !t.feito; gravar(); return { ok: true }; }
  function tirarTarefa(pedidoId, id) { const p = pedido(pedidoId); if (!noTrabalho(p)) return { erro: 'Tarefa indisponível.' }; p.tarefas = p.tarefas.filter(x => x.id !== id); gravar(); return { ok: true }; }

  /* ---------- 6. Conversas, perguntas e avisos ---------- */
  function enviarMensagem(conversaId, texto, img, resp) {
    const c = conversa(conversaId); texto = limpa(texto, 1000);
    if (!c || !c.uids.includes(DB.eu)) return { erro: 'Não fazes parte desta conversa.' };
    if (conversaFechada(c)) return { erro: 'Esta conversa está fechada.' };
    if (!texto && !img) return { erro: '' };
    const outro = c.uids.find(u => u !== DB.eu);
    if (bloqueei(outro)) return { erro: 'Bloqueaste esta pessoa. Desbloqueia-a no Perfil, em Definições para voltares a escrever.' };
    const fl = filtro(texto) || bloqueadoPorSuspensao() || ritmo('msg'); if (fl) return { erro: fl };
    const m = { id: novoId('m_'), uid: DB.eu, texto, img: img || '', em: Date.now() };
    if (resp && c.msgs.some(x => x.id === resp.id)) m.resp = { id: resp.id, uid: resp.uid || '', texto: limpa(resp.texto || 'Imagem', 140) };
    const r = comEspaco(() => c.msgs.push(m));
    if (r.ok) { marcar('msg'); marcarLida(conversaId); }
    return r;
  }
  // Apagar uma mensagem: cada pessoa apaga as suas (o administrador apaga pelo painel).
  function apagarMensagem(conversaId, id) {
    const c = conversa(conversaId), m = c && c.msgs.find(x => x.id === id);
    if (!m || m.uid !== DB.eu) return { erro: 'Só podes apagar as tuas mensagens.' };
    c.msgs = c.msgs.filter(x => x.id !== id); gravar(); return { ok: true };
  }
  // Guarda até onde li. Só grava se houver mensagens novas (cada abertura da conversa não gera uma escrita).
  function marcarLida(conversaId) { const c = conversa(conversaId); if (!c) return; if (!DB.lidas[DB.eu]) DB.lidas[DB.eu] = {}; const t = ultima(c); if ((DB.lidas[DB.eu][conversaId] || 0) >= t) return; DB.lidas[DB.eu][conversaId] = t; gravar();
    // «Visto»: só quem ligou a opção diz às outras pessoas até onde leu
    const e = eu(); if (e && e.visto && typeof Nuvem !== 'undefined' && Nuvem.ativa()) Nuvem.marcarVisto(conversaId, c.uids.find(u => u !== DB.eu), t); }
  // Até quando a outra pessoa leu esta conversa (0 se alguma das duas não ligou o «visto»).
  function vistoPor(c) {
    const o = c.uids.find(u => u !== DB.eu), e = eu(), q = pessoa(o); if (!e || !e.visto || !q || !q.visto) return 0;
    return typeof Nuvem !== 'undefined' && Nuvem.ativa() ? Nuvem.vistoEm(c.id) : ((DB.lidas[o] || {})[c.id] || 0);
  }
  // Apagar os dados com 7 dias para voltar atrás (fica em link_privado.apagarEm; ao abrir a app depois disso, apaga).
  function agendarApagar(on) { if (!DB.apagarEm) DB.apagarEm = {}; if (on) DB.apagarEm[DB.eu] = Date.now() + 7 * DIA; else delete DB.apagarEm[DB.eu]; gravar(); return { ok: true }; }
  const apagarEm = () => (DB.apagarEm || {})[DB.eu] || 0;
  // Seguir pessoas (avisos quando ficam disponíveis ou juntam um trabalho ao portefólio).
  const seguidos = () => (DB.seguidos || {})[DB.eu] || [];
  function seguir(uid) { if (!DB.seguidos) DB.seguidos = {}; const l = DB.seguidos[DB.eu] || (DB.seguidos[DB.eu] = []); const i = l.indexOf(uid); if (i >= 0) l.splice(i, 1); else if (uid !== DB.eu && pessoa(uid)) l.push(uid); gravar(); return { ok: true, on: i < 0 }; }
  // Quem trabalhou (ou trabalha) comigo num pedido: vê o meu curso mesmo que o tenha escondido.
  const trabalhamosJuntos = uid => DB.pedidos.some(p => [p.uid, p.freelancerUid].concat(Object.keys(p.equipa || {})).includes(uid) && [p.uid, p.freelancerUid].concat(Object.keys(p.equipa || {})).includes(DB.eu) && p.freelancerUid);
  function ligarVisto(on) {
    const e = eu(); if (!e) return; if (on) e.visto = true; else delete e.visto; gravar();
    // ao ligar, diz já até onde li cada conversa (senão só apareceria quando chegasse uma mensagem nova)
    if (on && typeof Nuvem !== 'undefined' && Nuvem.ativa()) minhasConversas().forEach(c => { const t = (DB.lidas[DB.eu] || {})[c.id]; if (t) Nuvem.marcarVisto(c.id, c.uids.find(u => u !== DB.eu), t); });
  }
  function perguntar(pedidoId, texto) {
    const p = pedido(pedidoId); texto = limpa(texto, 300);
    if (!p || p.estado !== 'aberto' || p.uid === DB.eu || bloqueado(p.uid)) return { erro: 'Não é possível perguntar neste pedido.' };
    if (texto.length < 8) return { erro: 'Escreve a pergunta completa.' };
    const fl = filtro(texto) || bloqueadoPorSuspensao() || ritmo('post'); if (fl) return { erro: fl };
    if (perguntasDe(pedidoId).length >= LIMITES.perguntasPorPedido) return { erro: 'Este pedido já tem muitas perguntas.' };
    DB.perguntas.push({ id: novoId('q_'), pedidoId, dono: p.uid, uid: DB.eu, texto, em: Date.now(), resposta: '', respEm: 0 });
    avisar(p.uid, nomeEu() + ' fez uma pergunta em «' + p.titulo + '».', alvoPedido(p.id));
    gravar(); marcar('post'); return { ok: true };
  }
  function responder(perguntaId, texto) {
    const q = DB.perguntas.find(x => x.id === perguntaId), p = q && pedido(q.pedidoId); texto = limpa(texto, 400);
    if (!q || !p || p.uid !== DB.eu) return { erro: 'Só quem publicou o pedido responde.' };
    if (texto.length < 2) return { erro: 'Escreve a resposta.' };
    const fl = filtro(texto); if (fl) return { erro: fl };
    q.resposta = texto; q.respEm = Date.now();
    avisar(q.uid, nomeEu() + ' respondeu à tua pergunta em «' + p.titulo + '».', alvoPedido(p.id));
    gravar(); return { ok: true };
  }
  function lerAvisos() { let mudou = false; DB.avisos.forEach(a => { if (a.para === DB.eu && !a.lido) { a.lido = true; mudou = true; } }); if (mudou) gravar(); }

  /* ---------- 7. Comunidade: guardados, bloqueios, recomendações, denúncias ---------- */
  function guardar(t, id) { const g = guardados(), i = g[t].indexOf(id); if (i >= 0) g[t].splice(i, 1); else g[t].unshift(id); gravar(); return i < 0; }
  function gravarBloqueios(l) {
    DB.bloqueios[DB.eu] = l;
    if (comConta()) { DB.est.bloq = l.slice(0, 200); Nuvem.est.bloquear(l).catch(e => toast(Nuvem.est.porque(e))); }
    return gravar();
  }
  // Trabalhos a decorrer entre mim e outra pessoa.
  const trabalhosCom = uid => DB.pedidos.filter(p => ['em_curso', 'entregue'].includes(p.estado) && ((p.uid === DB.eu && naEquipa(p, uid)) || (p.uid === uid && naEquipa(p, DB.eu))));
  /* 9.14: bloquear conta logo, mesmo com um trabalho a decorrer. O bloqueio grava-se primeiro e sozinho, para nada do que vem a seguir o atrasar.
     O trabalho não acaba por causa disso: a moderação recebe um aviso para ajudar a resolvê-lo. */
  function bloquear(uid) {
    if (uid === DB.eu || !(Loja.quem ? Loja.quem(uid) : pessoa(uid))) return { erro: 'Pessoa inválida.' };
    const l = listaBloqueios();
    if (!l.includes(uid) && l.length >= 200) return { erro: 'Chegaste ao limite de 200 pessoas bloqueadas.' };
    if (!l.includes(uid)) l.push(uid);
    gravarBloqueios(l);
    // as perguntas dessa pessoa nos meus pedidos saem também
    DB.perguntas = DB.perguntas.filter(q => !(q.uid === uid && q.dono === DB.eu));
    DB.propostas.forEach(x => { const p = pedido(x.pedidoId); if (x.estado === 'pendente' && p && ((x.uid === uid && p.uid === DB.eu) || (x.uid === DB.eu && p.uid === uid))) x.estado = 'recusada'; });
    gravar();
    const tr = trabalhosCom(uid).filter(p => !DB.denuncias.some(d => d.uid === DB.eu && d.tipo === 'pedido' && d.alvo === p.id && d.estado === 'aberta'));
    if (tr.length) { tr.forEach(p => DB.denuncias.push({ id: novoId('dn_'), tipo: 'pedido', alvo: p.id, motivo: 'outro', texto: 'Bloqueou a outra pessoa com este trabalho a decorrer.', uid: DB.eu, em: Date.now(), estado: 'aberta', autor: uid, citacao: limpa(p.titulo, 500) })); marcar('post'); gravar(); }
    return { ok: true, trabalhos: tr.length };
  }
  function desbloquear(uid) { gravarBloqueios(listaBloqueios().filter(u => u !== uid)); return { ok: true }; }
  const bloqueados = () => listaBloqueios().map(u => (Loja.quem ? Loja.quem(u) : pessoa(u)) || { uid: u, nome: 'Pessoa bloqueada', semPerfil: true });
  // Só professores recomendam, e só alunos são recomendados. Uma recomendação por professor e por aluno.
  function recomendar(uid, texto) {
    const e = eu(), q = pessoa(uid); texto = limpa(texto, 400);
    if (!e || e.tipo !== 'professor') return { erro: 'Só os professores escrevem recomendações.' };
    if (!q || q.tipo !== 'aluno') return { erro: 'As recomendações são para alunos.' };
    if (texto.length < 20) return { erro: 'Escreve pelo menos uma frase completa.' };
    const fl = filtro(texto); if (fl) return { erro: fl };
    const ex = DB.recs.find(r => r.de === DB.eu && r.para === uid);
    if (ex) { ex.texto = texto; ex.em = Date.now(); } else DB.recs.push({ id: 'rc_' + DB.eu + '_' + uid, de: DB.eu, para: uid, texto, em: Date.now() });
    avisar(uid, nomeEu() + ' escreveu-te uma recomendação.', { t: 'pessoa', id: uid });
    gravar(); return { ok: true };
  }
  function tirarRecomendacao(id) { const r = DB.recs.find(x => x.id === id); if (r && (r.de === DB.eu || r.para === DB.eu)) { DB.recs = DB.recs.filter(x => x.id !== id); gravar(); } }
  // Denúncia. tipo: pedido, perfil, conversa ou msg (alvo «conversa/mensagem», com o texto e o autor para o administrador ver).
  function denunciar(tipo, id, motivo, texto, extra) {
    if (!MOTIVOS_DENUNCIA.some(m => m[0] === motivo)) return { erro: 'Escolhe um motivo.' };
    const rt = ritmo('post'); if (rt) return { erro: rt };
    if (DB.denuncias.some(d => d.uid === DB.eu && d.tipo === tipo && d.alvo === id && d.estado === 'aberta')) return { erro: 'Já denunciaste isto. A denúncia está à espera de ser vista.' };
    const d = { id: novoId('dn_'), tipo, alvo: id, motivo, texto: limpa(texto, 400), uid: DB.eu, em: Date.now(), estado: 'aberta' };
    if (extra && extra.autor) d.autor = extra.autor;
    if (extra && extra.citacao) d.citacao = limpa(extra.citacao, 500);
    DB.denuncias.push(d); marcar('post'); gravar(); return { ok: true };
  }
  // Moderação (no modo de demonstração qualquer pessoa abre o painel; com contas, só o administrador).
  function moderar(denunciaId, acao) {
    const d = DB.denuncias.find(x => x.id === denunciaId); if (!d) return { erro: 'Denúncia inexistente.' };
    if (acao === 'ocultar' && d.tipo === 'post') { const p = Loja.post(d.alvo); if (p) { p.oculto = true; avisar(p.uid, 'Uma publicação tua foi ocultada pela moderação.', { t: 'moderacao', id: p.uid }); } }
    if (acao === 'ocultar' && d.tipo === 'vaga') { const v = Loja.vaga(d.alvo); if (v) v.oculto = true; }
    if (acao === 'ocultar' && d.tipo === 'duvida') { const x = Loja.duvida(d.alvo); if (x) { x.oculto = true; avisar(x.uid, 'Uma dúvida tua foi ocultada pela moderação.', { t: 'moderacao', id: x.uid }); } }
    if (acao === 'ocultar' && d.tipo === 'resposta') { const x = Loja.resposta(d.alvo); if (x) { x.oculto = true; avisar(x.uid, 'Uma resposta tua foi ocultada pela moderação.', { t: 'moderacao', id: x.uid }); } }
    if (acao === 'ocultar' && d.tipo === 'sessao') { const x = Loja.sessao(d.alvo); if (x) { x.oculto = true; avisar(x.uid, 'Uma sessão de estudo tua foi ocultada pela moderação.', { t: 'moderacao', id: x.uid }); } }
    if (acao === 'ocultar' && d.tipo === 'salamsg') { const [sid, mid] = String(d.alvo).split('/'); if (typeof Nuvem !== 'undefined' && Nuvem.ativa()) Nuvem.apagarMsgSala(sid, mid).catch(() => toast('Não foi possível apagar a mensagem.')); else DB.salamsgs = DB.salamsgs.filter(m => m.id !== mid); }
    if (acao === 'ocultar' && d.tipo === 'comentario') DB.comentarios = DB.comentarios.filter(c => c.id !== d.alvo);
    if (acao === 'ocultar' && d.tipo === 'grupo') { DB.grupos = DB.grupos.filter(g => g.id !== d.alvo); DB.membros = DB.membros.filter(m => m.grupoId !== d.alvo || !(typeof Nuvem !== 'undefined' && Nuvem.ativa())); }
    if (acao === 'ocultar' && d.tipo === 'pedido') { const p = pedido(d.alvo); if (p) { p.oculto = true; avisar(p.uid, 'O teu pedido «' + p.titulo + '» foi ocultado pela moderação.', alvoPedido(p.id)); } }
    d.estado = acao === 'ocultar' ? 'resolvida' : 'arquivada'; gravar(); return { ok: true };
  }
  // Suspensão na demonstração (com conta, o painel escreve em bans, como a Pronex_Study).
  function suspenderDemo(uid, dias, motivo) { DB.bans[uid] = { motivo: limpa(motivo, 200), em: Date.now(), ate: dias ? Date.now() + dias * DIA : 0 }; gravar(); }
  function retirarSuspensaoDemo(uid) { delete DB.bans[uid]; gravar(); }
  function mostrarPedido(id) { const p = pedido(id); if (p) { p.oculto = false; gravar(); } }

  /* ---------- 8. Conta, preferências e demonstração ---------- */
  function tema(t) { DB.tema = ['claro', 'auto'].includes(t) ? t : 'escuro'; if (window.pxTema) window.pxTema(DB.tema); gravar(); }
  function texto(t) { DB.texto = t === 'grande' ? 'grande' : 'normal'; gravar(); }
  const guiaVisto = () => !!DB.guia[DB.eu];
  function verGuia() { DB.guia[DB.eu] = true; gravar(); }
  const rascunho = () => DB.rascunhos[DB.eu] || null;
  function guardarRascunho(d) { if (d) DB.rascunhos[DB.eu] = d; else delete DB.rascunhos[DB.eu]; gravar(); }
  function usarComo(uid) { if (pessoa(uid)) { DB.eu = uid; gravar(); } }
  // Tudo o que a app guarda sobre mim, para eu levar comigo.
  function exportar() {
    const u = DB.eu;
    return JSON.stringify({ app: APP_NOME, versao: APP_VERSION, exportadoEm: new Date().toISOString(), perfil: eu(), portefolio: DB.pecas.filter(x => x.uid === u),
      pedidos: DB.pedidos.filter(p => p.uid === u || p.freelancerUid === u), propostas: DB.propostas.filter(p => p.uid === u),
      conversas: DB.conversas.filter(c => c.uids.includes(u)), perguntas: DB.perguntas.filter(q => q.uid === u),
      recomendacoes: DB.recs.filter(r => r.de === u || r.para === u), guardados: DB.guardados[u] || {}, bloqueios: DB.bloqueios[u] || [],
      rede: { publicacoes: DB.posts.filter(p => p.uid === u), comentarios: DB.comentarios.filter(c => c.uid === u), reacoes: DB.reacoes.filter(r => r.uid === u), ligacoes: DB.ligacoes.filter(l => l.uids.includes(u)), validacoes: DB.validacoes.filter(v => v.uid === u || v.alvo === u), recomendacoesEscritas: DB.testemunhos.filter(t => t.uid === u || t.alvo === u), visitas: DB.visitas.filter(v => v.uid === u || v.alvo === u), grupos: DB.membros.filter(m => m.uid === u), vagas: DB.vagas.filter(v => v.uid === u), candidaturas: DB.candidaturas.filter(c => c.uid === u) },
      deEstudar: { gruposDeEstudo: DB.est.grupos.filter(g => (g.membros || {})[u]).map(g => ({ id: g.id, nome: g.nome, criei: g.dono === u })), publicacoesNoMural: DB.est.mural.filter(p => p.uid === u), mensagens: Object.keys(DB.est.msgs).flatMap(c => DB.est.msgs[c].filter(m => m.uid === u).map(m => ({ conversa: c, texto: m.texto, em: m.em }))) } }, null, 1);
  }
  // Apaga a conta: sai o perfil e tudo o que é só meu. Os trabalhos concluídos de outras pessoas ficam, sem o meu nome.
  function apagarConta() {
    const u = DB.eu; if (!u) return { erro: 'Sem conta.' };
    if (DB.pedidos.some(p => ['em_curso', 'entregue'].includes(p.estado) && (p.uid === u || p.freelancerUid === u))) return { erro: 'Tens trabalhos a decorrer. Acaba, cancela ou desiste deles antes de apagares a conta.' };
    DB.pedidos = DB.pedidos.filter(p => !(p.uid === u && p.estado !== 'concluido'));
    const ids = new Set(DB.pedidos.map(p => p.id));
    DB.propostas = DB.propostas.filter(p => p.uid !== u && ids.has(p.pedidoId));
    DB.perguntas = DB.perguntas.filter(q => q.uid !== u && ids.has(q.pedidoId));
    // 9.14: da conversa saem só as minhas mensagens. O que a outra pessoa escreveu é dela e fica.
    DB.conversas.forEach(c => { if (c.uids.includes(u) && c.msgs) c.msgs = c.msgs.filter(m => m.uid !== u && m.por !== u); });
    DB.recs = DB.recs.filter(r => r.de !== u && r.para !== u);
    DB.pecas = DB.pecas.filter(x => x.uid !== u);
    DB.avisos = DB.avisos.filter(a => a.para !== u);
    DB.denuncias = DB.denuncias.filter(d => d.uid !== u);
    if (Loja.limparRede) Loja.limparRede(u);
    if (Loja.limparEstudo) Loja.limparEstudo(u);
    ['guardados', 'bloqueios', 'rascunhos', 'guia', 'lidas', 'apagarEm', 'seguidos'].forEach(k => { if (DB[k]) delete DB[k][u]; });
    Object.values(DB.bloqueios).forEach(l => { const i = l.indexOf(u); if (i >= 0) l.splice(i, 1); });
    delete DB.pessoas[u];
    if (DB.minha === u) DB.minha = '';
    DB.eu = ''; if (comConta()) Nuvem.apagarMinhaConta(); else gravar(); return { ok: true };
  }

  return { iniciar, repor, semEspaco: () => semEspaco,
    eu, pessoa, pedido, bloqueei, bloqueado, bloqueados, visivel, pessoasVisiveis, propostasDe, conversa, conversaAtiva, conversaFechada, ultima, minhasConversas, naoLidas, totalNaoLidas, muda, silenciar,
    avaliacoes, media, concluidos, portefolio, comoPede, convites, emCurso, avisos, avisosPorLer, guardados, guardado, perguntasDe, recsDe, completo, selos, destaques, numeros, paraTi, sugeridos, prazoInfo, podeFecharSozinho,
    criarPerfil, editarPerfil, guardarExperiencia, tirarExperiencia, guardarPeca, tirarPeca, apagados, reporApagado,
    publicarPedido, editarPedido, cancelarPedido, enviarProposta, convidar, aceitar, recusar,
    desistir, entregar, pedirAlteracoes, concluir, fecharSozinho, avaliarDono, juntarTarefa, marcarTarefa, tirarTarefa,
    enviarMensagem, apagarMensagem, marcarLida, perguntar, responder, lerAvisos, study, eAdmin, suspensao, bloqueadoPorSuspensao, suspenderDemo, retirarSuspensaoDemo, corInicial,
    gravarJa: () => gravar(),
    // para os módulos que acrescentam ações à loja (02b-rede.js)
    _i: { gravar, comEspaco, avisar, novoId, limpa, filtro, ritmo, marcar, eLink, naEquipa, bloqueadoPorSuspensao },
    // Competências confirmadas: áreas com trabalhos concluídos avaliados com 4 ou 5 estrelas.
    confirmadas: uid => { const r = {}; avaliacoes(uid).forEach(p => { if (p.avaliacao.estrelas >= 4) r[p.area] = (r[p.area] || 0) + 1; }); return r; },
    // Linha do tempo: trabalhos feitos e pedidos concluídos, do mais recente para o mais antigo.
    linhaTempo: uid => DB.pedidos.filter(p => p.estado === 'concluido' && (naEquipa(p, uid) || p.uid === uid) && (uid === DB.eu || p.portefolioOk || p.uid === uid)).map(p => ({ p, papel: p.uid === uid ? 'pedi' : 'fiz', em: p.concluidoEm || p.criadoEm })).sort((a, b) => b.em - a.em).slice(0, 12),
    nivel: uid => { const n = concluidos(uid); let i = 0; NIVEIS_CONTA.forEach((x, j) => { if (n >= x[0]) i = j; }); const prox = NIVEIS_CONTA[i + 1]; return { i, nome: NIVEIS_CONTA[i][1], n, falta: prox ? prox[0] - n : 0, prox: prox ? prox[1] : '' }; },
    // Números do painel: tempo até à primeira proposta (mediana, em horas) e quantos trabalhos começados chegam ao fim.
    numerosPainel: () => {
      const t = DB.pedidos.map(p => { const pr = DB.propostas.filter(x => x.pedidoId === p.id && x.origem === 'proposta').map(x => x.criadoEm).sort((a, b) => a - b)[0]; return pr ? (pr - p.criadoEm) / 36e5 : null; }).filter(x => x != null && x >= 0).sort((a, b) => a - b);
      const mediana = t.length ? t[Math.floor(t.length / 2)] : null;
      const comecados = DB.pedidos.filter(p => p.inicioEm), fim = comecados.filter(p => p.estado === 'concluido').length;
      return { resposta: mediana, taxa: comecados.length ? Math.round(fim / comecados.length * 100) : null, comecados: comecados.length };
    },
    susFeito: () => typeof Nuvem !== 'undefined' && Nuvem.ativa() ? Nuvem.susFeito() : !!(DB.sus && DB.sus[DB.eu]),
    responderSUS: r => { const n = notaSUS(r); if (n == null) return { erro: 'Responde às 10 frases.' }; const v = { r, nota: n, em: Date.now(), versao: APP_VERSION }; if (typeof Nuvem !== 'undefined' && Nuvem.ativa()) Nuvem.guardarSUS(v); else { DB.sus = Object.assign({}, DB.sus, { [DB.eu]: v }); gravar(); } return { ok: true, nota: n }; },
    // Contagens de uso por dia, sem nomes nem identificadores (funil: abrir o formulário → publicar → proposta → começar → concluir).
    uso: () => typeof Nuvem !== 'undefined' && Nuvem.ativa() ? Nuvem.uso() : Object.entries(DB.uso || {}).map(([k, n]) => ({ id: k, n })),
    mediaSUS: () => { const l = (typeof Nuvem !== 'undefined' && Nuvem.ativa() ? Nuvem.susTodos() || [] : Object.values(DB.sus || {})).map(x => x.nota).filter(x => typeof x === 'number'); return l.length ? { media: Math.round(l.reduce((a, b) => a + b, 0) / l.length), n: l.length } : null; },
    // Desafio do mês (o admin define em link_config/desafio): só aparece até à data de fim.
    desafio: () => { const d = DB.desafio; return ligado('desafio') && d && d.titulo && d.ate && d.ate >= hojeISO() ? d : null; },
    // Mural: trabalhos concluídos, públicos no portefólio, com imagem.
    mural: () => !ligado('mural') ? [] : DB.pedidos.filter(p => p.estado === 'concluido' && p.portefolioOk && p.entrega && imgSegura(p.entrega.img) && visivel(p) && !bloqueado(p.uid) && !bloqueado(p.freelancerUid)).sort((a, b) => (b.concluidoEm || 0) - (a.concluidoEm || 0)).slice(0, 6),
    // Pedidos abertos da mesma área (e, se houver, do mesmo tipo), para quem está a ver um pedido.
    parecidos: p => DB.pedidos.filter(x => x.id !== p.id && x.estado === 'aberto' && x.area === p.area && x.uid !== DB.eu && visivel(x)).sort((a, b) => (b.tipo === p.tipo) - (a.tipo === p.tipo) || b.criadoEm - a.criadoEm).slice(0, 3),
    // Acordo do trabalho: uma das pessoas propõe (âmbito, o que se entrega, prazo) e a outra aceita.
    proporAcordo: (id, texto) => { const p = pedido(id); texto = limpa(texto, 600); if (!p || !['em_curso', 'entregue'].includes(p.estado) || !(p.uid === DB.eu || p.freelancerUid === DB.eu)) return { erro: 'Só as duas pessoas do trabalho fazem o acordo.' }; if (texto.length < 10) return { erro: 'Escreve o que fica combinado.' }; const fl = filtro(texto); if (fl) return { erro: fl }; p.acordo = { texto, por: DB.eu, em: Date.now() }; avisar(p.uid === DB.eu ? p.freelancerUid : p.uid, nomeEu() + ' propôs o acordo de «' + p.titulo + '». Lê e aceita.', alvoPedido(p.id)); gravar(); return { ok: true }; },
    aceitarAcordo: id => { const p = pedido(id); if (!p || !p.acordo || p.acordo.por === DB.eu || p.acordo.aceiteEm || !(p.uid === DB.eu || p.freelancerUid === DB.eu)) return { erro: 'Não há acordo para aceitares.' }; p.acordo = Object.assign({}, p.acordo, { aceiteEm: Date.now() }); avisar(p.acordo.por, nomeEu() + ' aceitou o acordo de «' + p.titulo + '».', alvoPedido(p.id)); gravar(); return { ok: true }; },
    // Professor que acompanha o trabalho (mentor): vê o pedido e deixa notas; não entra na conversa.
    convidarMentor: (id, uid) => { const p = pedido(id), q = pessoa(uid); if (!p || p.uid !== DB.eu || !['aberto', 'em_curso', 'entregue'].includes(p.estado)) return { erro: 'Só quem pediu convida um mentor.' }; if (!q || q.tipo !== 'professor') return { erro: 'O mentor tem de ser professor.' }; p.mentorUid = uid; avisar(uid, nomeEu() + ' pediu-te para acompanhares «' + p.titulo + '».', alvoPedido(p.id)); gravar(); return { ok: true }; },
    notaMentor: (id, texto) => { const p = pedido(id); texto = limpa(texto, 300); if (!p || p.mentorUid !== DB.eu) return { erro: 'Não acompanhas este trabalho.' }; if (texto.length < 5) return { erro: 'Escreve a nota.' }; const fl = filtro(texto); if (fl) return { erro: fl }; if ((p.notasMentor || []).length >= 10) return { erro: 'Este trabalho já tem 10 notas.' }; p.notasMentor = (p.notasMentor || []).concat([{ texto, em: Date.now() }]); avisar(p.uid, nomeEu() + ' deixou uma nota em «' + p.titulo + '».', alvoPedido(p.id)); gravar(); return { ok: true }; },
    // Pedidos que se repetem (todas as semanas ou meses): quando passa o período, quem pediu publica outra vez com um toque.
    repetirAgora: () => DB.pedidos.filter(p => p.uid === DB.eu && p.recorrente && ['concluido', 'cancelado'].includes(p.estado) && Date.now() - p.criadoEm > (p.recorrente === 'semanal' ? 7 : 30) * DIA && !DB.pedidos.some(o => o.uid === DB.eu && o.id !== p.id && o.titulo === p.titulo && o.criadoEm > p.criadoEm)),
    // Reunião marcada na conversa.
    marcarReuniao: (cid, quando, onde) => { const c = conversa(cid); if (!c || !c.uids.includes(DB.eu) || conversaFechada(c)) return { erro: 'Esta conversa está fechada.' }; if (!(quando > Date.now())) return { erro: 'Escolhe uma data e hora a seguir a agora.' }; onde = limpa(onde, 80); const fl = filtro(onde) || ritmo('msg'); if (fl) return { erro: fl };
      const r = comEspaco(() => c.msgs.push({ id: novoId('m_'), uid: DB.eu, texto: 'Reunião marcada', img: '', reuniao: { quando, onde }, em: Date.now() })); if (r.ok) { marcar('msg'); marcarLida(cid); } return r; },
    proximasReunioes: () => { const r = []; if (!ligado('reunioes')) return r; minhasConversas().forEach(c => c.msgs.forEach(m => { if (m.reuniao && m.reuniao.quando > Date.now() && m.reuniao.quando < Date.now() + 7 * DIA) r.push({ c, m }); })); return r.sort((a, b) => a.m.reuniao.quando - b.m.reuniao.quando); },
    fixar: (cid, mid) => { const c = conversa(cid); if (!c || !c.uids.includes(DB.eu)) return { erro: 'Não fazes parte desta conversa.' }; if (!mid) { delete c.fixada; gravar(); return { ok: true }; } const m = c.msgs.find(x => x.id === mid); if (!m) return { erro: 'Mensagem inexistente.' }; c.fixada = { id: m.id, texto: limpa(m.texto || 'Imagem', 200), por: DB.eu }; gravar(); return { ok: true }; }, soModerador,
    // Advertência formal da moderação (fica nos avisos da pessoa e no registo).
    advertir: (uid, texto) => { texto = limpa(texto, 120); if (texto.length < 5) return { erro: 'Escreve o motivo da advertência.' }; if (!(Loja.quem ? Loja.quem(uid) : pessoa(uid))) return { erro: 'Pessoa inválida.' }; avisar(uid, 'Advertência da moderação: ' + texto, { t: 'moderacao', id: uid }); gravar(); return { ok: true }; }, agendarApagar, apagarEm, seguidos, seguir, trabalhamosJuntos, criteriosDe, membro, naEquipa, vagasLivres, conversaDe, sairEquipa, primeirosPassos, vistoPor, ligarVisto, anuncio, parados, renovarPedido, destacarPeca, estatisticas, prazosPerto, passarProfessor, guardar, bloquear, desbloquear, trabalhosCom, recomendar, tirarRecomendacao, denunciar, moderar, mostrarPedido,
    tema, texto, guiaVisto, verGuia, rascunho, guardarRascunho, usarComo, exportar, apagarConta };
})();
