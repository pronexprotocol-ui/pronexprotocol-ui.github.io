/* Pronex_Link · 02d-estudar.js
   9.13: o que nasceu em Estudar e agora também se vê na Comunidade: as conversas abertas a toda a gente, os grupos de estudo
   (com «Estudar juntos») e as publicações do antigo Mural. Continua tudo guardado onde sempre esteve; aqui só se lê e se escreve lá.
   Os dados estão em DB.est. Com conta, quem os lê e grava é Nuvem.est (12-nuvem.js); na demonstração ficam neste dispositivo.
   DB.est = { grupos: [{ id, nome, dono, membros: { uid: true }, expulsos }], salas: [{ id, nome, dono, membros: { uid: ms }, fim, min, grupo }],
              msgs: { canal: [{ id, uid, texto, img, em, oculto }] }, ult: { canal: { em, uid, texto } },
              mural: [{ id, uid, texto, img, em, likes, reac, tipo, pin, melhor, oculto }], coms: { publicação: [{ id, uid, texto, em }] }, perfis: { uid: … }, bloq: [uid] } */
'use strict';
// As conversas abertas: [canal, nome, figura]
const CANAIS_ABERTOS = [['geral', 'Conversa geral', 'comunidade'], ['matematica', 'Matemática', 'matematica'], ['testes', 'Testes', 'calendario'], ['sugestoes', 'Sugestões', 'ideia']];
// As reações do Mural, com os nomes guardados de sempre: [id, nome, cor, ícone]
const REACOES_MURAL = [['gosto', 'Gosto', '#3B82F6', 'gosto'], ['coracao', 'Adoro', '#E5484D', 'coracao'], ['riso', 'Que riso', '#D98A00', 'reagir'], ['uau', 'Uau', '#7C5CFF', 'estrela'], ['fogo', 'Em cheio', '#E5631F', 'chama']];
const EST_LIM = { msg: 500, img: 160000, nome: 30, membros: 50 };
Object.assign(Loja, (function () {
  const I = Loja._i, { gravar, limpa, filtro, ritmo, marcar, bloqueadoPorSuspensao: travao } = I;
  const nuvem = () => typeof Nuvem !== 'undefined' && Nuvem.ativa(), E = () => DB.est, eu = () => DB.eu;
  const admin = () => (nuvem() ? Nuvem.admin() : true);
  // quem modera o que nasceu em Estudar: o administrador e, com as regras novas do servidor, os moderadores
  const mod = () => (nuvem() ? Nuvem.admin() || (Nuvem.moderador() && Nuvem.regras14()) : true);
  const canalDe = sid => { const m = /^(ca|ge)~([A-Za-z0-9_]{1,40})$/.exec(String(sid || '')); return m ? m[2] : ''; };
  const codigo = n => { const a = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint32Array(n)); return [...r].map(x => a[x % a.length]).join(''); };
  const novoId = c => (nuvem() ? Nuvem.est.id(c) : I.novoId('es'));

  /* ---------- pessoas ---------- */
  // Quem só tem conta em Estudar não está em DB.pessoas: o nome e a fotografia vêm do perfil de lá.
  const quem = uid => { const p = Loja.pessoa(uid); if (p) return p; const v = E().perfis[uid]; return v ? Object.assign({ uid, tipo: 'aluno', areas: [], deEstudar: true }, v, { nome: v.nome || 'Estudante' }) : null; };
  const bloqueadoEst = uid => Loja.bloqueado(uid) || E().bloq.includes(uid);
  const vejo = x => !bloqueadoEst(x.uid) && (!x.oculto || x.uid === eu() || mod());
  // Escreve e mostra logo. Se o servidor recusar, desfaz e diz porquê.
  function faz(mudar, escrever, desfazer) {
    const fl = travao(); if (fl) return { erro: fl };
    mudar(); if (!nuvem()) { gravar(); return { ok: true }; }
    escrever().catch(e => { if (desfazer) desfazer(); toast(Nuvem.est.porque(e)); desenhar(); });
    return { ok: true };
  }
  // Para o que só faz sentido depois de o servidor responder (criar um grupo, entrar com um código…).
  async function espera(escrever, mudar) {
    const fl = travao(); if (fl) return { erro: fl };
    if (nuvem()) {
      if (navigator.onLine === false) return { erro: 'Sem ligação à internet. Tenta outra vez quando a tiveres.' };
      try { await Promise.race([escrever(), new Promise((ok, falha) => setTimeout(() => falha({ code: 'unavailable' }), 25000))]); } catch (e) { return { erro: e && e.aviso ? e.aviso : Nuvem.est.porque(e) }; }
    }
    if (mudar) mudar(); if (!nuvem()) gravar(); return { ok: true };
  }

  /* ---------- mensagens das conversas abertas e dos grupos de estudo ---------- */
  const msgsCanal = c => (E().msgs[c] || []).filter(vejo).slice().sort((a, b) => a.em - b.em);
  function ultimaCanal(c) { const l = msgsCanal(c), m = l[l.length - 1], u = E().ult[c]; if (m && (!u || m.em >= u.em)) return m; return u && !bloqueadoEst(u.uid) ? u : m || {}; }
  function enviarCanal(sid, texto, img) {
    const c = canalDe(sid), grupo = /^ge~/.test(sid); texto = limpa(texto, EST_LIM.msg);
    if (!Loja.naSala(sid)) return { erro: 'Já não estás neste grupo.' };
    if (!grupo) img = ''; else if (img && (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(img) || img.length > EST_LIM.img)) return { erro: 'Esta imagem ficou grande de mais. Experimenta outra.' };
    if (!texto && !img) return { erro: 'Escreve uma mensagem.' };
    const fl = filtro(texto) || travao() || ritmo('msg'); if (fl) return { erro: fl };
    const m = { id: novoId('canais/' + c + '/msgs'), uid: eu(), texto: texto || 'Imagem', img: img || '', em: Date.now(), oculto: false }, k = 'canais/' + c + '/msgs/' + m.id;
    const tirar = () => { E().msgs[c] = (E().msgs[c] || []).filter(x => x.id !== m.id); };
    const r = faz(() => { (E().msgs[c] = E().msgs[c] || []).push(m); E().ult[c] = { em: m.em, uid: m.uid, texto: m.texto }; }, () => Nuvem.est.novo(k, Object.assign({ uid: m.uid, text: m.texto, ts: m.em }, m.img ? { img: m.img } : {}), 'ultimaMsg'), tirar);
    if (r.ok) { marcar('msg'); Loja.marcarLidaSala(sid); } return r;
  }
  function apagarMsgCanal(c, id) {
    const m = (E().msgs[c] || []).find(x => x.id === id), g = gestudo(c); if (!m || (m.uid !== eu() && !admin() && !(g && g.dono === eu()))) return { erro: 'Só quem escreveu a pode apagar.' };
    const antes = E().msgs[c]; return faz(() => { E().msgs[c] = antes.filter(x => x !== m); if ((E().ult[c] || {}).em === m.em) { const l = msgsCanal(c); E().ult[c] = l.length ? { em: l[l.length - 1].em, uid: l[l.length - 1].uid, texto: l[l.length - 1].texto } : undefined; if (!E().ult[c]) delete E().ult[c]; } }, () => Nuvem.est.apagar('canais/' + c + '/msgs/' + id), () => { E().msgs[c] = antes; });
  }

  /* ---------- grupos de estudo ---------- */
  const gestudo = id => E().grupos.find(g => g.id === id) || null;
  const gruposEstudo = () => E().grupos.filter(g => !g.apagado && (g.membros || {})[eu()]);
  // Um grupo com o nome de uma matéria leva a figura dela
  const figuraGrupo = nome => { const n = norm(nome), d = Object.keys(PXD).find(k => norm(PXD[k][1]).split(/[ (]/)[0].length > 3 && n.includes(norm(PXD[k][1]).split(/[ (]/)[0])) || (/\bemr\b|teolog/.test(n) ? 'teologia' : /blender|modela|\b3d\b/.test(n) ? 'modelacao3d' : /\bhca\b|artes/.test(n) ? 'hca' : ''); return d ? PXD[d][0] : 'estudar'; };
  async function criarGrupoEstudo(nome) {
    nome = limpa(nome, EST_LIM.nome); if (nome.length < 3) return { erro: 'Dá um nome ao grupo, com pelo menos 3 letras.' };
    const fl = filtro(nome) || ritmo('post'); if (fl) return { erro: fl };
    const id = 'g_' + codigo(16), g = { nome, dono: eu(), membros: { [eu()]: true } };
    const r = await espera(() => Nuvem.est.novo('grupos/' + id, g, 'ultimoPost', true), () => { if (!gestudo(id)) E().grupos.push(Object.assign({ id, expulsos: {}, ts: Date.now() }, g)); });
    if (r.ok) { marcar('post'); r.id = id; } return r;
  }
  async function entrarGrupoEstudo(cod) {
    const c = String(cod || '').trim().replace(/^g_/, ''); if (!/^[A-Za-z0-9]{12,30}$/.test(c)) return { erro: 'Esse código não parece certo. Os códigos têm pelo menos 12 letras e números.' };
    const id = 'g_' + c; let g = null; const nao = x => Promise.reject({ aviso: x });
    const veja = v => !v || v.apagado ? 'Não encontrei nenhum grupo com esse código.' : (v.expulsos || {})[eu()] ? 'Quem criou o grupo tirou-te. Só voltas a entrar se te deixar.' : Object.keys(v.membros || {}).length >= EST_LIM.membros && !(v.membros || {})[eu()] ? 'O grupo já tem 50 pessoas, que é o máximo.' : '';
    if (!nuvem()) { g = gestudo(id); const v = veja(g); if (v) return { erro: v }; }
    const r = await espera(async () => { const v = await Nuvem.est.ler('grupos/' + id), x = veja(v); if (x) return nao(x); g = Object.assign({ expulsos: {} }, v, { id }); if (!v.membros[eu()]) await Nuvem.est.mudar('grupos/' + id, { ['membros.' + eu()]: true }); }, () => { g.membros[eu()] = true; if (!gestudo(id)) E().grupos.push(g); });
    if (r.ok) r.id = id; return r;
  }
  function sairGrupoEstudo(id) { const g = gestudo(id), u = eu(); if (!g) return { ok: true }; return faz(() => { delete g.membros[u]; }, () => Nuvem.est.mudar('grupos/' + id, { ['membros.' + u]: undefined }), () => { g.membros[u] = true; }); }
  function apagarGrupoEstudo(id) { const g = gestudo(id); if (!g || g.dono !== eu()) return { erro: 'Só quem criou o grupo o pode apagar.' }; const l = E().grupos; return faz(() => { E().grupos = l.filter(x => x !== g); }, () => Nuvem.est.mudar('grupos/' + id, { apagado: true, membros: {} }), () => { E().grupos = l; }); }
  function tirarDoGrupo(id, u) { const g = gestudo(id); if (!g || g.dono !== eu() || u === eu()) return { erro: 'Só quem criou o grupo pode tirar alguém.' }; return faz(() => { delete g.membros[u]; g.expulsos = Object.assign({}, g.expulsos, { [u]: true }); }, () => Nuvem.est.mudar('grupos/' + id, { ['membros.' + u]: undefined, ['expulsos.' + u]: true }), () => { g.membros[u] = true; delete g.expulsos[u]; }); }
  function deixarVoltar(id, u) { const g = gestudo(id); if (!g || g.dono !== eu()) return { erro: 'Só quem criou o grupo o pode fazer.' }; return faz(() => { delete g.expulsos[u]; }, () => Nuvem.est.mudar('grupos/' + id, { ['expulsos.' + u]: undefined }), () => { g.expulsos[u] = true; }); }

  /* ---------- Estudar juntos: uma sala com um relógio para todos, dentro de um grupo ---------- */
  const salaEst = id => E().salas.find(s => s.id === id) || null, HORA = 3600000;
  // a sala que está a contar neste grupo (ou, se já acabou o tempo, a última, durante uma hora)
  const salaDoGrupo = gid => E().salas.filter(s => s.grupo === gid && s.fim > Date.now() - HORA && Object.keys(s.membros || {}).length).sort((a, b) => b.fim - a.fim)[0] || null;
  const naSalaEst = s => !!s && !!(s.membros || {})[eu()];
  async function abrirSala(gid, min) {
    const g = gestudo(gid); min = Math.min(90, Math.max(5, Math.round(+min || 25))); if (!g) return { erro: 'Já não estás neste grupo.' };
    const fl = ritmo('post'); if (fl) return { erro: fl };
    const id = 's_' + codigo(12), s = { nome: limpa(g.nome, EST_LIM.nome), dono: eu(), membros: { [eu()]: Date.now() }, fim: Date.now() + min * 60000, min, grupo: gid };
    const r = await espera(() => Nuvem.est.novo('salas/' + id, s, 'ultimoPost', true), () => { if (!salaEst(id)) E().salas.push(Object.assign({ id, ts: Date.now() }, s)); });
    if (r.ok) { marcar('post'); r.id = id; } return r;
  }
  async function entrarSala(id) { const s = salaEst(id); if (!s) return { erro: 'Esta sala já fechou.' }; const em = Date.now(); return espera(() => Nuvem.est.mudar('salas/' + id, { ['membros.' + eu()]: em }), () => { const x = salaEst(id); if (x) x.membros[eu()] = em; }); }
  function sairSala(id) {
    const s = salaEst(id), u = eu(); if (!s) return { ok: true }; const so = s.dono === u && Object.keys(s.membros || {}).length <= 1, l = E().salas, em = (s.membros || {})[u];
    return faz(() => { if (so) E().salas = l.filter(x => x !== s); else delete s.membros[u]; }, () => so ? Nuvem.est.apagar('salas/' + id) : Nuvem.est.mudar('salas/' + id, { ['membros.' + u]: undefined }), () => { E().salas = l; if (em) s.membros[u] = em; });
  }
  function outroCiclo(id) { const s = salaEst(id); if (!s || s.dono !== eu()) return { erro: 'Só quem abriu a sala começa outro.' }; const antes = s.fim, fim = Date.now() + s.min * 60000; return faz(() => { s.fim = fim; }, () => Nuvem.est.mudar('salas/' + id, { fim, min: s.min }), () => { s.fim = antes; }); }
  function tirarDaSala(id, u) { const s = salaEst(id); if (!s || s.dono !== eu()) return { erro: 'Só quem abriu a sala pode tirar alguém.' }; const em = s.membros[u]; return faz(() => { delete s.membros[u]; }, () => Nuvem.est.mudar('salas/' + id, { ['membros.' + u]: undefined }), () => { s.membros[u] = em; }); }

  /* ---------- o que está no Mural ---------- */
  const muralPost = id => E().mural.find(p => p.id === id) || null;
  const muralVisivel = () => E().mural.filter(vejo);
  const comsMural = id => { const p = muralPost(id); return (E().coms[id] || []).filter(vejo).slice().sort((a, b) => (p && p.melhor === b.id) - (p && p.melhor === a.id) || a.em - b.em); };
  // Uma pessoa, uma reação. Os gostos antigos (likes) contam como «Adoro», como em Estudar.
  function reacoesMural(id) {
    const p = muralPost(id), por = {}, de = {}; if (!p) return { total: 0, por, minha: '', de };
    Object.keys(p.likes || {}).forEach(u => { de[u] = 'coracao'; }); Object.keys(p.reac || {}).forEach(u => { de[u] = p.reac[u]; });
    Object.keys(de).filter(u => !bloqueadoEst(u)).forEach(u => { por[de[u]] = (por[de[u]] || 0) + 1; });
    return { total: Object.values(por).reduce((a, b) => a + b, 0), por, minha: de[eu()] || '', de };
  }
  function reagirMural(id, tipo) {
    const p = muralPost(id), u = eu(); if (!p) return { erro: 'Esta publicação já não existe.' }; if (!REACOES_MURAL.some(r => r[0] === tipo)) tipo = 'gosto';
    const antes = { likes: Object.assign({}, p.likes), reac: Object.assign({}, p.reac) }, tirar = reacoesMural(id).minha === tipo, gosto = !!(p.likes || {})[u];
    return faz(() => { p.likes = Object.assign({}, p.likes); p.reac = Object.assign({}, p.reac); delete p.likes[u]; if (tirar) delete p.reac[u]; else p.reac[u] = tipo; },
      async () => { if (gosto) await Nuvem.est.mudar('posts/' + id, { ['likes.' + u]: undefined }); if (!tirar || antes.reac[u]) await Nuvem.est.mudar('posts/' + id, { ['reac.' + u]: tirar ? undefined : tipo }); }, () => Object.assign(p, antes));
  }
  function comentarMural(id, texto) {
    const p = muralPost(id); texto = limpa(texto, 500); if (!p) return { erro: 'Esta publicação já não existe.' }; if (!texto) return { erro: p.tipo === 'pergunta' ? 'Escreve a resposta.' : 'Escreve o comentário.' };
    const fl = filtro(texto) || travao() || ritmo('msg'); if (fl) return { erro: fl };
    const c = { id: novoId('posts/' + id + '/coments'), uid: eu(), texto, em: Date.now(), oculto: false };
    const r = faz(() => { (E().coms[id] = E().coms[id] || []).push(c); }, () => Nuvem.est.novo('posts/' + id + '/coments/' + c.id, { uid: c.uid, text: texto, ts: c.em }, 'ultimaMsg'), () => { E().coms[id] = E().coms[id].filter(x => x !== c); });
    if (r.ok) marcar('msg'); return r;
  }
  function apagarComMural(id, cid) {
    const p = muralPost(id), l = E().coms[id] || [], c = l.find(x => x.id === cid); if (!c || (c.uid !== eu() && !admin() && !(p && p.uid === eu()))) return { erro: 'Não podes apagar este comentário.' };
    return faz(() => { E().coms[id] = l.filter(x => x !== c); }, () => Nuvem.est.apagar('posts/' + id + '/coments/' + cid), () => { E().coms[id] = l; });
  }
  function melhorMural(id, cid) {
    const p = muralPost(id); if (!p || p.uid !== eu() || p.tipo !== 'pergunta') return { erro: 'Só quem perguntou escolhe a melhor resposta.' };
    const antes = p.melhor, novo = antes === cid ? '' : cid; return faz(() => { p.melhor = novo; }, () => Nuvem.est.mudar('posts/' + id, { melhor: novo }), () => { p.melhor = antes; });
  }
  function apagarMural(id) { const p = muralPost(id), l = E().mural; if (!p || (p.uid !== eu() && !admin())) return { erro: 'Só quem publicou pode apagar.' }; return faz(() => { E().mural = l.filter(x => x !== p); }, () => Nuvem.est.apagar('posts/' + id), () => { E().mural = l; }); }
  function fixarMural(id) { const p = muralPost(id); if (!p || !admin()) return { erro: 'Só o administrador fixa publicações.' }; const v = !p.pin; return faz(() => { p.pin = v; }, () => Nuvem.est.mudar('posts/' + id, { pin: v }), () => { p.pin = !v; }); }

  /* ---------- tudo o que se publica, junto (Comunidade > Publicações) ----------
     Junta as publicações, as perguntas das Dúvidas e o que está no Mural. Primeiro o que é fixado; depois por data, com um empurrão ao que é de pessoas próximas e ao que tem respostas. */
  function feedTudo(ver) {
    const lig = new Set(Loja.ligados()), perto = new Set([...lig, ...((DB.seguidos || {})[eu()] || []), eu()]), H = 3600000;
    const peso = (em, uid, n) => em + (perto.has(uid) ? 12 * H : 0) + Math.min(5, n) * H;
    const l = Loja.feed().map(p => ({ t: 'post', id: p.id, uid: p.uid, em: p.em, s: peso(p.em, p.uid, Loja.reacoesDe(p.id).total + Loja.comentariosDe(p.id).length) }))
      .concat(muralVisivel().map(p => ({ t: 'mural', id: p.id, uid: p.uid, em: p.em, q: p.tipo === 'pergunta', s: (p.pin ? 1e14 : 0) + peso(p.em, p.uid, reacoesMural(p.id).total + (E().coms[p.id] || []).length) })))
      .concat(Loja.duvidas({ estado: 'todas' }).filter(d => !bloqueadoEst(d.uid)).map(d => ({ t: 'duvida', id: d.id, uid: d.uid, em: d.em, q: true, s: peso(d.em, d.uid, Loja.respostasDe(d.id).length) })));
    return l.filter(x => ver === 'perguntas' ? x.q : ver === 'ligacoes' ? lig.has(x.uid) : true).sort((a, b) => b.s - a.s);
  }
  // no perfil: o que a pessoa publicou, nas Publicações e no Mural (as do Mural têm o campo `reac`)
  const publicadoPor = uid => Loja.postsDe(uid).concat(muralVisivel().filter(p => p.uid === uid)).sort((a, b) => b.em - a.em);
  const verMaisMural = () => { if (nuvem() && !E().muralTodo) Nuvem.est.lerMural(true); };

  /* ---------- denunciar e bloquear ----------
     Uma denúncia do que nasceu em Estudar segue no formato de Estudar, para a mesma lista do administrador (Perfil › Painel, em Estudar). */
  const deEst = (tipo, id) => ['mural', 'muralcom', 'perfilest'].includes(tipo) || (tipo === 'salamsg' && !!canalDe(String(id).split('/')[0]));
  function denunciarEst(tipo, id, motivo) {
    if (!MOTIVOS_DENUNCIA.some(m => m[0] === motivo) || motivo === 'nota') return { erro: 'Escolhe um motivo.' };
    const rt = ritmo('post'); if (rt) return { erro: rt };
    const [a, b] = String(id).split('/'), c = canalDe(a), base = { by: eu(), ts: Date.now(), motivo }; let d = null;
    if (tipo === 'salamsg') { const m = (E().msgs[c] || []).find(x => x.id === b); if (m) d = Object.assign(base, { tipo: 'msg', canal: c, msg: b, autor: m.uid, text: m.texto.slice(0, 500) }); }
    else if (tipo === 'mural') { const p = muralPost(a); if (p) d = Object.assign(base, { tipo: 'post', post: a, autor: p.uid, text: p.texto.slice(0, 500) }); }
    else if (tipo === 'muralcom') { const k = (E().coms[a] || []).find(x => x.id === b); if (k) d = Object.assign(base, { tipo: 'com', post: a, com: b, autor: k.uid, text: k.texto.slice(0, 500) }); }
    else { const p = quem(a) || {}, campo = ['nick', 'foto', 'bio'].includes(b) ? b : 'nick'; d = Object.assign(base, { tipo: 'perfil', autor: a, campo, text: String(campo === 'bio' ? p.bio || '' : campo === 'nick' ? p.nome || '' : '').slice(0, 500) }); }
    if (!d) return { erro: 'Já não existe.' };
    const r = faz(() => { if (!nuvem()) (E().denuncias = E().denuncias || []).push(d); }, () => Nuvem.est.novo('denuncias/' + novoId('denuncias'), d, 'ultimoPost')); if (r.ok) marcar('post'); return r;
  }
  /* ---------- moderar o que nasceu em Estudar (9.14) ----------
     Várias denúncias da mesma coisa juntam-se numa só linha. `k` é o caminho do que foi denunciado. */
  const caminhoDen = d => (d.tipo === 'post' && d.post ? 'posts/' + d.post : d.tipo === 'com' && d.post && d.com ? 'posts/' + d.post + '/coments/' + d.com : (d.tipo === 'msg' || !d.tipo) && d.canal && d.msg ? 'canais/' + d.canal + '/msgs/' + d.msg : d.autor ? 'perfis/' + d.autor : '');
  const localDe = k => { const p = k.split('/'); return p[0] === 'canais' ? [E().msgs, p[1], p[3]] : p[2] === 'coments' ? [E().coms, p[1], p[3]] : p[0] === 'posts' ? [E(), 'mural', p[1]] : null; };
  const itemLocal = k => { const x = localDe(k); return x ? (x[0][x[1]] || []).find(m => m.id === x[2]) || null : null; };
  function denunciasEst() {
    const l = nuvem() ? (mod() ? Nuvem.est.denuncias() : []) : E().denuncias || []; if (!l) return null;   // ainda a ler
    const por = new Map();
    l.forEach(d => {
      const k = caminhoDen(d); if (!k) return;
      if (!por.has(k)) { const it = nuvem() ? null : itemLocal(k), a = nuvem() ? Nuvem.est.alvo(k) : it && { existe: true, oculto: !!it.oculto, texto: it.texto, img: it.img }; por.set(k, { k, tipo: k.startsWith('perfis/') ? 'perfil' : d.tipo || 'msg', campo: d.campo || '', autor: d.autor, texto: (a && a.texto) || d.text || '', img: (a && a.img) || '', oculto: !!a && a.oculto, existe: k.startsWith('perfis/') || !!(a && a.existe), motivos: {}, quem: new Set(), ids: [], em: 0 }); }
      const g = por.get(k); g.motivos[d.motivo || 'outro'] = (g.motivos[d.motivo || 'outro'] || 0) + 1; g.quem.add(d.by); g.ids.push(d.id); g.em = Math.max(g.em, d.ts || 0);
    });
    const pr = g => Math.min(...Object.keys(g.motivos).map(m => PRIORIDADE_DENUNCIA[m] ?? 9));
    return [...por.values()].sort((a, b) => pr(a) - pr(b) || b.quem.size - a.quem.size || a.em - b.em);
  }
  async function moderarEst(k, acao) {
    const g = (denunciasEst() || []).find(x => x.k === k); if (!mod() || !g) return { erro: 'Esta denúncia já foi tratada.' };
    if (nuvem()) try { await Nuvem.est.moderar(g, acao); } catch (e) { return { erro: Nuvem.est.porque(e) }; }
    else E().denuncias = (E().denuncias || []).filter(d => caminhoDen(d) !== k);
    const x = localDe(k), it = itemLocal(k);
    if (it && acao === 'apagar') x[0][x[1]] = x[0][x[1]].filter(m => m !== it); else if (it) { it.oculto = false; it.texto = it.texto || g.texto; it.img = it.img || g.img; }
    if (!nuvem()) gravar(); return { ok: true };
  }
  // 9.14: a lista é uma só (02-loja.js); aqui o mesmo botão bloqueia e desbloqueia.
  const bloquearEst = uid => { const fl = travao(); return fl ? { erro: fl } : Loja.bloqueei(uid) ? Loja.desbloquear(uid) : Loja.bloquear(uid); };

  return { admin, canalDe, quem, bloqueadoEst, msgsCanal, ultimaCanal, enviarCanal, apagarMsgCanal,
    gestudo, gruposEstudo, figuraGrupo, criarGrupoEstudo, entrarGrupoEstudo, sairGrupoEstudo, apagarGrupoEstudo, tirarDoGrupo, deixarVoltar,
    salaEst, salaDoGrupo, naSalaEst, abrirSala, entrarSala, sairSala, outroCiclo, tirarDaSala,
    muralPost, muralVisivel, comsMural, reacoesMural, reagirMural, comentarMural, apagarComMural, melhorMural, apagarMural, fixarMural, feedTudo, publicadoPor, verMaisMural, deEst, denunciarEst, bloquearEst, caminhoDen, denunciasEst, moderarEst };
})());
