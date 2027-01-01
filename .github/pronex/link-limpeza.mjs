// Pronex_Link · limpeza diária e números da comunidade (corre na tarefa «Pronex_Link · tarefas diárias»).
// Apaga o que já não faz falta guardar e escreve link_stats/geral (números do Início, sem dados pessoais).
// O registo mostra só contagens: o repositório é público.
import { getAuth } from 'firebase-admin/auth';
import { ligar } from './comum.mjs';

const { app, db } = ligar();
const DIA = 864e5, agora = Date.now();
let saiu = () => false, contasVivas = null, pessoasIds = [];   // quem apagou a conta (definido em 2b)
const c = { avisosAntigos: 0, conversasCanceladas: 0, mensagens: 0, vistosSoltos: 0, cotasAntigas: 0 };

async function apagarDocs(refs) {
  for (let i = 0; i < refs.length; i += 400) { const b = db.batch(); refs.slice(i, i + 400).forEach(r => b.delete(r)); await b.commit(); }
}

// 1. Avisos já lidos com mais de 90 dias.
{ const s = await db.collection('link_avisos').where('lido', '==', true).get();
  const velhos = s.docs.filter(d => (d.data().em || 0) < agora - 90 * DIA).map(d => d.ref);
  c.avisosAntigos = velhos.length; await apagarDocs(velhos); }

// 2. Conversas de pedidos cancelados há mais de 6 meses (com as mensagens).
const pedidos = (await db.collection('link_pedidos').get()).docs.map(d => ({ id: d.id, ...d.data() }));
const cancelados = new Set(pedidos.filter(p => p.estado === 'cancelado' && (p.editadoEm || p.inicioEm || p.criadoEm || agora) < agora - 180 * DIA).map(p => p.id));
const conversas = (await db.collection('link_conversas').get()).docs;
for (const cv of conversas) {
  if (!cancelados.has(cv.data().pedidoId)) continue;
  const ms = await cv.ref.collection('msgs').get();
  c.mensagens += ms.size; await apagarDocs(ms.docs.map(d => d.ref)); await cv.ref.delete(); c.conversasCanceladas++;
}

// 2b. 9.14: contas que já saíram dos Trabalhos. As mensagens delas saem; as da outra pessoa ficam. Quando as duas saíram, sai a conversa.
// Só conta quem apagou mesmo: ou já não tem conta para entrar, ou pediu para apagar os dados daqui (contasapagadas) e não voltou a criar perfil.
// Não ter perfil não chega: há quem use só Estudar.
{ const vivos = new Set((await db.collection('link_pessoas').select().get()).docs.map(d => d.id)), pediram = new Set((await db.collection('contasapagadas').get()).docs.filter(d => d.get('trabalhos')).map(d => d.id));
  let contas = null;
  if (!process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST) try { contas = new Set(); let p; do { const r = await getAuth(app).listUsers(1000, p); r.users.forEach(u => contas.add(u.uid)); p = r.pageToken; } while (p); if (!contas.size) contas = null; } catch (e) { contas = null; }
  contasVivas = contas; pessoasIds = [...vivos];
  saiu = u => !!u && !vivos.has(u) && (pediram.has(u) || (contas !== null && !contas.has(u)));
  const tocadas = conversas.filter(d => !cancelados.has(d.data().pedidoId) && (d.data().uids || []).some(saiu));
  // Travão: se mais de metade das conversas parecesse órfã, alguma das listas não veio inteira. Para sem apagar nada.
  if (tocadas.length > 20 && tocadas.length > conversas.length / 2) console.error('Conversas de contas apagadas: ' + tocadas.length + ' de ' + conversas.length + '. Não apaguei nenhuma: confirma o que se passa.');
  else for (const d of tocadas) {
    const uids = d.data().uids || [], foram = uids.filter(saiu), ms = await d.ref.collection('msgs').get();
    const saem = ms.docs.filter(m => foram.length === uids.length || foram.includes(m.get('uid')) || foram.includes(m.get('por')));
    c.mensagens += saem.length; await apagarDocs(saem.map(m => m.ref));
    if (foram.length === uids.length) { await d.ref.delete(); cancelados.add(d.data().pedidoId || d.id); c.conversasSemNinguem = (c.conversasSemNinguem || 0) + 1; }
  } }

