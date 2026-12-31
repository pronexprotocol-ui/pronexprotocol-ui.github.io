/* Pronex_Link · 12-nuvem.js
   Ligação às contas e à base de dados da Pronex_Study (projeto Firebase pronex-study).
   - Entrar: a mesma conta da Pronex_Study (Google ou email). No mesmo site, quem já entrou lá entra aqui sozinho.
   - Ler: escuta em tempo real as coleções link_* e monta `DB` com a mesma forma do modo de demonstração.
   - Escrever: depois de cada ação, `enviar()` compara `DB` com o que veio do servidor e grava, num só lote,
     só os documentos que mudaram. As regras do Firestore (bloco «Pronex_Link») decidem o que cada pessoa pode escrever.
   Coleções: link_pessoas, link_pedidos, link_propostas, link_conversas (+ msgs), link_perguntas, link_recs,
   link_avisos, link_denuncias, link_pecas, link_privado/{uid} e link_professores/{email} (só o administrador escreve). */
'use strict';
const Nuvem = (function () {
  const VER = '12.19.0'; // a mesma versão do Firebase que a Pronex_Study usa
  const MODO = 'pronex-link-modo';
  let A, Au, Fs, app, auth, fs, user = null, ativa = false, admin = false, professor = false, moderador = false, estado = 'carregar';
  let cota = { dia: '', n: 0 }, statsGeral = null;
  let aceitou = false, susp = null, perfilStudy = null, registoCache = null, pin = { estado: 'carregar', salt: '', hash: '', falhas: 0 }, tentativas = {}, porConfirmar = new Set(), ouvintes = [], ouvMsgs = {}, base = new Map(), dados = {}, primeira = {}, tempoDesenho = 0;
  const COLS = { pessoas: 'link_pessoas', pedidos: 'link_pedidos', propostas: 'link_propostas', conversas: 'link_conversas', perguntas: 'link_perguntas', recs: 'link_recs', avisos: 'link_avisos', denuncias: 'link_denuncias', pecas: 'link_pecas',
    posts: 'link_posts', comentarios: 'link_comentarios', reacoes: 'link_reacoes', ligacoes: 'link_ligacoes', validacoes: 'link_validacoes', testemunhos: 'link_testemunhos', visitas: 'link_visitas', grupos: 'link_grupos', membros: 'link_membros', vagas: 'link_vagas', candidaturas: 'link_candidaturas',
    duvidas: 'link_duvidas', respostas: 'link_respostas', votos: 'link_votos', sessoes: 'link_sessoes', inscricoes: 'link_inscricoes', sessoesonde: 'link_sessoesonde', lugares: 'link_lugares' };
  const disponivel = () => !!window.FIREBASE_CONFIG;
  // 0.20: no site publicado entra-se sempre com a conta PRONEX. A demonstração (dados de exemplo, só neste dispositivo)
  // fica apenas para os ensaios e para quem desenvolve, num servidor local.
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const modoDemo = () => { if (!LOCAL) return false; try { return localStorage.getItem(MODO) === 'demo'; } catch (e) { return false; } };
  function escolherDemo(sim) { try { if (sim) localStorage.setItem(MODO, 'demo'); else localStorage.removeItem(MODO); } catch (e) { /* sem armazenamento */ } }

  // JSON com as chaves ordenadas: o mesmo documento dá sempre o mesmo texto, venha do servidor ou da app.
  function estavel(v) {
    if (Array.isArray(v)) return '[' + v.map(estavel).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + estavel(v[k])).join(',') + '}';
    return v === undefined ? 'null' : JSON.stringify(v);
  }
  const semMsgs = c => { const o = Object.assign({}, c); delete o.msgs; return o; };
  const limpo = o => JSON.parse(JSON.stringify(o)); // tira os undefined antes de gravar

  /* ---------- arranque e contas ---------- */
  async function iniciar() {
    const b = 'https://www.gstatic.com/firebasejs/' + VER + '/';
    [A, Au, Fs] = await Promise.all([import(b + 'firebase-app.js'), import(b + 'firebase-auth.js'), import(b + 'firebase-firestore.js')]);
    // A mesma app «[DEFAULT]» e o mesmo site da Pronex_Study: quem já entrou lá fica com a sessão aberta aqui.
    app = A.getApps().length ? A.getApp() : A.initializeApp(window.FIREBASE_CONFIG);
    auth = Au.getAuth(app); try { auth.languageCode = 'pt'; } catch (e) { /* idioma por omissão */ }
    // Sem cache no disco: a Pronex_Study usa a do mesmo site e as duas apps não a podem partilhar ao mesmo tempo.
    fs = Fs.initializeFirestore(app, { ignoreUndefinedProperties: true });
    if (window.PRONEX_EMULADOR) { const em = window.PRONEX_EMULADOR; Au.connectAuthEmulator(auth, em.auth, { disableWarnings: true }); Fs.connectFirestoreEmulator(fs, em.host, em.porta); }
    Au.getRedirectResult(auth).catch(e => { if (e && e.code) setTimeout(() => toast(msgErro(e)), 600); });
    Au.onAuthStateChanged(auth, u => entrou(u));
  }
  async function entrou(u) {
    parar(); user = u || null; admin = professor = moderador = false;
    if (!user) { ativa = false; estado = 'fora'; desenhar(true); return; }
    if (!user.emailVerified && !user.isAnonymous) { ativa = false; estado = 'confirmar'; desenhar(true); return; }
    if (user.isAnonymous) { ativa = false; estado = 'anonimo'; desenhar(true); return; }
    // 0.26: estas leituras saem todas ao mesmo tempo. Eram feitas uma a uma e atrasavam a abertura (cada uma espera pelo servidor).
    const quem = user, email = user.email.toLowerCase(), existe = p => Fs.getDoc(Fs.doc(fs, ...p)).then(d => d.exists(), () => false);
    const [prof, adm, mod] = await Promise.all([existe(['link_professores', email]),
      Fs.getDoc(Fs.doc(fs, 'config', 'admin')).then(() => true, () => false),   // administrador: só ele lê config/admin (os moderadores também leem denúncias, por isso não serve de teste)
      existe(['link_moderadores', email]), prepararConta(), verRegras()]);
    if (user !== quem) return;   // entretanto a pessoa saiu ou mudou de conta
    professor = prof; admin = adm; moderador = !adm && mod;
    DB = { v: 2, eu: user.uid, minha: user.uid, tema: lerLocal('tema') || 'escuro', texto: lerLocal('texto') || 'normal', pessoas: {}, pedidos: [], propostas: [], conversas: [], denuncias: [], avisos: [], perguntas: [], recs: [], pecas: [], posts: [], comentarios: [], reacoes: [], ligacoes: [], validacoes: [], testemunhos: [], visitas: [], grupos: [], membros: [], vagas: [], candidaturas: [], duvidas: [], respostas: [], votos: [], sessoes: [], inscricoes: [], sessoesonde: [], lugares: [], salamsgs: [], est: EST_VAZIO(), lidas: {}, guardados: {}, bloqueios: {}, rascunhos: {}, guia: {} };
    const r = lerLocal('rascunho'); if (r) DB.rascunhos[user.uid] = r;
    if (lerLocal('guia')) DB.guia[user.uid] = true;
    ativa = true; estado = 'carregar'; base = new Map(); dados = {}; primeira = {};
    ouvir(); ouvirStudy(); estOuvir();
    setTimeout(filaRepetir, 6000);   // 0.24: o que ficou por enviar noutra sessão deste aparelho
  }
  /* 9.14: as regras novas do servidor publicam-se depois da app. Até lá, a app porta-se como antes. As regras novas deixam pedir link_regras/r14 (não existe
     nenhum documento: só interessa se o pedido é aceite); as antigas recusam. Volta a perguntar a cada leitura da rede, até ser aceite. */
  let r14 = false, ligacoesN = {};
  async function verRegras() {
    if (!r14) {
      const sim = await Fs.getDoc(Fs.doc(fs, 'link_regras', 'r14')).then(() => true, () => false); if (!sim) return;
      r14 = true; Object.keys(dados).forEach(k => { if (k.includes('#r')) delete dados[k]; });   // as leituras da rede mudam de número
    }
    await Fs.getDoc(Fs.doc(fs, 'link_stats', 'ligacoes')).then(d => { ligacoesN = (d.exists() && d.data().n) || {}; }, () => { /* sem números */ });
  }
  // Registo na Pronex_Study (utilizadores/{uid}): as regras usam-no para o ritmo entre mensagens e publicações.
  // Quem só usou a Pronex_Link ainda não o tem: cria-se aqui, como a Pronex_Study faz.
  async function prepararConta() {
    const me = user.uid, email = user.email || '', L = (...p) => Fs.getDoc(Fs.doc(fs, ...p)).then(d => d, () => null);
    const [perfil, aceite, ban, banE] = await Promise.all([L('perfis', me), L('consent', me), L('bans', me), email ? L('bansEmail', email) : null, registoConta(me)]);
    perfilStudy = perfil && perfil.exists() ? perfil.data() : null;
    aceitou = !!(aceite && aceite.exists() && aceite.data().idade13 === true);
    // Suspensão (a mesma da Pronex_Study): por conta e por email
    const ler = d => { if (!d || !d.exists()) return null; const v = d.data(), ate = v.ate && v.ate.toMillis ? v.ate.toMillis() : 0; return (!ate || ate > Date.now()) ? { motivo: String(v.motivo || ''), ate } : null; };
    susp = ler(ban) || ler(banE);
    if (!susp && perfilStudy && perfilStudy.banned === true) susp = { motivo: '', ate: 0 };
  }
  async function registoConta(me) {
    try { const u = await Fs.getDoc(Fs.doc(fs, 'utilizadores', me)); if (!u.exists()) { const st = Fs.serverTimestamp(); await Fs.setDoc(Fs.doc(fs, 'utilizadores', me), { uid: me, criadoEm: st, ultimoPost: st, ultimaMsg: st }); ritmoEm.ultimoPost = ritmoEm.ultimaMsg = Date.now(); }
      else { const v = u.data(), ms = t => (t && t.toMillis ? t.toMillis() : 0); ritmoEm.ultimoPost = ms(v.ultimoPost) || ms(v.criadoEm); ritmoEm.ultimaMsg = ms(v.ultimaMsg) || ms(v.criadoEm); } } catch (e) { console.warn('Pronex_Link: registo', e && e.code); }
  }
  // Traz o nome, a foto, a cor e os números da Pronex_Study para o perfil daqui (uma só identidade).
  function sincronizarIdentidade() {
    const p = DB.pessoas[user.uid], s = perfilStudy; if (!p || !s || p.soEstudo) return;
    const nome = String(s.nick || '').trim().slice(0, 40), foto = typeof s.foto === 'string' && s.foto.length <= 60000 ? s.foto : '', cor = Number.isInteger(s.cor) && s.cor >= 0 && s.cor < 12 ? s.cor : p.cor;
    const st = { nivel: Math.max(1, parseInt(s.nivel, 10) || 1), streak: Math.max(0, parseInt(s.streak, 10) || 0), xp: Math.max(0, parseInt(s.xp, 10) || 0) };
    const novo = Object.assign({}, p, nome ? { nome } : {}, { foto, cor, study: st });
    if (estavel(novo) !== estavel(p)) { Object.assign(p, novo); enviar(); }
  }
  const chaveLocal = k => 'pronex-link-' + k + '-' + (user ? user.uid : '');
  function lerLocal(k) { try { const v = localStorage.getItem(chaveLocal(k)); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function gravarLocal(k, v) { try { if (v == null) localStorage.removeItem(chaveLocal(k)); else localStorage.setItem(chaveLocal(k), JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }

  /* ---------- 0.24 · fila do aparelho (regra fixa: não perder trabalho) ----------
     Cada lote que sai fica também escrito neste aparelho até o servidor confirmar. Se a app fechar antes disso
     (sem internet, bateria, separador fechado), a escrita não se perde: ao voltar a abrir, o que ficou por enviar segue.
     - Criações (o documento não existia): vão outra vez, com a hora atualizada (as regras recusam horas com mais de 10 min).
       Se o documento entretanto já existe no servidor, não se toca nele.
     - Alterações e apagamentos: só seguem se o documento no servidor ainda estiver como estava quando foram feitos;
       senão ficam na fila marcados «conflito», para não passar por cima do que outra pessoa mudou.
     - O que o servidor recusar fica na fila marcado «recusado» (não se apaga nem se repete sozinho). */
  const SESSAO = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const filaLer = () => { const f = lerLocal('fila'); return Array.isArray(f) ? f : []; };
  const filaGravar = f => gravarLocal('fila', f.length ? f.slice(-300) : null);
  function filaPor(l, carimbos, np) {
    const id = 'f_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const itens = l.map(m => m.apagar ? { k: m.k, apagar: true, ant: base.get(m.k) || null } : { k: m.k, v: limpo(m.v), ant: base.get(m.k) || null });
    const f = filaLer(); f.push({ id, s: SESSAO, em: Date.now(), c: Object.keys(carimbos || {}), np: np || 0, itens }); filaGravar(f);
    return id;
  }
  function filaTirar(id) { filaGravar(filaLer().filter(x => x.id !== id)); }
  function filaMarcar(id, estado) { const f = filaLer(), x = f.find(y => y.id === id); if (x) { x.estado = estado; filaGravar(f); } }
  let filaAndar = false, filaTempo = 0;
  async function filaRepetir() {
    if (filaAndar || !ativa || !user) return; filaAndar = true; let enviados = 0;
    try {
      const orfas = filaLer().filter(x => x.s !== SESSAO && !x.estado && Date.now() - x.em > 20000);
      for (const x of orfas) {
        if (!ativa || !user || navigator.onLine === false) break;
        const b = Fs.writeBatch(fs), agora = Date.now(); let n = 0, conflito = false;
        for (const it of x.itens) {
          const ref = Fs.doc(fs, it.k); let atual;   // undefined = não se conseguiu ler; null = não existe
          try { const d = await Fs.getDoc(ref); atual = d.exists() ? estavel(d.data()) : null; } catch (e) { atual = undefined; }
          if (it.apagar) { if (atual && atual === it.ant) { b.delete(ref); n++; } else if (atual) conflito = true; continue; }
          if (atual && atual === estavel(it.v)) continue;                                   // já lá está igual
          if (!it.ant) {                                                                     // criação
            if (atual) continue;                                                             // já existe no servidor: não se toca
            const v = Object.assign({}, it.v); ['criadoEm', 'em'].forEach(c => { if (typeof v[c] === 'number' && v[c] < agora - 8 * 60000) v[c] = agora; });
            b.set(ref, v); n++;
          } else if (atual && atual === it.ant) { b.set(ref, it.v); n++; }                   // alteração sobre o que lá estava
          else conflito = true;
        }
        if (!n) { if (conflito) filaMarcar(x.id, 'conflito'); else filaTirar(x.id); continue; }
        if (x.c.length) { const c = {}; x.c.forEach(k => { c[k] = Fs.serverTimestamp(); }); b.set(Fs.doc(fs, 'utilizadores', user.uid), c, { merge: true }); }
        if (x.np) { const dia = diaUTC(), ref = Fs.doc(fs, 'link_cotas', user.uid + '_' + dia), at = await Fs.getDoc(ref); const nn = (at.exists() ? Number(at.data().n) || 0 : 0) + x.np; b.set(ref, { uid: user.uid, dia, n: nn, em: Fs.serverTimestamp() }, { merge: true }); cota = { dia, n: nn }; }
        try { await b.commit(); enviados += n; if (conflito) filaMarcar(x.id, 'conflito'); else filaTirar(x.id); console.info('Pronex_Link: fila enviada', x.itens.map(i => i.k).join('|')); }
        catch (e) {
          console.warn('Pronex_Link: fila recusada', e && e.code, x.itens.map(i => i.k), window.PRONEX_EMULADOR && e && e.message ? e.message.replace(/\s+/g, ' ').slice(0, 2000) : '');
          if (e && e.code === 'permission-denied') filaMarcar(x.id, 'recusado'); else break;   // sem rede: fica para a próxima
        }
        if (x.c.length) await new Promise(r => setTimeout(r, 11000));                        // ritmo do servidor entre publicações
      }
    } finally { filaAndar = false; }
    if (enviados) toast('Foi enviado o que tinha ficado por enviar neste aparelho.');
    // há escritas de outra sessão ainda recentes (podem estar a sair noutro separador): volta a ver daqui a pouco
    if (ativa && filaLer().some(x => x.s !== SESSAO && !x.estado)) { clearTimeout(filaTempo); filaTempo = setTimeout(filaRepetir, 15000); }
  }
  window.addEventListener('online', () => setTimeout(filaRepetir, 3000));

  /* ---------- ler em tempo real ---------- */
  function ouvir() {
    const me = user.uid, C = n => Fs.collection(fs, n), Q = Fs.query, W = Fs.where;
    const fontes = [
      ['pessoas', Q(C('link_pessoas'), Fs.limit(3000))],
      // Os ocultados pela moderação só chegam a quem publicou, a quem faz o trabalho e ao administrador (as regras exigem-no).
      ...((admin || moderador) ? [['pedidos', Q(C('link_pedidos'), Fs.orderBy('criadoEm', 'desc'), Fs.limit(1500))]]
        : [['pedidos', Q(C('link_pedidos'), W('oculto', '==', false), Fs.limit(1500))], ['pedidos', Q(C('link_pedidos'), W('uid', '==', me))], ['pedidos', Q(C('link_pedidos'), W('freelancerUid', '==', me))]]),
      ['pecas', Q(C('link_pecas'), Fs.limit(2000))],
      // Perguntas: as que fiz e as que me fizeram ficam sempre; as de outro pedido chegam quando o abro (verPerguntas).
      ['perguntas', Q(C('link_perguntas'), W('dono', '==', me))],
      ['perguntas', Q(C('link_perguntas'), W('uid', '==', me))],
      ['recs', Q(C('link_recs'), Fs.limit(1000))],
      ['propostas', Q(C('link_propostas'), W('uid', '==', me))],
      ['propostas', Q(C('link_propostas'), W('dono', '==', me))],
      ['conversas', Q(C('link_conversas'), W('uids', 'array-contains', me))],
      ['avisos', Q(C('link_avisos'), W('para', '==', me), Fs.limit(200))],
      ['denuncias', admin || moderador ? Q(C('link_denuncias'), Fs.limit(500)) : Q(C('link_denuncias'), W('uid', '==', me))]
    ];
    fontes.forEach(([col, q], i) => {
      const k = col + '#' + i; dados[k] = new Map(); primeira[k] = false;
      // Nas conversas também interessam as mudanças de estado (gravada localmente → confirmada pelo servidor).
      const opcoes = col === 'conversas' ? { includeMetadataChanges: true } : {};
      ouvintes.push(Fs.onSnapshot(q, opcoes, s => {
        const m = new Map(); s.forEach(d => { m.set(d.id, d.data()); if (col === 'conversas') { if (d.metadata.hasPendingWrites) porConfirmar.add(d.id); else porConfirmar.delete(d.id); } });
        dados[k] = m; primeira[k] = true; ultimas[k] = [Date.now(), m.size, s.metadata.fromCache, s.metadata.hasPendingWrites]; montar(col); if (col === 'conversas') ouvirMsgs();
      }, e => { ultimas[k] = ['erro', e && e.code]; erroLeitura(e, col); }));
    });
    ouvintes.push(Fs.onSnapshot(Q(C('link_vistos'), W('para', '==', me)), s => { vistos = {}; s.forEach(d => { const v = d.data(); vistos[v.cid] = v.em; }); if (DB) desenhar(); }, () => { vistos = {}; }));
    // palavras proibidas do administrador, números da comunidade e quantas propostas enviei hoje
    ouvintes.push(Fs.onSnapshot(Fs.doc(fs, 'link_sus', me), s => { susMeu = s.exists(); }, () => { /* sem questionário */ }));
    if (admin) Fs.getDocs(Fs.collection(fs, 'link_uso')).then(s => { usoLista = s.docs.map(d => ({ id: d.id, n: d.data().n || 0 })); }, () => { usoLista = []; });
    if (admin) Fs.getDocs(Fs.collection(fs, 'link_sus')).then(s => { susLista = s.docs.map(d => d.data()); }, () => { susLista = []; });
    ouvintes.push(Fs.onSnapshot(Fs.doc(fs, 'link_config', 'desafio'), s => { DB.desafio = s.exists() ? s.data() : null; desenhar(); }, () => { /* sem desafio */ }));
    ouvintes.push(Fs.onSnapshot(Fs.doc(fs, 'link_config', 'flags'), s => { FLAGS = s.exists() ? s.data() : {}; desenhar(); }, () => { /* tudo ligado */ }));
    ouvintes.push(Fs.onSnapshot(Fs.doc(fs, 'link_config', 'filtro'), s => { PALAVRAS_EXTRA = s.exists() ? (s.data().palavras || []).map(normPalavra).filter(Boolean) : []; }, () => { /* sem lista extra */ }));
    ouvintes.push(Fs.onSnapshot(Fs.doc(fs, 'link_stats', 'geral'), s => { statsGeral = s.exists() ? s.data() : null; }, () => { statsGeral = null; }));
    // A cota lê-se por pergunta (uid == eu): ler o documento de hoje pelo nome era recusado enquanto ele não existia, e a leitura morria.
    ouvintes.push(Fs.onSnapshot(Q(C('link_cotas'), W('uid', '==', me)), s => { const dia = diaUTC(); let n = 0; s.forEach(d => { const v = d.data(); if (v.dia === dia) n = v.n || 0; }); cota = { dia, n }; }, () => { /* sem cota */ }));
    ouvintes.push(Fs.onSnapshot(Fs.doc(fs, 'link_anuncios', 'atual'), s => { anuncioAtual = s.exists() ? s.data() : null; if (DB) desenhar(); }, () => { anuncioAtual = null; }));
    ouvintes.push(Fs.onSnapshot(Fs.doc(fs, 'link_privado', me), s => { dados.privado = s.exists() ? s.data() : {}; primeira.privado = true; montar('privado'); }, e => erroLeitura(e, 'privado')));
  }
  /* 5.0: um só sino. Os avisos do Study (coleção «notifs»: do professor, da turma e de versões) também se leem aqui, em tempo real.
     Quais já foram lidos fica no aparelho, na mesma lista que o Study usa (x8-lidas): ler num sítio conta para os dois. */
  let notifsStudy = {};
  function ouvirStudy() {
    notifsStudy = {};
    [['todos', 'todos'], ['eu', user.uid]].forEach(([k, alvo]) => ouvintes.push(Fs.onSnapshot(Fs.query(Fs.collection(fs, 'notifs'), Fs.where('alvo', '==', alvo), Fs.limit(30)), s => { notifsStudy[k] = s.docs.map(d => { const v = d.data(); return { id: d.id, titulo: String(v.titulo || ''), texto: String(v.texto || ''), em: v.criadoEm && v.criadoEm.toMillis ? v.criadoEm.toMillis() : 0 }; }); if (DB) desenhar(); }, () => { notifsStudy[k] = []; })));
  }
  function ouvirMsgs() {
    const ids = new Set(DB.conversas.map(c => c.id));
    Object.keys(ouvMsgs).forEach(id => { if (!ids.has(id)) { ouvMsgs[id](); delete ouvMsgs[id]; delete dados['msgs#' + id]; } });
    ids.forEach(id => {
      // As mensagens desta conversa só contam depois da primeira leitura (até lá ficam as locais).
      // Uma conversa acabada de criar só é lida depois de o servidor a confirmar: antes disso, as regras recusam a leitura.
      if (ouvMsgs[id] || porConfirmar.has(id)) return;
      ouvMsgs[id] = Fs.onSnapshot(Fs.query(Fs.collection(fs, 'link_conversas', id, 'msgs'), Fs.orderBy('em'), Fs.limitToLast(poupanca() ? 60 : 300)), s => { const m = new Map(); s.forEach(d => m.set(d.id, d.data())); dados['msgs#' + id] = m; montar('msgs'); }, e => {
        // se a leitura falhar, tenta outra vez daqui a uns segundos (até 5 vezes por conversa)
        delete ouvMsgs[id]; tentativas[id] = (tentativas[id] || 0) + 1;
        if (tentativas[id] <= 5 && ativa) setTimeout(ouvirMsgs, 1500 * tentativas[id]); else erroLeitura(e, 'msgs');
      });
    });
  }
  // Volta a montar uma parte de DB a partir do que veio do servidor e atualiza a base de comparação.
  function montar(col) {
    if (!ativa || !DB) return;
    if (col === 'privado') {
      const p = dados.privado || {}, me = user.uid;
      DB.guardados[me] = { pedidos: (p.guardados && p.guardados.pedidos) || [], pessoas: (p.guardados && p.guardados.pessoas) || [] };
      DB.bloqueios[me] = p.bloqueios || []; DB.lidas[me] = p.lidas || {};
      DB.apagarEm = DB.apagarEm || {}; if (p.apagarEm) DB.apagarEm[me] = p.apagarEm; else delete DB.apagarEm[me];
      DB.seguidos = DB.seguidos || {}; DB.seguidos[me] = p.seguidos || [];
      reporCursoPrivado();
      base.set('link_privado/' + me, estavel(privado()));
    } else if (col === 'salamsgs') {
      const m = dados.salamsgs || new Map();
      [...base.keys()].forEach(k => { if (k.startsWith('link_salas/') && !m.has(k.split('/')[3])) base.delete(k); });
      DB.salamsgs = [...m.values()]; DB.salamsgs.forEach(x => base.set('link_salas/' + x.sala + '/msgs/' + x.id, estavel(x)));
    } else if (col === 'msgs') {
      DB.conversas.forEach(c => {
        const m = dados['msgs#' + c.id]; if (!m) return;
        [...base.keys()].forEach(k => { if (k.startsWith('link_conversas/' + c.id + '/msgs/') && !m.has(k.split('/')[3])) base.delete(k); });
        c.msgs = [...m.values()].sort((a, b) => a.em - b.em); c.msgs.forEach(x => base.set('link_conversas/' + c.id + '/msgs/' + x.id, estavel(x)));
      });
    } else {
      const m = new Map(); Object.keys(dados).forEach(k => { if (k.startsWith(col + '#')) dados[k].forEach((v, id) => m.set(id, v)); });
      [...base.keys()].forEach(k => { if (k.startsWith(COLS[col] + '/') && k.split('/').length === 2 && !m.has(k.split('/')[1])) base.delete(k); });
      m.forEach((v, id) => base.set(COLS[col] + '/' + id, estavel(v)));
      if (col === 'pessoas') { DB.pessoas = {}; m.forEach((v, id) => { DB.pessoas[id] = v; }); soComEstudo(); reporCursoPrivado(); }
      else if (col === 'conversas') {
        const ant = {}; DB.conversas.forEach(c => { ant[c.id] = c.msgs; });
        [...base.keys()].forEach(k => { const p = k.split('/'); if (p[0] === 'link_conversas' && p.length === 4 && !m.has(p[1])) base.delete(k); }); DB.conversas = [...m.values()].map(c => Object.assign({}, c, { msgs: ant[c.id] || [] })); }
      else DB[col] = [...m.values()];
      if (col === 'pedidos') DB.pedidos.sort((a, b) => b.criadoEm - a.criadoEm);
    }
    const pronto = Object.keys(primeira).every(k => primeira[k]);
    if (pronto && estado === 'carregar') { estado = 'dentro'; sincronizarIdentidade(); if (admin) carregarSuspensoes(); juntarBloqueios(); carregarRede(true); }
    // 9.0: conta quando o aviso chega a este aparelho, e não a hora a que foi escrito (pode vir atrasado, ou de um telemóvel com o relógio errado)
    if (col === 'avisos') { const novos = DB.avisos.filter(a => !avisosVistos.has(a.id)); novos.forEach(a => avisosVistos.add(a.id)); if (estado === 'dentro' && novos.some(a => a.alvo && ['post', 'ligacao', 'vaga', 'duvida', 'sessao'].includes(a.alvo.t))) carregarRede(true); }
    if (pronto) { clearTimeout(tempoDesenho); tempoDesenho = setTimeout(() => desenhar(), 60); }
  }
  /* A rede lê-se aos bocados, não em tempo real: ao entrar, ao abrir um ecrã da rede, quando chega um aviso
     da rede (comentário, ligação, candidatura) e de 90 em 90 segundos com a app à vista. Assim cada pessoa
     mantém poucas leituras abertas no servidor (com dezenas, o emulador deixava de entregar as outras). */
  const avisosVistos = new Set();
  let redeEm = 0, redeACarregar = false, redeRelogio = null, redeOutraVez = false;
  function fontesRede() {
    const me = user.uid, C = c => Fs.collection(fs, c), Q = (...a) => Fs.query(...a), W = Fs.where;
    return [
      ...((admin || moderador) ? [['posts', Q(C('link_posts'), Fs.limit(2000))], ['vagas', Q(C('link_vagas'), Fs.limit(500))]]
        : [['posts', Q(C('link_posts'), W('oculto', '==', false), Fs.limit(2000))], ['posts', Q(C('link_posts'), W('uid', '==', me))], ['vagas', Q(C('link_vagas'), W('oculto', '==', false), Fs.limit(500))], ['vagas', Q(C('link_vagas'), W('uid', '==', me))]]),
      ['comentarios', Q(C('link_comentarios'), Fs.limit(4000))],
      ['reacoes', Q(C('link_reacoes'), Fs.limit(8000))],
      ['ligacoes', Q(C('link_ligacoes'), W('uids', 'array-contains', me))],
      ...(r14 ? [] : [['ligacoes', Q(C('link_ligacoes'), W('estado', '==', 'aceite'), Fs.limit(5000))]]),
      ['validacoes', Q(C('link_validacoes'), Fs.limit(5000))],
      ['testemunhos', Q(C('link_testemunhos'), W('visivel', '==', true), Fs.limit(2000))],
      ['testemunhos', Q(C('link_testemunhos'), W('alvo', '==', me))],
      ['testemunhos', Q(C('link_testemunhos'), W('uid', '==', me))],
      ['visitas', Q(C('link_visitas'), W('alvo', '==', me), Fs.limit(300))],
      ['visitas', Q(C('link_visitas'), W('uid', '==', me), Fs.limit(500))],
      ['grupos', Q(C('link_grupos'), Fs.limit(500))],
      ['membros', Q(C('link_membros'), Fs.limit(8000))],
      ['candidaturas', Q(C('link_candidaturas'), W('uid', '==', me))],
      ['candidaturas', Q(C('link_candidaturas'), W('dono', '==', me))],
      // Estudo (0.14). Os ocultados pela moderação só chegam a quem escreveu e à moderação.
      ...((admin || moderador) ? [['duvidas', Q(C('link_duvidas'), Fs.limit(1500))], ['respostas', Q(C('link_respostas'), Fs.limit(5000))], ['sessoes', Q(C('link_sessoes'), Fs.limit(500))]]
        : [['duvidas', Q(C('link_duvidas'), W('oculto', '==', false), Fs.limit(1500))], ['duvidas', Q(C('link_duvidas'), W('uid', '==', me))],
          ['respostas', Q(C('link_respostas'), W('oculto', '==', false), Fs.limit(5000))], ['respostas', Q(C('link_respostas'), W('uid', '==', me))],
          ['sessoes', Q(C('link_sessoes'), W('oculto', '==', false), Fs.limit(500))], ['sessoes', Q(C('link_sessoes'), W('uid', '==', me))]]),
      ['votos', Q(C('link_votos'), Fs.limit(10000))],
      // 9.14: das sessões leem-se os lugares ocupados (sem nomes), as minhas inscrições e as das sessões que marquei. O resto vem em detalheSessoes.
      ...(r14 ? [['lugares', Q(C('link_lugares'), Fs.limit(5000))], ['sessoesonde', Q(C('link_sessoesonde'), W('uid', '==', me))],
        ...((admin || moderador) ? [['inscricoes', Q(C('link_inscricoes'), Fs.limit(5000))], ['sessoesonde', Q(C('link_sessoesonde'), Fs.limit(500))]] : [['inscricoes', Q(C('link_inscricoes'), W('uid', '==', me))], ['inscricoes', Q(C('link_inscricoes'), W('dono', '==', me))]])]
        : [['inscricoes', Q(C('link_inscricoes'), Fs.limit(5000))]])
    ];
  }
  // 9.14: o sítio de uma sessão e quem mais vai, para as sessões em que estou inscrito.
  async function lerDetalhe(sid) {
    const ins = await Fs.getDocs(Fs.query(Fs.collection(fs, 'link_inscricoes'), Fs.where('sessaoId', '==', sid), Fs.limit(60))), o = await Fs.getDoc(Fs.doc(fs, 'link_sessoesonde', sid));
    const l = ins.docs.map(d => ['inscricoes', d.id, d.data()]); if (o.exists()) l.push(['sessoesonde', sid, o.data()]); return l;
  }
  async function detalheSessoes(cols) {
    if (!r14 || admin || moderador) return;
    const de = c => Object.keys(dados).filter(k => k.startsWith(c + '#r')).flatMap(k => [...dados[k].values()]), ses = new Map(de('sessoes').map(s => [s.id, s])), I = new Map(), O = new Map();
    for (const sid of new Set(de('inscricoes').filter(i => i.uid === user.uid).map(i => i.sessaoId))) {
      const s = ses.get(sid); if (!s || s.quando + s.duracao * 60000 < Date.now() - 86400000) continue;
      try { (await lerDetalhe(sid)).forEach(([c, id, v]) => (c === 'inscricoes' ? I : O).set(id, v)); } catch (e) { console.warn('Pronex_Link: sessão', e && e.code); }
      if (!ativa || !user) return;
    }
    dados['inscricoes#det'] = I; dados['sessoesonde#det'] = O; cols.add('inscricoes').add('sessoesonde');
  }
  // Acabei de me inscrever: espera que o servidor confirme e mostra logo o sítio.
  async function sessaoDetalhe(sid) {
    const quem = user; for (let i = 0; i < 60 && (pendentes || ritmoTempo || avisoTempo); i++) await dorme(400);
    if (!r14 || !ativa || user !== quem) return;
    try {
      (await lerDetalhe(sid)).forEach(([c, id, v]) => { const k = c + '#det'; (dados[k] = dados[k] || new Map()).set(id, v); base.set(COLS[c] + '/' + id, estavel(v)); const n = DB[c].findIndex(x => x.id === id); if (n < 0) DB[c].push(v); else DB[c][n] = v; });
      redesenhar();
    } catch (e) { console.warn('Pronex_Link: sessão', e && e.code); }
  }
  let redeDepois = 0;
  function carregarRede(forcar) {
    if (!ativa || !user || estado !== 'dentro') return;
    if (redeACarregar && forcar) { redeOutraVez = true; return; }
    // 9.0: quem abre um ecrã logo a seguir a outro não fica com o que foi lido antes: volta-se a ler quando passarem os 5 segundos (antes esperava até 90)
    if (!forcar && (redeACarregar || Date.now() - redeEm < 5000)) { if (!redeDepois) redeDepois = setTimeout(() => { redeDepois = 0; if (document.visibilityState === 'visible') carregarRede(); }, Math.max(1500, 5050 - (Date.now() - redeEm))); return; }
    clearTimeout(redeDepois); redeDepois = 0;
    redeACarregar = true; redeEm = Date.now();
    let fs2 = []; const cols = new Set(), estPrimeiro = (!!NAV && ['conversas', 'inicio'].includes(NAV.v)) || (!!LIGACAO && ['mural', 'sala', 'conversa'].includes(LIGACAO.t));   // 9.13: em Mensagens e em Publicações, o que se vê logo lê-se primeiro
    // uma leitura de cada vez: com muitas ao mesmo tempo, o emulador deixava de entregar as leituras em tempo real
    (r14 ? Promise.resolve() : verRegras()).then(() => { fs2 = ativa && user ? fontesRede() : []; return estPrimeiro ? estCarregar() : null; }).then(() => fs2.reduce((ant, [col, q], i) => ant.then(() => Fs.getDocs(q).then(sn => { const m = new Map(); sn.forEach(d => m.set(d.id, d.data())); dados[col + '#r' + i] = m; cols.add(col); ultimas[col + '#r' + i] = [Date.now(), m.size, sn.metadata.fromCache, false]; }, e => { ultimas[col + '#r' + i] = ['erro', e && e.code]; console.warn('Pronex_Link: leitura de', col, e && e.code); })), Promise.resolve()))
      .then(() => detalheSessoes(cols)).then(() => { cols.forEach(montar); return ultimasSalas(); }).then(() => (estPrimeiro ? null : estCarregar()))
      .then(() => { redeACarregar = false; if (redeOutraVez) { redeOutraVez = false; setTimeout(() => carregarRede(true), 50); } if (cols.size) { clearTimeout(tempoDesenho); tempoDesenho = setTimeout(() => desenhar(), 60); } });
    if (!redeRelogio) { redeRelogio = setInterval(() => { if (document.visibilityState === 'visible') carregarRede(); }, 90000); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') carregarRede(); }); }
  }
  // Conversas de grupo: a última mensagem de cada sala (para a lista e o «por ler»), uma leitura de cada vez.
  const ultSala = {};
  function ultimasSalas() {
    return Loja.salas().filter(s => !s.canal).reduce((ant, s) => ant.then(() => Fs.getDocs(Fs.query(Fs.collection(fs, 'link_salas', s.id, 'msgs'), Fs.orderBy('em'), Fs.limitToLast(1)))
      .then(sn => { sn.forEach(d => { const v = d.data(); ultSala[s.id] = { em: v.em, uid: v.uid, texto: v.texto || (v.img ? 'Imagem' : '') }; }); }, e => console.warn('Pronex_Link: sala', e && e.code))), Promise.resolve());
  }
  // A sala aberta lê-se em tempo real (uma de cada vez, como as perguntas de um pedido).
  let salaAberta = '', salaParar = null;
  function verSala(sid) {
    if (!ativa || sid === salaAberta) return;
    if (salaParar) salaParar(); salaAberta = sid; dados.salamsgs = new Map(); primeira.salamsgs = true;
    if (canalDe(sid)) { salaParar = estVerCanal(sid); return; }
    salaParar = Fs.onSnapshot(Fs.query(Fs.collection(fs, 'link_salas', sid, 'msgs'), Fs.orderBy('em'), Fs.limitToLast(poupanca() ? 60 : 200)), s => {
      const m = new Map(); s.forEach(d => m.set(d.id, d.data())); dados.salamsgs = m; salaLida[sid] = true;
      const l = [...m.values()].sort((a, b) => b.em - a.em)[0]; if (l) ultSala[sid] = { em: l.em, uid: l.uid, texto: l.texto || (l.img ? 'Imagem' : '') };
      montar('salamsgs');
    }, e => { console.warn('Pronex_Link: sala', e && e.code); salaLida[sid] = true; desenhar(); });
  }
  const salaLida = {};
  /* ---------- 9.13 · o que nasceu em Estudar ----------
     As conversas abertas e as dos grupos de estudo (canais/…/msgs), os grupos (grupos/g_…), «Estudar juntos» (salas/…) e as publicações do Mural (posts/…)
     continuam guardadas onde sempre estiveram e com o mesmo formato: aqui só se leem e se escrevem como Estudar já fazia. Quem tiver uma versão antiga da app
     continua a vê-las e a responder. Ficam em DB.est, que `mudancas()` nunca compara nem grava. */
  const EST_VAZIO = () => ({ grupos: [], salas: [], msgs: {}, ult: {}, mural: [], coms: {}, perfis: {}, bloq: [] });
  const canalDe = sid => { const m = /^(ca|ge)~([A-Za-z0-9_]{1,40})$/.exec(String(sid || '')); return m ? m[2] : ''; };
  const horaDe = t => (t && t.toMillis ? t.toMillis() : Number(t) || 0);
  const redesenhar = () => { clearTimeout(tempoDesenho); tempoDesenho = setTimeout(() => desenhar(), 60); };
  // Quem tem conta em Estudar e ainda não abriu os Trabalhos entra nas conversas com o nome e a fotografia de lá. Este perfil só existe neste ecrã: não se grava.
  function soComEstudo() {
    if (!DB || DB.pessoas[user.uid] || !aceitou) return; const r = doRegisto(); if (!r) return;
    DB.pessoas[user.uid] = { uid: user.uid, nome: r.nome, tipo: 'aluno', curso: r.curso, bio: '', oferece: '', areas: [], niveis: {}, ferramentas: [], horas: '', foto: r.foto.length <= 60000 ? r.foto : '', cor: r.cor, disponivel: false, experiencias: [], criadoEm: 0, soEstudo: true };
  }
  function estOuvir() {
    const me = user.uid, q = Fs.query(Fs.collection(fs, 'grupos'), Fs.where('membros.' + me, '==', true), Fs.limit(60));
    ouvintes.push(Fs.onSnapshot(q, s => { if (!DB) return; DB.est.grupos = s.docs.map(d => Object.assign({ expulsos: {} }, d.data(), { id: d.id, ts: horaDe(d.data().ts) })).filter(g => !g.apagado); estPessoas(DB.est.grupos.flatMap(g => Object.keys(g.membros || {}))); redesenhar(); }, e => console.warn('Pronex_Link: grupos de estudo', e && e.code)));
    // quem bloqueei em Estudar também não aparece aqui
    Fs.getDoc(Fs.doc(fs, 'data', 'users', me, 'bloqueios')).then(d => { if (DB && d.exists()) { DB.est.bloq = (d.data().ids || []).slice(0, 200); estPessoas(DB.est.bloq); redesenhar(); } if (DB) { estBloqLido = true; juntarBloqueios(); } }, () => { /* sem lista */ });
  }
  /* 9.14: Estudar e Trabalhos tinham cada um a sua lista de bloqueios. Uma vez por aparelho juntam-se as duas (só se acrescenta: ninguém fica desbloqueado);
     daí em diante, bloquear ou desbloquear escreve nos dois sítios. */
  let estBloqLido = false;
  function juntarBloqueios() {
    if (!DB || !estBloqLido || !primeira.privado || estado !== 'dentro' || lerLocal('bloq1')) return;
    const me = user.uid, a = DB.bloqueios[me] || [], b = DB.est.bloq, u = [...new Set(a.concat(b))]; gravarLocal('bloq1', true);
    if (u.length > b.length) { DB.est.bloq = u.slice(0, 200); estBloquear(u).catch(() => gravarLocal('bloq1', null)); }
    if (u.length > a.length) { DB.bloqueios[me] = u.slice(0, 300); enviar(); }
  }
  // O nome e a fotografia de quem só tem conta em Estudar vêm do perfil de lá, uma vez por sessão.
  const estPedidos = new Set();
  function estPessoas(uids) {
    const l = [...new Set(uids)].filter(u => u && DB && !DB.pessoas[u] && !DB.est.perfis[u] && !estPedidos.has(u)).slice(0, 60); if (!l.length) return;
    l.forEach(u => estPedidos.add(u));
    Promise.all(l.map(u => Fs.getDoc(Fs.doc(fs, 'perfis', u)).then(d => { if (!DB) return; const v = d.exists() ? d.data() : {}, n = k => Math.max(0, parseInt(v[k], 10) || 0);
      DB.est.perfis[u] = { nome: String(v.nick || '').trim().slice(0, 40), foto: typeof v.foto === 'string' ? v.foto : '', cor: Number.isInteger(v.cor) ? v.cor : 5, curso: String(v.curso || '').slice(0, 60), escola: String(v.escola || '').slice(0, 80), bio: String(v.bio || '').slice(0, 300), nivel: n('nivel') || 1, streak: n('streak'), xp: n('xp'), total: n('total') }; }, () => { estPedidos.delete(u); }))).then(() => { if (DB) redesenhar(); });
  }
  const msgEst = d => { const v = d.data(); return { id: d.id, uid: String(v.uid || ''), texto: String(v.text || ''), img: typeof v.img === 'string' ? v.img : '', em: horaDe(v.ts), oculto: v.oculto === true }; };
  const ultEst = (c, m) => { if (m) DB.est.ult[c] = { em: m.em, uid: m.uid, texto: m.texto || (m.img ? 'Imagem' : '') }; };
  // A conversa aberta lê-se em tempo real; num grupo de estudo, também a sala de «Estudar juntos».
  function estVerCanal(sid) {
    const c = canalDe(sid), max = poupanca() ? 40 : 120;
    const p1 = Fs.onSnapshot(Fs.query(Fs.collection(fs, 'canais', c, 'msgs'), Fs.orderBy('ts', 'desc'), Fs.limit(max)), s => {
      if (!DB) return; const l = s.docs.map(msgEst).reverse(); DB.est.msgs[c] = l; verOcultos(l, m => 'canais/' + c + '/msgs/' + m.id); salaLida[sid] = true; ultEst(c, l[l.length - 1]); if (!l.length) delete DB.est.ult[c]; estPessoas(l.map(m => m.uid)); redesenhar();
    }, e => { console.warn('Pronex_Link: conversa', e && e.code); salaLida[sid] = true; redesenhar(); });
    const p2 = /^g_/.test(c) ? Fs.onSnapshot(Fs.query(Fs.collection(fs, 'salas'), Fs.where('grupo', '==', c), Fs.limit(10)), s => {
      if (!DB) return; DB.est.salas = DB.est.salas.filter(x => x.grupo !== c).concat(s.docs.map(d => Object.assign({}, d.data(), { id: d.id, ts: horaDe(d.data().ts) }))); estPessoas(DB.est.salas.flatMap(x => Object.keys(x.membros || {}))); redesenhar();
    }, () => { /* sem salas abertas */ }) : null;
    return () => { p1(); if (p2) p2(); };
  }
  // O Mural e a última mensagem de cada conversa: com a mesma cadência do resto da rede, uma leitura de cada vez.
  const MURAL_N = () => (poupanca() ? 15 : 40);
  let estMuralN = 0, estMuralEm = 0, estPrimeira = true; const estComs = new Set();
  function estCarregar() {
    if (!ativa || !DB) return; const quem = user, naLista = estPrimeira || (NAV && NAV.v === 'conversas'), noFeed = estPrimeira || (NAV && ['inicio', 'perfil', 'freelancers'].includes(NAV.v)); estPrimeira = false;
    const canais = Loja.salas().filter(s => s.canal && (s.tipo === 'ge' || naLista)).map(s => s.canal), sim = () => ativa && DB && user === quem;
    return canais.reduce((ant, c) => ant.then(() => sim() && Fs.getDocs(Fs.query(Fs.collection(fs, 'canais', c, 'msgs'), Fs.orderBy('ts', 'desc'), Fs.limit(1))).then(sn => { if (sim()) sn.docs.map(msgEst).forEach(m => { ultEst(c, m); estPessoas([m.uid]); }); }, e => console.warn('Pronex_Link: conversa', e && e.code))), Promise.resolve())
      .then(() => sim() && noFeed ? estLerMural() : null);
  }
  const postEst = d => { const v = d.data(); return { id: d.id, uid: String(v.uid || ''), texto: String(v.text || ''), img: typeof v.img === 'string' ? v.img : '', em: horaDe(v.ts), likes: v.likes || {}, reac: v.reac || {}, tipo: v.tipo === 'pergunta' ? 'pergunta' : 'post', pin: v.pin === true, melhor: String(v.melhor || ''), oculto: v.oculto === true }; };
  // Estas publicações podem trazer imagens grandes: lê-se a lista toda de dez em dez minutos e, pelo meio, só as mais recentes.
  function estLerMural(mais) {
    if (!estMuralN || mais) estMuralN += MURAL_N(); const quem = user, sim = () => ativa && DB && user === quem, so = !mais && DB.est.mural.length > 10 && Date.now() - estMuralEm < 600000 ? 10 : 0;
    return Fs.getDocs(Fs.query(Fs.collection(fs, 'posts'), Fs.orderBy('ts', 'desc'), Fs.limit(so || estMuralN))).then(sn => {
      if (!sim()) return; const novos = sn.docs.map(postEst);
      if (so) { const fim = novos.length ? novos[novos.length - 1].em : 0; DB.est.mural = novos.concat(DB.est.mural.filter(p => p.em < fim)); }
      else { DB.est.mural = novos; estMuralEm = Date.now(); DB.est.muralTodo = sn.docs.length < estMuralN; }
      estPessoas(DB.est.mural.map(p => p.uid)); verOcultos(DB.est.mural, p => 'posts/' + p.id);
      // uma ligação para uma publicação mais antiga do que as que se leem
      const lig = LIGACAO && LIGACAO.t === 'mural' && !DB.est.mural.some(p => p.id === LIGACAO.id) ? LIGACAO.id : '';
      return (lig ? Fs.getDoc(Fs.doc(fs, 'posts', lig)).then(d => { if (sim() && d.exists()) { DB.est.mural.push(postEst(d)); estPessoas([d.data().uid]); } }, () => { /* foi apagada */ }) : Promise.resolve()).then(() => sim() && DB.est.mural.filter(p => !estComs.has(p.id)).reduce((ant, p) => ant.then(() => sim() && estLerComs(p.id)), Promise.resolve()));
    }, e => console.warn('Pronex_Link: mural', e && e.code)).then(() => { if (sim()) redesenhar(); });
  }
  function estLerComs(id) {
    estComs.add(id);
    return Fs.getDocs(Fs.query(Fs.collection(fs, 'posts', id, 'coments'), Fs.orderBy('ts', 'asc'), Fs.limit(60))).then(sn => { if (!DB) return; DB.est.coms[id] = sn.docs.map(msgEst); verOcultos(DB.est.coms[id], c => 'posts/' + id + '/coments/' + c.id); estPessoas(DB.est.coms[id].map(c => c.uid)); }, () => { estComs.delete(id); });
  }
  /* Escritas. `estNovo` cria um documento com o carimbo de ritmo (como o addRitmo de Estudar) e passa pela fila do aparelho: se a app fechar antes de o servidor confirmar, segue
     quando voltar a abrir. Com `hora`, o campo `ts` leva a hora do servidor (as regras dos grupos e das salas exigem-na) e não vai para a fila: a pessoa espera pela resposta. */
  let estVez = Promise.resolve(); const dorme = ms => new Promise(r => setTimeout(r, ms));
  function naVez(campo) { const p = estVez.then(async () => { const falta = ritmoEm[campo] + RITMO_S[campo] * 1000 + 600 - Date.now(); if (falta > 0) { if (falta > 1500) toast('Vai ser enviado daqui a ' + Math.ceil(falta / 1000) + ' s: o servidor aceita um envio de cada vez.'); await dorme(falta); } ritmoEm[campo] = Date.now(); }); estVez = p.catch(() => {}); return p; }
  const estId = caminho => Fs.doc(Fs.collection(fs, caminho)).id;
  async function estNovo(k, v, campo, hora) {
    const quem = user, fid = hora ? '' : filaPor([{ k, v }], { [campo]: true }, 0); pendentes++; pintarGravacao(pendentes);
    const enviar1 = () => { const b = Fs.writeBatch(fs); b.set(Fs.doc(fs, k), hora ? Object.assign({}, v, { ts: Fs.serverTimestamp() }) : v); b.set(Fs.doc(fs, 'utilizadores', quem.uid), { [campo]: Fs.serverTimestamp() }, { merge: true }); return b.commit(); };
    try {
      await naVez(campo); if (!ativa || user !== quem) return;   // saiu da conta: fica na fila do aparelho
      try { await enviar1(); } catch (e) { if (!(e && e.code === 'permission-denied') || susp) throw e; await dorme(11000); if (!ativa || user !== quem) return; await enviar1(); }   // uma recusa por ritmo resolve-se com uma segunda tentativa
      if (fid) filaTirar(fid);
    } catch (e) { if (fid && e && e.code === 'permission-denied') filaMarcar(fid, 'recusado'); throw e; }
    finally { pendentes = Math.max(0, pendentes - 1); pintarGravacao(pendentes); }
  }
  /* ---------- moderar o que nasceu em Estudar (9.14) ----------
     As denúncias de Estudar leem-se ao abrir a moderação (o administrador e, com as regras novas, os moderadores). De cada coisa denunciada vai-se buscar
     como está agora; quando está escondida, o texto guardado à parte (ocultos/). */
  const podeModerarEst = () => admin || (moderador && r14), chaveOculto = k => k.split('/').join('~');
  let denEst = null, denALer = false; const denAlvos = new Map(), ocultosLidos = new Map();
  async function estOculto(k) {
    if (!ocultosLidos.has(k)) ocultosLidos.set(k, Fs.getDoc(Fs.doc(fs, 'ocultos', chaveOculto(k))).then(d => (d.exists() ? { texto: String(d.data().text || ''), img: String(d.data().img || '') } : null), () => null));
    return ocultosLidos.get(k);
  }
  // O que a moderação escondeu chega sem texto. A quem escreveu (e à moderação) mostra-se o que lá estava.
  function verOcultos(l, caminho) {
    const vazios = l.filter(x => x.oculto && !x.texto && !x.img && (x.uid === user.uid || podeModerarEst())); if (!r14 || !vazios.length) return;
    Promise.all(vazios.map(x => estOculto(caminho(x)).then(o => { if (o) { x.texto = o.texto; x.img = o.img; } return !!o; }))).then(r => { if (DB && r.some(Boolean)) redesenhar(); });
  }
  async function estLerDenuncias() {
    if (denALer || !podeModerarEst()) return; denALer = true;
    try {
      const sn = await Fs.getDocs(Fs.query(Fs.collection(fs, 'denuncias'), Fs.orderBy('ts', 'desc'), Fs.limit(300))), l = sn.docs.map(d => Object.assign({}, d.data(), { id: d.id, ts: horaDe(d.data().ts) }));
      denAlvos.clear(); ocultosLidos.clear();
      for (const k of new Set(l.map(Loja.caminhoDen).filter(k => k && !k.startsWith('perfis/')))) {
        const d = await Fs.getDoc(Fs.doc(fs, k)).catch(() => null), v = d && d.exists() ? d.data() : null; if (!DB) return;
        const a = { existe: !!v, oculto: !!v && v.oculto === true, texto: v ? String(v.text || '') : '', img: v && typeof v.img === 'string' ? v.img : '', temImg: !!v && 'img' in v };
        if (a.oculto && !a.texto && !a.img) { const o = await estOculto(k); if (o) Object.assign(a, o, { guardado: true }); }
        denAlvos.set(k, a);
      }
      denEst = l; estPessoas(l.flatMap(d => [d.autor, d.by]));
    } catch (e) { denEst = denEst || []; console.warn('Pronex_Link: denúncias de Estudar', e && e.code); }
    finally { denALer = false; }
    if (DB) redesenhar();
  }
  // Manter volta a mostrar (com o texto que lá estava); apagar tira de vez. As denúncias sobre isso ficam tratadas.
  async function estModerar(g, acao) {
    const a = denAlvos.get(g.k);
    if (a && a.existe) {
      if (acao === 'apagar') await estApagar(g.k);
      else if (a.oculto) {
        const o = { oculto: false, revisto: true };
        try { await estMudar(g.k, a.guardado ? Object.assign({ text: a.texto }, a.temImg ? { img: a.img } : {}, o) : o); } catch (e) { if (!a.guardado) throw e; await estMudar(g.k, o); }   // se o servidor não aceitar o texto, a tarefa automática repõe-no
      } else await estMudar(g.k, { oculto: false, revisto: true });
    }
    for (let i = 0; i < g.ids.length; i += 400) { const b = Fs.writeBatch(fs); g.ids.slice(i, i + 400).forEach(id => b.delete(Fs.doc(fs, 'denuncias', id))); await b.commit(); }
    denEst = (denEst || []).filter(d => !g.ids.includes(d.id));
  }
  const provas = id => Fs.getDoc(Fs.doc(fs, 'link_provas', id)).then(d => (d.exists() ? d.data().msgs || [] : []), () => []);
  // `undefined` num campo quer dizer apagá-lo
  const estMudar = (k, o) => Fs.updateDoc(Fs.doc(fs, k), Object.fromEntries(Object.entries(o).map(([c, v]) => [c, v === undefined ? Fs.deleteField() : v])));
  const estApagar = k => Fs.deleteDoc(Fs.doc(fs, k));
  const estLer = k => Fs.getDoc(Fs.doc(fs, k)).then(d => (d.exists() ? d.data() : null));
  const estPorque = e => { const c = (e && e.code) || ''; return susp ? 'A tua conta está suspensa.' : c.includes('unavailable') || navigator.onLine === false ? 'Sem ligação à internet. Tenta outra vez quando a tiveres.' : c.includes('permission') ? 'O servidor não aceitou. Espera uns segundos e tenta outra vez.' : 'Não foi possível. Tenta outra vez.'; };
  const estBloquear = ids => Fs.setDoc(Fs.doc(fs, 'data', 'users', user.uid, 'bloqueios'), { ids: ids.slice(0, 200), upd: Fs.serverTimestamp() });
  function erroLeitura(e, col) { console.warn('Pronex_Link: leitura de', col, e && e.code); if (e && e.code === 'permission-denied' && col !== 'denuncias') toast('A tua conta não tem acesso a esta parte da app. Confirma o email e aceita os termos no Study.'); }
  function parar() { clearInterval(redeRelogio); redeRelogio = null; clearTimeout(redeDepois); redeDepois = 0; avisosVistos.clear(); redeEm = 0; if (pergParar) { pergParar(); pergParar = null; pergPedido = ''; } if (salaParar) { salaParar(); salaParar = null; salaAberta = ''; } estPedidos.clear(); estComs.clear(); estPrimeira = true; estBloqLido = false; denEst = null; denAlvos.clear(); ocultosLidos.clear(); estMuralN = 0; estMuralEm = 0; vistos = {}; ouvintes.forEach(f => f()); ouvintes = []; Object.values(ouvMsgs).forEach(f => f()); ouvMsgs = {}; tentativas = {}; porConfirmar = new Set(); }

  /* ---------- escrever ---------- */
  function privado() { const me = user.uid, a = (DB.apagarEm || {})[me]; return Object.assign({ guardados: DB.guardados[me] || { pedidos: [], pessoas: [] }, bloqueios: DB.bloqueios[me] || [], lidas: DB.lidas[me] || {}, seguidos: (DB.seguidos || {})[me] || [] }, a ? { apagarEm: a } : {}, cursoPrivadoDe(me) ? { curso: cursoPrivadoDe(me) } : {}); }
  function cursoPrivadoDe(me) { const p = DB.pessoas[me]; return p && p.cursoPrivado && p.curso ? String(p.curso).slice(0, 60) : ''; }
  // repõe no meu perfil (só neste dispositivo) o curso privado guardado em link_privado
  function reporCursoPrivado() { const me = user.uid, p = DB.pessoas[me], c = (dados.privado || {}).curso; if (p && p.cursoPrivado && c && !p.curso) p.curso = c; }
  // Lista o que mudou em DB desde a última leitura do servidor.
  function mudancas() {
    const atual = new Map(), out = [];
    // 0.21: o curso privado não vai para o perfil público; fica em link_privado (só a própria pessoa o lê)
    Object.values(DB.pessoas).filter(p => !p.soEstudo).forEach(p => atual.set('link_pessoas/' + p.uid, p.uid === user.uid && p.cursoPrivado ? Object.assign({}, p, { curso: '' }) : p));
    ['pedidos', 'propostas', 'perguntas', 'recs', 'avisos', 'denuncias', 'pecas', ...REDE_COLS].forEach(col => DB[col].forEach(x => atual.set(COLS[col] + '/' + x.id, x)));
    (DB.salamsgs || []).forEach(m => atual.set('link_salas/' + m.sala + '/msgs/' + m.id, m));
    DB.conversas.forEach(c => { atual.set('link_conversas/' + c.id, semMsgs(c)); (c.msgs || []).forEach(m => atual.set('link_conversas/' + c.id + '/msgs/' + m.id, m)); });
    atual.set('link_privado/' + user.uid, privado());
    atual.forEach((v, k) => { const j = estavel(v); if (base.get(k) !== j) out.push({ k, v, j }); });
    base.forEach((j, k) => { if (!atual.has(k)) out.push({ k, apagar: true }); });
    return out;
  }
  // Grava as mudanças. Devolve true, ou o texto de um erro que se percebe antes de enviar (documento grande de mais).
  let susMeu = false, susLista = null, usoLista = null;
  const ultimas = {}; // diagnóstico: quando chegou a última leitura de cada fonte
  let ultimoAvisoEm = 0, avisoTempo = 0;
  // 0.21.1: o mesmo para publicações (10 s) e mensagens (3 s). Desde 25-11 o servidor já não tem período de transição:
  // sem esta espera, a primeira publicação de uma conta acabada de criar era recusada e só passava ao reenviar.
  const ritmoEm = { ultimoPost: 0, ultimaMsg: 0 }, RITMO_S = { ultimoPost: 10, ultimaMsg: 3 };
  let ritmoTempo = 0;
  const retentados = new Set(); // lotes recusados que já voltaram a ser enviados uma vez
  let pendentes = 0; // lotes enviados à espera da confirmação do servidor (sem internet, ficam à espera)
  function enviar() {
    if (!ativa) return 'Sem ligação à conta.';
    // tema, texto, rascunho e guia ficam só neste dispositivo
    gravarLocal('tema', DB.tema); gravarLocal('texto', DB.texto); gravarLocal('rascunho', DB.rascunhos[user.uid] || null); if (DB.guia[user.uid]) gravarLocal('guia', true);
    const ms = mudancas();
    if (!ms.length) return true;
    const grande = ms.find(m => !m.apagar && m.j.length > 900000);
    if (grande) return 'Isto ficou grande de mais para guardar. Usa imagens mais pequenas ou tira algumas.';
    // Carimbos de ritmo (como a Pronex_Study): publicações novas e mensagens próprias levam a hora do servidor
    // em utilizadores/{uid}; as regras só aceitam se a anterior foi há tempo suficiente.
    const carimbos = {};
    ms.forEach(m => { if (m.apagar || base.has(m.k)) return; const p = m.k.split('/');
      if ((p[0] === 'link_pedidos' || p[0] === 'link_perguntas' || p[0] === 'link_denuncias' || (p[0] === 'link_propostas' && m.v.origem === 'proposta')) && p.length === 2) carimbos.ultimoPost = true;
      if (p[0] === 'link_conversas' && p.length === 4 && m.v.uid === user.uid) carimbos.ultimaMsg = true;
      if (p[0] === 'link_avisos' && p.length === 2) carimbos.ultimoAviso = true;
      if (['link_posts', 'link_grupos', 'link_vagas', 'link_candidaturas', 'link_duvidas', 'link_sessoes', 'link_ligacoes'].includes(p[0])) carimbos.ultimoPost = true;   // 0.21: pedidos de ligação também
      if (p[0] === 'link_comentarios' || (p[0] === 'link_respostas' && m.v.uid === user.uid) || (p[0] === 'link_salas' && p.length === 4)) carimbos.ultimaMsg = true; });
    // Avisos têm ritmo de 2 s no servidor: se o anterior foi há menos, espera o que falta e envia (em vez de falhar).
    { const falta = Math.max(0, ...Object.keys(RITMO_S).filter(k => carimbos[k]).map(k => ritmoEm[k] + RITMO_S[k] * 1000 + 600 - Date.now()));
      if (falta > 0) { if (falta > 1500 && !ritmoTempo) toast('Vai ser enviado daqui a ' + Math.ceil(falta / 1000) + ' s: o servidor aceita um envio de cada vez.'); clearTimeout(ritmoTempo); ritmoTempo = setTimeout(() => { ritmoTempo = 0; enviar(); }, falta); pintarGravacao(pendentes + 1); return true; }
      Object.keys(RITMO_S).forEach(k => { if (carimbos[k]) ritmoEm[k] = Date.now(); }); }
    if (carimbos.ultimoAviso) { const falta = ultimoAvisoEm + 2100 - Date.now(); if (falta > 0) { clearTimeout(avisoTempo); avisoTempo = setTimeout(() => { avisoTempo = 0; enviar(); }, falta); pintarGravacao(pendentes + 1); return true; } ultimoAvisoEm = Date.now(); }
    const propostasNovas = ms.filter(m => !m.apagar && !base.has(m.k) && m.k.startsWith('link_propostas/') && m.v.origem === 'proposta' && m.v.uid === user.uid).length;
    const lotes = []; for (let i = 0; i < ms.length; i += 450) lotes.push(ms.slice(i, i + 450));
    pendentes += lotes.length; pintarGravacao(pendentes);
    lotes.forEach((l, i) => {
      const fid = filaPor(l, i === 0 ? carimbos : {}, i === 0 ? propostasNovas : 0);   // 0.24: fica no aparelho até o servidor confirmar
      const b = Fs.writeBatch(fs);
      if (i === 0 && Object.keys(carimbos).length) { const c = {}; Object.keys(carimbos).forEach(k => { c[k] = Fs.serverTimestamp(); }); b.set(Fs.doc(fs, 'utilizadores', user.uid), c, { merge: true }); }
      // limite diário de propostas: o servidor conta-as em link_cotas/{uid}_{dia}. O número vai escrito (não `increment`):
      // no emulador, ler a cota nas regras no mesmo lote de um `increment` falhava («Service call error») na 2.ª proposta do dia.
      if (i === 0 && propostasNovas) { const dia = diaUTC(); const n = (cota.dia === dia ? cota.n : 0) + propostasNovas; b.set(Fs.doc(fs, 'link_cotas', user.uid + '_' + dia), { uid: user.uid, dia, n, em: Fs.serverTimestamp() }, { merge: true }); cota = { dia, n }; }   // 0.19: `em` prova às regras que a cota subiu neste lote
      l.forEach(m => {
        const ref = Fs.doc(fs, m.k);
        if (m.apagar) { b.delete(ref); base.delete(m.k); return; }
        // 0.21: um documento que já existe grava só os campos que mudaram. Antes ia o documento inteiro: se a outra pessoa
        // tinha mudado o mesmo pedido há segundos (tarefas, acordo...), as regras recusavam e perdia-se, por exemplo, uma entrega.
        // link_privado fica com set: a base tem-no mesmo quando ainda não existe no servidor (e um update daria «not-found»).
        const ant = m.k.startsWith('link_privado/') ? null : base.get(m.k); let up = null;
        if (ant) try { const o = JSON.parse(ant), n = limpo(m.v); up = {}; new Set([...Object.keys(o), ...Object.keys(n)]).forEach(k => { if (!(k in n)) up[k] = Fs.deleteField(); else if (estavel(n[k]) !== estavel(o[k])) up[k] = n[k]; }); } catch (e) { up = null; }
        if (up && Object.keys(up).length) b.update(ref, up); else b.set(ref, limpo(m.v));
        base.set(m.k, m.j);
      });
      b.commit().then(() => { filaTirar(fid); pendentes = Math.max(0, pendentes - 1); pintarGravacao(pendentes); }, e => { pendentes = Math.max(0, pendentes - 1); pintarGravacao(pendentes, true); throw e; }).catch(e => {
        console.warn('Pronex_Link: escrita recusada', e && e.code, l.map(m => m.k), window.PRONEX_EMULADOR && e && e.message ? e.message.replace(/\s+/g, " ").slice(0, 3000) : '');
        // Recusa por ritmo (o carimbo do servidor ainda não tinha passado, por exemplo com o relógio do servidor adiantado):
        // tenta outra vez uma só vez, passados 11 s, em vez de perder o que a pessoa escreveu.
        const chave = l.map(m => m.k).join('|');
        if (e && e.code === 'permission-denied' && Object.keys(carimbos).length && !susp && !l.some(m => m.apagar) && !retentados.has(chave)) {
          retentados.add(chave); l.forEach(m => base.delete(m.k)); pintarGravacao(pendentes + 1);
          // 0.19: volta a enviar ESTE lote tal como estava. Antes chamava-se enviar(), que só manda o que ainda está em DB:
          // se entretanto o servidor tivesse reposto a lista (sem a proposta recusada), a proposta perdia-se e só seguia o aviso.
          // A cota do dia é lida ao servidor nesse momento, para o número ir certo mesmo depois de uma recusa.
          // Vai sem o carimbo `em`, no formato anterior: é o que as regras publicadas antes da 0.19 aceitam.
          setTimeout(async () => {
            setTimeout(() => retentados.delete(chave), 60000);
            if (!ativa || !user) return;   // entretanto saiu da conta
            try {
              const b2 = Fs.writeBatch(fs);
              if (i === 0) { const c2 = {}; Object.keys(carimbos).forEach(k => { c2[k] = Fs.serverTimestamp(); }); b2.set(Fs.doc(fs, 'utilizadores', user.uid), c2, { merge: true }); }
              if (i === 0 && propostasNovas) {
                const dia = diaUTC(), ref = Fs.doc(fs, 'link_cotas', user.uid + '_' + dia), atual = await Fs.getDoc(ref);
                const n = (atual.exists() ? Number(atual.data().n) || 0 : 0) + propostasNovas;
                b2.set(ref, { uid: user.uid, dia, n }, { merge: true }); cota = { dia, n };
              }
              l.forEach(m => b2.set(Fs.doc(fs, m.k), limpo(m.v)));
              await b2.commit(); filaTirar(fid); pintarGravacao(pendentes); l.forEach(m => base.set(m.k, m.j));   // 9.14: já está no servidor. Sem isto, um aviso enviado à segunda ia outra vez no envio seguinte, e esse era recusado
              console.info('Pronex_Link: reenvio aceite', l.map(m => m.k).join('|'));   // os ensaios tiram da lista de problemas a recusa que se resolveu
            } catch (e2) {
              /* 9.14: quando a outra pessoa me bloqueou, o servidor recusa os avisos e as mensagens automáticas para ela. O trabalho tem de poder andar na mesma:
                 volta a enviar só a mudança do trabalho, sem esses avisos. */
              const extra = m => !m.apagar && (m.k.startsWith('link_avisos/') || (/^link_conversas\/[^/]+\/msgs\//.test(m.k) && m.v.uid === '')), resto = l.filter(m => !extra(m));
              if (e2 && e2.code === 'permission-denied' && resto.length < l.length && resto.some(m => m.k.startsWith('link_pedidos/'))) try {
                const b3 = Fs.writeBatch(fs), c3 = {}; Object.keys(carimbos).filter(k => k !== 'ultimoAviso').forEach(k => { c3[k] = Fs.serverTimestamp(); });
                if (Object.keys(c3).length) b3.set(Fs.doc(fs, 'utilizadores', user.uid), c3, { merge: true });
                resto.forEach(m => b3.set(Fs.doc(fs, m.k), limpo(m.v)));
                await b3.commit(); filaTirar(fid); pintarGravacao(pendentes); resto.forEach(m => base.set(m.k, m.j)); ['avisos', 'msgs'].forEach(montar); desenhar();
                console.info('Pronex_Link: reenvio aceite', l.map(m => m.k).join('|'));
                // os avisos para as outras pessoas da equipa seguem um a um; o de quem me bloqueou fica por aqui
                for (const m of l.filter(extra)) { await dorme(2300); if (!ativa || !user) return; const b4 = Fs.writeBatch(fs); if (m.k.startsWith('link_avisos/')) b4.set(Fs.doc(fs, 'utilizadores', user.uid), { ultimoAviso: Fs.serverTimestamp() }, { merge: true }); b4.set(Fs.doc(fs, m.k), limpo(m.v)); await b4.commit().catch(() => { /* recusado */ }); }
                return;
              } catch (e3) { /* segue como recusado */ }
              console.warn('Pronex_Link: segunda tentativa recusada', e2 && e2.code, l.map(m => m.k), window.PRONEX_EMULADOR && e2 && e2.message ? e2.message.replace(/\s+/g, " ").slice(0, 3000) : '');
              filaMarcar(fid, 'recusado'); pintarGravacao(pendentes, true); toast('Não foi possível enviar. Espera uns segundos e tenta outra vez.');
              const cols2 = new Set(l.map(m => { const q = m.k.split('/'); return q[0] === 'link_privado' ? 'privado' : q[0] === 'link_salas' ? 'salamsgs' : q.length === 4 ? 'msgs' : Object.keys(COLS).find(k => COLS[k] === q[0]); }).filter(Boolean));
              cols2.forEach(montar);
            }
          }, 11000); return;
        }
        toast(e && e.code === 'permission-denied' ? (susp ? 'A tua conta está suspensa.' : Object.keys(carimbos).length ? 'Não foi possível enviar. Espera uns segundos e tenta outra vez.' : 'Esta alteração não foi aceite. Atualiza a página e tenta outra vez.') : 'Sem ligação: a alteração ficou guardada neste aparelho e segue quando a ligação voltar.');
        // 0.24: recusado pelo servidor fica na fila marcado; falha de rede fica na fila para seguir quando a app voltar a abrir
        if (e && e.code === 'permission-denied') filaMarcar(fid, 'recusado');
        // o servidor volta a mandar o estado verdadeiro; as próximas leituras repõem DB
        l.forEach(m => base.delete(m.k));
        const cols = new Set(l.map(m => { const p = m.k.split('/'); return p[0] === 'link_privado' ? 'privado' : p[0] === 'link_salas' ? 'salamsgs' : p.length === 4 ? 'msgs' : Object.keys(COLS).find(k => COLS[k] === p[0]); }).filter(Boolean));
        cols.forEach(montar);
      });
    });
    return true;
  }

  /* ---------- ações próprias da conta ---------- */
  function msgErro(e) {
    const c = (e && e.code) || '';
    if (c.includes('popup-closed') || c.includes('cancelled-popup')) return 'Fechaste a janela do Google antes de entrar.';
    if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found') || c.includes('invalid-email')) return 'O email ou a palavra-passe não estão certos.';
    if (c.includes('too-many-requests')) return 'Demasiadas tentativas. Espera uns minutos e tenta outra vez.';
    if (c.includes('network')) return 'Sem ligação à internet.';
    return 'Não foi possível entrar (' + (c || 'erro') + ').';
  }
  async function entrarGoogle() {
    const p = new Au.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    const instalada = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
    // 0.15.1: dentro da app PRONEX (app/, esta app numa moldura do mesmo site) a página do Google não abre na moldura;
    // em vez de redirecionar, abre-se a Pronex_Link no ecrã inteiro para entrar aí.
    let moldura = true; try { moldura = window.top !== window.self; } catch (e) {}
    const redirecionar = () => { if (moldura) { window.top.location.href = location.href; return; } return Au.signInWithRedirect(auth, p); };
    try { if (instalada) await redirecionar(); else await Au.signInWithPopup(auth, p); }
    catch (e) { if (e && e.code === 'auth/popup-blocked') return redirecionar(); throw e; }
  }
  const entrarEmail = (email, pass) => Au.signInWithEmailAndPassword(auth, String(email).trim(), pass);
  const recuperar = email => Au.sendPasswordResetEmail(auth, String(email).trim());
  const enviarConfirmacao = () => Au.sendEmailVerification(auth.currentUser);
  async function jaConfirmei() { await auth.currentUser.reload(); await auth.currentUser.getIdToken(true); await entrou(auth.currentUser); return auth.currentUser.emailVerified; }
  async function sair() { parar(); ativa = false; DB = null; await Au.signOut(auth); }
  // Primeira entrada: aceita os termos (se ainda não aceitou na Pronex_Study) e cria o perfil.
  async function criarPerfil(d) {
    const cref = Fs.doc(fs, 'consent', user.uid);
    let c = null; try { const s = await Fs.getDoc(cref); c = s.exists() ? s.data() : null; } catch (e) { c = null; }
    if (!c || c.idade13 !== true) await Fs.setDoc(cref, { versao: 'link-1', aceitouEm: Fs.serverTimestamp(), idade13: true, termos: true });
    if (d.tipo === 'professor' && !professor) {
      try { await Fs.setDoc(Fs.doc(fs, 'link_pedidosprof', user.uid), { uid: user.uid, email: String(user.email || '').toLowerCase(), nome: String(d.nome || '').trim().slice(0, 40), disciplina: String(d.curso || '').trim().slice(0, 60), em: Date.now() }); }
      catch (e) { return { erro: 'Para entrares como professor, o administrador tem de confirmar o teu email. Por agora entra como aluno.' }; }
      return { erro: 'Pedimos ao administrador para confirmar que és professor. Por agora entra como aluno; quando for confirmado, passas a professor em Perfil → Conta.' };
    }
    // o nome é o da Pronex_Study quando lá existe (as regras exigem-no)
    if (perfilStudy && typeof perfilStudy.nick === 'string' && /^[^ ].{0,38}[^ ]$/.test(perfilStudy.nick)) d.nome = perfilStudy.nick;
    if (perfilStudy) { if (typeof perfilStudy.foto === 'string' && perfilStudy.foto.length <= 60000) d.foto = perfilStudy.foto; if (Number.isInteger(perfilStudy.cor)) d.cor = perfilStudy.cor; }
    const r = Loja.criarPerfil(d);
    if (r.ok) setTimeout(sincronizarIdentidade, 400);
    if (r.erro) return r;
    await new Promise(ok => setTimeout(ok, 300));
    return r;
  }
  // 0.26: o que já se sabe da pessoa pelo registo do Study. Com isto, quem já tem conta não volta a preencher tudo.
  const doRegisto = () => (perfilStudy && /^[^ ].{0,38}[^ ]$/.test(String(perfilStudy.nick || '')) ? { uid: user.uid, nome: perfilStudy.nick, curso: String(perfilStudy.curso || '').slice(0, 60), foto: typeof perfilStudy.foto === 'string' ? perfilStudy.foto : '', cor: Number.isInteger(perfilStudy.cor) ? perfilStudy.cor : 0, aceitou } : null);
  // Perguntas do pedido aberto (uma leitura em tempo real de cada vez).
  let pergPedido = '', pergParar = null;
  function verPerguntas(pid) {
    if (!ativa || pid === pergPedido) return;
    if (pergParar) pergParar(); pergPedido = pid; dados['perguntas#ped'] = new Map();
    pergParar = Fs.onSnapshot(Fs.query(Fs.collection(fs, 'link_perguntas'), Fs.where('pedidoId', '==', pid), Fs.limit(100)), s => { const m = new Map(); s.forEach(d => m.set(d.id, d.data())); dados['perguntas#ped'] = m; montar('perguntas'); }, e => console.warn('Pronex_Link: perguntas', e && e.code));
  }
  // «Visto»: link_vistos/{conversa}_{eu} = até onde li (só se liguei a opção). Leio os que me dizem respeito.
  let vistos = {}; const ultimoVisto = {};
  function marcarVisto(cid, para, em) {
    if (!para || (ultimoVisto[cid] || 0) >= em) return; ultimoVisto[cid] = em;
    Fs.setDoc(Fs.doc(fs, 'link_vistos', cid + '_' + user.uid), { cid, uid: user.uid, para, em: Math.min(em, Date.now()) }).catch(() => { ultimoVisto[cid] = 0; });
  }
  // Anúncio do administrador para todos (link_anuncios/atual).
  let anuncioAtual = null;
  const publicarAnuncio = (texto, extra = {}) => Fs.setDoc(Fs.doc(fs, 'link_anuncios', 'atual'), Object.assign({ texto, em: Date.now(), por: user.uid }, extra.ate ? { ate: extra.ate } : {}, extra.para === 'professores' ? { para: 'professores' } : {}));
  const retirarAnuncio = () => Fs.deleteDoc(Fs.doc(fs, 'link_anuncios', 'atual'));
  // Pedidos de confirmação de professor (o administrador vê-os no painel).
  let pedidosProf = null;
  function carregarPedidosProf() { if (!admin) return; Fs.getDocs(Fs.collection(fs, 'link_pedidosprof')).then(s => { pedidosProf = s.docs.map(d => d.data()).sort((a, b) => b.em - a.em); desenhar(); }, () => { pedidosProf = []; }); }
  const listaPedidosProf = () => { if (pedidosProf === null) carregarPedidosProf(); return pedidosProf || []; };
  async function aprovarProfessor(uid, aprovar) {
    const q = (pedidosProf || []).find(x => x.uid === uid); if (!q) return;
    if (aprovar) await Fs.setDoc(Fs.doc(fs, 'link_professores', q.email), { por: user.uid, em: Date.now() });
    await Fs.deleteDoc(Fs.doc(fs, 'link_pedidosprof', uid)); pedidosProf = pedidosProf.filter(x => x.uid !== uid);
  }
  // Administrador: emails de professores confirmados.
  async function professores() { const s = await Fs.getDocs(Fs.collection(fs, 'link_professores')); return s.docs.map(d => d.id).sort(); }
  const juntarProfessor = email => Fs.setDoc(Fs.doc(fs, 'link_professores', String(email).trim().toLowerCase()), { por: user.uid, em: Date.now() });
  const tirarProfessor = email => Fs.deleteDoc(Fs.doc(fs, 'link_professores', email));

  /* ---------- painel do administrador ---------- */
  async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join(''); }
  const ss = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* sem armazenamento */ } } };
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sem armazenamento */ } } };
  // Estado do PIN: carregar | sem (ainda não há PIN) | fechado | aberto | bloqueado. O mesmo config/admin da Pronex_Study.
  function pinEstado() {
    if (+(ss.get('x8-pin-until') || 0) > Date.now()) return 'aberto';
    if (+(ls.get('pl-pin-lock') || 0) > Date.now()) return 'bloqueado';
    if (pin.estado === 'carregar' && !pin.aPedir) {
      pin.aPedir = true;
      Fs.getDoc(Fs.doc(fs, 'config', 'admin')).then(s => { const v = s.exists() ? s.data() : null; pin.estado = v && v.pinHash ? 'fechado' : 'sem'; pin.salt = v ? v.salt || '' : ''; pin.hash = v ? v.pinHash || '' : ''; desenhar(); }, () => { pin.estado = 'sem'; desenhar(); });
    }
    return pin.estado;
  }
  const abrir30 = () => ss.set('x8-pin-until', String(Date.now() + 30 * 60000));
  async function abrirPin(v) {
    if (await sha(pin.salt + ':' + v) === pin.hash) { pin.falhas = 0; abrir30(); return true; }
    pin.falhas++;
    if (pin.falhas >= 5) { ls.set('pl-pin-lock', String(Date.now() + 5 * 60000)); pin.falhas = 0; desenhar(); return 'Demasiadas tentativas erradas.'; }
    return 'PIN errado. ' + (5 - pin.falhas) + (5 - pin.falhas === 1 ? ' tentativa' : ' tentativas') + ' até o painel bloquear.';
  }
  async function criarPin(v) {
    const salt = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(x => x.toString(16).padStart(2, '0')).join(''), hash = await sha(salt + ':' + v);
    await Fs.setDoc(Fs.doc(fs, 'config', 'admin'), { pinHash: hash, salt, atualizado: Date.now() });
    pin.estado = 'fechado'; pin.salt = salt; pin.hash = hash; abrir30(); return true;
  }
  function registar(acao, alvo, detalhe) {
    if (!admin && !moderador) return;
    Fs.addDoc(Fs.collection(fs, admin ? 'audit' : 'link_moderacao'), { acao: String(acao).slice(0, 60), alvo: String(alvo || '').slice(0, 120), detalhe: String(detalhe || '').slice(0, 300), por: user.uid, em: Fs.serverTimestamp() }).then(() => { registoCache = null; if (typeof F !== 'undefined' && F.perfTab === 'painel' && F.pnSep === 'reg') desenhar(); }, () => { /* fica sem registo */ });
  }
  function carregarRegisto() {
    Fs.getDocs(Fs.query(Fs.collection(fs, 'audit'), Fs.orderBy('em', 'desc'), Fs.limit(200))).then(s => {
      registoCache = s.docs.map(d => d.data()).filter(x => String(x.acao || '').startsWith('link_')).map(x => ({ acao: x.acao, alvo: x.alvo || '', detalhe: x.detalhe || '', em: x.em && x.em.toMillis ? x.em.toMillis() : 0 }));
      desenhar();
    }, () => { registoCache = []; desenhar(); });
  }
  const registo = () => { if (registoCache === null) carregarRegisto(); return registoCache; };
  function carregarSuspensoes() {
    Fs.getDocs(Fs.collection(fs, 'bans')).then(s => { DB.bans = {}; s.forEach(d => { const v = d.data(), ate = v.ate && v.ate.toMillis ? v.ate.toMillis() : 0; if (!ate || ate > Date.now()) DB.bans[d.id] = { motivo: String(v.motivo || ''), ate }; }); desenhar(); }, () => { /* sem acesso */ });
  }
  async function suspender(uid, dias, motivo) {
    const ate = dias ? Fs.Timestamp.fromMillis(Date.now() + dias * 86400000) : null;
    await Fs.setDoc(Fs.doc(fs, 'bans', uid), { motivo: String(motivo).slice(0, 200), por: user.uid, em: Fs.serverTimestamp(), ate });
    DB.bans[uid] = { motivo, ate: ate ? ate.toMillis() : 0 };
  }
  /* 9.14: apagar a conta. Ia tudo num só lote: bastava uma coisa que o servidor recusasse (por exemplo, uma reação de outra pessoa a uma publicação minha)
     para não se apagar nada. Agora vai aos poucos; se um grupo for recusado, vai um a um, e o que mesmo assim ficar sai na limpeza diária. O perfil é o último.
     Fica também escrito o dia (contasapagadas), para uma cópia de segurança antiga não trazer nada de volta. */
  function apagarMinhaConta() {
    const me = user.uid, eu = 'link_pessoas/' + me, ms = mudancas().filter(m => m.k !== 'link_privado/' + me), fid = filaPor(ms, {}, 0), cvs = DB.conversas.map(c => c.id), t0 = Date.now();
    ms.forEach(m => { if (m.apagar) base.delete(m.k); else base.set(m.k, m.j); }); base.set('link_privado/' + me, estavel(privado()));
    const lote = l => { const b = Fs.writeBatch(fs); l.forEach(m => { const r = Fs.doc(fs, m.k); if (m.apagar) b.delete(r); else b.set(r, limpo(m.v)); }); return b.commit(); };
    const vai = async l => { for (let i = 0; i < l.length; i += 10) { const g = l.slice(i, i + 10); try { await lote(g); } catch (e) { for (const m of g) await lote([m]).catch(x => console.warn('Pronex_Link: não apagado', m.k, x && x.code)); } } };
    const tira = k => Fs.deleteDoc(Fs.doc(fs, k)).catch(() => { /* não existia */ });
    pendentes++; pintarGravacao(pendentes);
    (async () => {
      const primeiro = m => m.k.startsWith('link_lugares/');   // o lugar só se apaga enquanto a inscrição existe
      await vai(ms.filter(primeiro)); await vai(ms.filter(m => !primeiro(m) && m.k !== eu));
      await Fs.setDoc(Fs.doc(fs, 'contasapagadas', me), { trabalhos: Fs.serverTimestamp() }, { merge: true }).catch(() => { /* regras antigas: fica sem o dia */ });
      await Promise.all(['link_privado/' + me, 'link_sus/' + me, 'link_pedidosprof/' + me].concat(cvs.map(c => 'link_vistos/' + c + '_' + me)).map(tira));
      const novo = DB && DB.pessoas[me]; if (!(novo && !novo.soEstudo && novo.criadoEm > t0)) await vai(ms.filter(m => m.k === eu));   // se entretanto criou outro perfil, esse fica
      filaTirar(fid);
    })().finally(() => { pendentes = Math.max(0, pendentes - 1); pintarGravacao(pendentes); });
  }
  async function retirarSuspensao(uid) { await Fs.deleteDoc(Fs.doc(fs, 'bans', uid)); delete DB.bans[uid]; }
  const apagarMsgAdmin = (cid, mid) => Fs.deleteDoc(Fs.doc(fs, 'link_conversas', cid, 'msgs', mid));
  const apagarMsgSala = (sid, mid) => Fs.deleteDoc(Fs.doc(fs, 'link_salas', sid, 'msgs', mid));

  /* 9.6: os campos novos (o tamanho de um pedido, a descrição de uma imagem) só se enviam com as regras novas no servidor. Foram publicadas a 28-12-2026, com a
     autorização do Kaizer. Se alguma vez se voltar às regras antigas, isto volta a false: elas recusam o pedido inteiro. */
  const REGRAS_96 = true, aceita96 = () => REGRAS_96 || !ativa;
  return { est: { novo: estNovo, mudar: estMudar, apagar: estApagar, ler: estLer, id: estId, porque: estPorque, bloquear: estBloquear, denuncias: () => { if (denEst === null) estLerDenuncias(); return denEst; }, alvo: k => denAlvos.get(k) || null, lerDenuncias: estLerDenuncias, moderar: estModerar, lerMural: estLerMural, lerComs: estLerComs }, aceita96, regras14: () => r14, nLigacoes: uid => Number(ligacoesN[uid]) || 0, sessaoDetalhe, apagarMinhaConta, aLer: () => redeACarregar, notifsStudy: () => (notifsStudy.todos || []).concat(notifsStudy.eu || []), disponivel, modoDemo, escolherDemo, iniciar, ativa: () => ativa, estado: () => estado, uid: () => (user ? user.uid : ''), email: () => (user ? user.email : ''), admin: () => admin, professor: () => professor, suspensao: () => susp, identidadeStudy: () => !!perfilStudy, msgsLidas: id => !!dados['msgs#' + id],
    verPerguntas, marcarVisto, vistoEm: cid => vistos[cid] || 0, anuncio: () => anuncioAtual, moderador: () => moderador, cotaHoje: () => (cota.dia === diaUTC() ? cota.n : 0), stats: () => statsGeral,
    moderadores: async () => (await Fs.getDocs(Fs.collection(fs, 'link_moderadores'))).docs.map(d => d.id).sort(),
    juntarModerador: email => Fs.setDoc(Fs.doc(fs, 'link_moderadores', String(email).trim().toLowerCase()), { por: user.uid, em: Date.now() }),
    tirarModerador: email => Fs.deleteDoc(Fs.doc(fs, 'link_moderadores', email)),
    carregarRede, apagarMsgSala, verSala, ultimaSala: sid => ultSala[sid] || null, salaLida: sid => !!salaLida[sid],
    fila: () => filaLer(),
    diag: () => ({ pendentes, ouvintes: ouvintes.length, ultimas: Object.fromEntries(Object.entries(ultimas).map(([k, v]) => [k, typeof v[0] === 'number' ? [Math.round((Date.now() - v[0]) / 1000) + 's', v[1], v[2], v[3]] : v])) }),
    susFeito: () => susMeu, susTodos: () => susLista,
    contar: e => { const id = diaUTCISO() + '_' + e; Fs.setDoc(Fs.doc(fs, 'link_uso', id), { n: Fs.increment(1) }, { merge: true }).catch(() => { /* sem contagem */ }); },
    uso: () => usoLista || [],
    guardarSUS: v => { susMeu = true; return Fs.setDoc(Fs.doc(fs, 'link_sus', user.uid), Object.assign({ uid: user.uid }, v)).catch(() => { susMeu = false; toast('Não foi possível guardar as respostas.'); }); },
    guardarDesafio: d => d ? Fs.setDoc(Fs.doc(fs, 'link_config', 'desafio'), Object.assign({}, d, { por: user.uid, em: Date.now() })) : Fs.deleteDoc(Fs.doc(fs, 'link_config', 'desafio')),
    guardarFlags: f => Fs.setDoc(Fs.doc(fs, 'link_config', 'flags'), f),
    guardarPalavras: l => Fs.setDoc(Fs.doc(fs, 'link_config', 'filtro'), { palavras: l, por: user.uid, em: Date.now() }),
    ultimasMsgs: async (cid, mid) => { const s = await Fs.getDocs(Fs.query(Fs.collection(fs, 'link_conversas', cid, 'msgs'), Fs.orderBy('em'), Fs.limitToLast(40))); const l = s.docs.map(d => d.data()); const i = l.findIndex(m => m.id === mid); return i < 0 ? l.slice(-6) : l.slice(Math.max(0, i - 4), i + 3); }, publicarAnuncio, retirarAnuncio, listaPedidosProf, aprovarProfessor, pinEstado, abrirPin, criarPin, registar, registo, carregarRegisto, carregarSuspensoes, suspender, retirarSuspensao, apagarMsgAdmin, provas,
    enviar, entrarGoogle, entrarEmail, recuperar, enviarConfirmacao, jaConfirmei, sair, criarPerfil, doRegisto, msgErro, professores, juntarProfessor, tirarProfessor, _mudancas: () => mudancas() };
})();