// 2c. 9.15: quem apagou a conta em Estudar apaga também o que tem em Trabalhos. A app tira logo o perfil e escreve o dia (contasapagadas);
// o resto sai aqui, na corrida seguinte. Só se procura por quem apagou nos últimos 7 dias. Serve também de rede para o que a app não tenha conseguido apagar.
// Ficam os trabalhos concluídos (sem nome, porque são também da outra pessoa) e as denúncias, até ao prazo delas.
{ const lim = agora - 7 * DIA, foram = (await db.collection('contasapagadas').get()).docs.filter(d => { const t = d.get('trabalhos'); return t && t.toMillis && t.toMillis() > lim && saiu(d.id); }).map(d => d.id);
  c.contasSaidas = foram.length; c.restosApagados = 0;
  const sai = async q => { const s = await q.get(); c.restosApagados += s.size; await apagarDocs(s.docs.map(d => d.ref)); };
  for (const u of foram) {
    for (const col of ['pecas', 'propostas', 'perguntas', 'posts', 'comentarios', 'reacoes', 'testemunhos', 'visitas', 'membros', 'vagas', 'candidaturas', 'duvidas', 'respostas', 'votos', 'sessoes', 'sessoesonde', 'inscricoes', 'vistos', 'validacoes']) await sai(db.collection('link_' + col).where('uid', '==', u));
    for (const col of ['testemunhos', 'visitas', 'validacoes']) await sai(db.collection('link_' + col).where('alvo', '==', u));
    for (const [col, k] of [['avisos', 'para'], ['recs', 'de'], ['recs', 'para'], ['vistos', 'para']]) await sai(db.collection('link_' + col).where(k, '==', u));
    await sai(db.collection('link_ligacoes').where('uids', 'array-contains', u));
    await apagarDocs((await db.collection('link_pedidos').where('uid', '==', u).get()).docs.filter(d => ['aberto', 'cancelado'].includes(d.get('estado'))).map(d => d.ref));
    for (const g of (await db.collection('link_grupos').where('uid', '==', u).get()).docs) if ((await db.collection('link_membros').where('grupoId', '==', g.id).limit(1).get()).empty) await g.ref.delete();
    for (const sala of await db.collection('link_salas').listDocuments()) await sai(sala.collection('msgs').where('uid', '==', u));
    for (const col of ['link_sus/', 'link_pedidosprof/']) await db.doc(col + u).delete();
  }
  // Perfis que ficaram de contas apagadas antes da 9.15: só se contam. Apagá-los é uma decisão do Kaizer.
  if (contasVivas) c.perfisSemConta = pessoasIds.filter(u => !contasVivas.has(u)).length; }

// 2d. 9.15: denúncias já tratadas e ações dos moderadores com mais de 12 meses, como diz a página de privacidade.
{ const ano = agora - 365 * DIA, dn = (await db.collection('link_denuncias').where('em', '<', ano).get()).docs.filter(d => d.get('estado') !== 'aberta').map(d => d.ref), md = (await db.collection('link_moderacao').where('em', '<', new Date(ano)).get()).docs.map(d => d.ref);
  c.denunciasAntigas = dn.length; c.moderacaoAntiga = md.length; await apagarDocs(dn); await apagarDocs(md); }

// 3. «Vistos» de conversas que já não existem.
{ const ids = new Set(conversas.map(d => d.id)); cancelados.size && conversas.filter(d => cancelados.has(d.data().pedidoId)).forEach(d => ids.delete(d.id));
  const s = await db.collection('link_vistos').get();
  const soltos = s.docs.filter(d => !ids.has(d.data().cid)).map(d => d.ref); c.vistosSoltos = soltos.length; await apagarDocs(soltos); }

// 4. Cotas de propostas de outros dias (só a de hoje conta).
{ const s = await db.collection('link_cotas').get(); const d0 = new Date(); const hoje = d0.getUTCFullYear() + '-' + (d0.getUTCMonth() + 1) + '-' + d0.getUTCDate();
  const velhas = s.docs.filter(d => d.data().dia !== hoje).map(d => d.ref); c.cotasAntigas = velhas.length; await apagarDocs(velhas); }

// 4b. Contagens de uso com mais de 400 dias (as recentes chegam para ver tendências).
{ const s = await db.collection('link_uso').get(); const lim = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10);
  const velhas = s.docs.filter(d => d.id.slice(0, 10) < lim).map(d => d.ref); c.usoAntigo = velhas.length; await apagarDocs(velhas); }

// 4c. Rede: reações e comentários de publicações apagadas, membros de grupos apagados, candidaturas de vagas apagadas, visitas com mais de 90 dias.
{ const ids = async col => new Set((await db.collection(col).select().get()).docs.map(d => d.id));
  const posts = await ids('link_posts'), grupos = await ids('link_grupos'), vagas = await ids('link_vagas'), lim = Date.now() - 90 * 864e5;
  const orfaos = async (col, campo, vivos) => { const s = await db.collection(col).get(); const l = s.docs.filter(d => !vivos.has(d.get(campo))).map(d => d.ref); await apagarDocs(l); return l.length; };
  c.redeReacoes = await orfaos('link_reacoes', 'postId', posts); c.redeComentarios = await orfaos('link_comentarios', 'postId', posts);
  c.redeMembros = await orfaos('link_membros', 'grupoId', grupos); c.redeCandidaturas = await orfaos('link_candidaturas', 'vagaId', vagas);
  // 9.14: as validações que outras pessoas deram a quem já apagou a conta
  { const s = await db.collection('link_validacoes').get(), l = s.docs.filter(d => saiu(d.get('alvo')) || saiu(d.get('uid'))).map(d => d.ref); await apagarDocs(l); c.validacoesSoltas = l.length; }
  const vs = await db.collection('link_visitas').where('em', '<', lim).get(); c.visitasAntigas = vs.size; await apagarDocs(vs.docs.map(d => d.ref)); }

// 4d. Estudo (0.14): respostas e votos de dúvidas ou respostas apagadas, inscrições de sessões apagadas,
// sessões que acabaram há mais de 30 dias (e as suas inscrições) e mensagens de grupo de grupos ou pedidos apagados.
{ const ids = async col => new Set((await db.collection(col).select().get()).docs.map(d => d.id));
  const orfaos = async (col, campo, vivos) => { const s = await db.collection(col).get(); const l = s.docs.filter(d => !vivos.has(d.get(campo))).map(d => d.ref); await apagarDocs(l); return l.length; };
  c.estudoRespostas = await orfaos('link_respostas', 'duvidaId', await ids('link_duvidas'));
  c.estudoVotos = await orfaos('link_votos', 'respostaId', await ids('link_respostas'));
  const lim = Date.now() - 30 * 864e5, ss = await db.collection('link_sessoes').get();
  const velhas = ss.docs.filter(d => (d.get('quando') || 0) + (d.get('duracao') || 0) * 60000 < lim).map(d => d.ref); c.sessoesAntigas = velhas.length; await apagarDocs(velhas);
  const sessoes = await ids('link_sessoes');
  c.estudoInscricoes = await orfaos('link_inscricoes', 'sessaoId', sessoes);
  // 9.14: o sítio de uma sessão e os lugares ocupados têm documentos próprios. As versões anteriores da app ainda escrevem o sítio
  // na própria sessão e inscrevem-se sem lugar: aqui passa tudo para o formato novo, sem perder nada.
  c.estudoLugares = await orfaos('link_lugares', 'sessaoId', sessoes);
  { const s = await db.collection('link_sessoesonde').get(), l = s.docs.filter(d => !sessoes.has(d.id)).map(d => d.ref); await apagarDocs(l); c.estudoSitios = l.length; }
  c.sitiosArrumados = 0;
  for (const d of (await db.collection('link_sessoes').get()).docs) { const onde = String(d.get('onde') || ''); if (!onde) continue;
    const b = db.batch(); b.set(db.doc('link_sessoesonde/' + d.id), { id: d.id, uid: d.get('uid'), onde }); b.update(d.ref, { onde: '' }); await b.commit(); c.sitiosArrumados++; }
  const insc = (await db.collection('link_inscricoes').get()).docs, usados = new Set(insc.map(d => d.get('lugar')).filter(Boolean)); c.lugaresCriados = 0;
  for (const d of insc) if (!d.get('lugar')) { const r = db.collection('link_lugares').doc(), b = db.batch(); b.set(r, { id: r.id, sessaoId: d.get('sessaoId') }); b.update(d.ref, { lugar: r.id }); await b.commit(); usados.add(r.id); c.lugaresCriados++; }
  { const s = await db.collection('link_lugares').get(), l = s.docs.filter(d => !usados.has(d.id)).map(d => d.ref); await apagarDocs(l); c.lugaresLivres = l.length; }
  const grupos = await ids('link_grupos'), peds = new Map((await db.collection('link_pedidos').select('estado').get()).docs.map(d => [d.id, d.get('estado')]));
  let n = 0; for (const g of await db.collection('link_salas').listDocuments()) { const [t, ref] = g.id.split('~'); const viva = t === 'gr' ? grupos.has(ref) : peds.has(ref) && peds.get(ref) !== 'cancelado';
    if (!viva) { const ms = await g.collection('msgs').listDocuments(); n += ms.length; await apagarDocs(ms); } }
  c.salasSoltas = n; }

// 4e. 9.14: provas de denúncias já tratadas há mais de 90 dias, ou de denúncias que já não existem.
{ const dn = new Map((await db.collection('link_denuncias').select('estado').get()).docs.map(d => [d.id, d.get('estado')]));
  const s = await db.collection('link_provas').get(), l = s.docs.filter(d => !dn.has(d.id) || (dn.get(d.id) !== 'aberta' && (d.get('em') || 0) < agora - 90 * DIA)).map(d => d.ref);
  c.provas = l.length; await apagarDocs(l); }

// 4f. 9.14: quantas ligações tem cada pessoa, sem dizer com quem (as regras só deixam ler as próprias).
{ const n = {}; (await db.collection('link_ligacoes').where('estado', '==', 'aceite').get()).docs.forEach(d => (d.get('uids') || []).forEach(u => { n[u] = (n[u] || 0) + 1; }));
  await db.doc('link_stats/ligacoes').set({ n, em: agora }); }

// 5. Números da comunidade (link_stats/geral).
const pessoas = (await db.collection('link_pessoas').get()).docs.map(d => d.data());
const porArea = {};
pedidos.filter(p => p.estado === 'aberto' && !p.oculto).forEach(p => { porArea[p.area] = (porArea[p.area] || 0) + 1; });
const stats = {
  pessoas: pessoas.length, disponiveis: pessoas.filter(p => p.disponivel).length,
  abertos: pedidos.filter(p => p.estado === 'aberto' && !p.oculto).length, concluidos: pedidos.filter(p => p.estado === 'concluido').length,
  aDecorrer: pedidos.filter(p => ['em_curso', 'entregue'].includes(p.estado)).length, porArea, em: agora
};
await db.collection('link_stats').doc('geral').set(stats);

console.log('Pronex_Link · limpeza:', Object.entries(c).map(([k, n]) => k + ' ' + n).join(' · '));
console.log('Números: pessoas ' + stats.pessoas + ' · disponíveis ' + stats.disponiveis + ' · abertos ' + stats.abertos + ' · a decorrer ' + stats.aDecorrer + ' · concluídos ' + stats.concluidos);
