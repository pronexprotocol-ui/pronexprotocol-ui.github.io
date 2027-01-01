// Testa avisos.mjs e copia.mjs contra o emulador do Firestore (sem tocar nos dados reais).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import assert from 'node:assert';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

assert(process.env.FIRESTORE_EMULATOR_HOST, 'Corre isto só com o emulador.');
const db = getFirestore(initializeApp({ projectId: 'demo-pronex' }));
const COPIA = path.join(tmpdir(), 'pronex-copia-teste.json');
const run = (f, ...a) => execFileSync('node', [f, ...a], { env: { ...process.env, PUSH_SECO: '1' } }).toString();

await db.doc('data/users/alice/push').set({ toks: { dev1: 'x'.repeat(40), dev2: 'y'.repeat(40) } });
await db.doc('data/users/bob/push').set({ toks: { dev1: 'z'.repeat(40) } });
await db.doc('data/users/alice/dia_2026-11-06').set({ date: '2026-11-06', items: [] });

// 1.26: 3 denúncias de pessoas diferentes escondem o conteúdo; 2 não chegam
await db.doc('posts/p1').set({ uid: 'bob', text: 'x', img: '', ts: Date.now(), likes: {} });
await db.doc('posts/p2').set({ uid: 'bob', text: 'y', img: '', ts: Date.now(), likes: {} });
for (const by of ['u1', 'u2', 'u3']) await db.collection('denuncias').add({ by, tipo: 'post', post: 'p1', autor: 'bob', ts: Date.now(), motivo: 'ofensivo' });
for (const by of ['u1', 'u1', 'u2']) await db.collection('denuncias').add({ by, tipo: 'post', post: 'p2', autor: 'bob', ts: Date.now(), motivo: 'ofensivo' });

let o = run('avisos.mjs');
assert.match(o, /Primeira execução/);
assert.match(o, /conteúdos escondidos agora: 1/, o);
assert.equal((await db.doc('posts/p1').get()).get('oculto'), true);
assert.equal((await db.doc('posts/p2').get()).get('oculto'), undefined);
// 9.14: o que se escondeu fica guardado à parte, e volta igual quando a moderação decide mostrá-lo
assert.equal((await db.doc('posts/p1').get()).get('text'), '');
assert.equal((await db.doc('posts/p2').get()).get('text'), 'y');
assert.deepEqual([(await db.doc('ocultos/posts~p1').get()).get('text'), (await db.doc('ocultos/posts~p1').get()).get('uid')], ['x', 'bob']);
run('avisos.mjs');
assert.equal((await db.doc('ocultos/posts~p1').get()).exists, true, 'enquanto está escondido, fica guardado');
await db.doc('posts/p1').update({ oculto: false, revisto: true });
o = run('avisos.mjs');
assert.match(o, /voltaram a aparecer: 1/, o);
assert.equal((await db.doc('posts/p1').get()).get('text'), 'x');
assert.equal((await db.doc('ocultos/posts~p1').get()).exists, false);
await db.doc('ocultos/posts~jaApagado').set({ uid: 'bob', text: 'z', img: '', em: Timestamp.now() });
// 9.14: as últimas mensagens de uma conversa denunciada ficam guardadas; só conta a denúncia de quem lá está
await db.doc('link_conversas/cvp').set({ id: 'cvp', pedidoId: 'x', uids: ['u1', 'u2'] });
for (let i = 1; i <= 25; i++) await db.doc('link_conversas/cvp/msgs/m' + i).set({ id: 'm' + i, uid: i % 2 ? 'u1' : 'u2', texto: 'mensagem ' + i, em: Date.now() - (30 - i) * 1000 });
await db.doc('link_denuncias/dnA').set({ id: 'dnA', tipo: 'msg', alvo: 'cvp/m24', motivo: 'ofensivo', uid: 'u1', em: Date.now(), estado: 'aberta' });
await db.doc('link_denuncias/dnB').set({ id: 'dnB', tipo: 'conversa', alvo: 'cvp', motivo: 'ofensivo', uid: 'u9', em: Date.now(), estado: 'aberta' });
run('avisos.mjs');
assert.equal((await db.doc('ocultos/posts~jaApagado').get()).exists, false, 'o que já não existe deixa de estar guardado');
assert.deepEqual((await db.doc('link_provas/dnA').get()).get('msgs').map((m) => m.id).join(), Array.from({ length: 20 }, (_, i) => 'm' + (i + 6)).join());
assert.equal((await db.doc('link_provas/dnB').get()).exists, false);
for (const m of (await db.collection('link_conversas/cvp/msgs').get()).docs) await m.ref.delete();
for (const x of ['link_conversas/cvp', 'link_denuncias/dnA', 'link_denuncias/dnB', 'link_provas/dnA']) await db.doc(x).delete();
await db.doc('config/pushEstado').delete(); run('avisos.mjs');
await db.doc('posts/p1').delete(); await db.doc('posts/p2').delete();
for (const d of (await db.collection('denuncias').get()).docs) await d.ref.delete();
await new Promise((r) => setTimeout(r, 50));
await db.collection('notifs').add({ titulo: 'Teste', texto: 'Para todos', alvo: 'todos', tipo: 'aviso', criadoEm: Timestamp.now(), por: 'admin' });
await db.collection('notifs').add({ titulo: 'Teste', texto: 'Só para o Bob', alvo: 'bob', tipo: 'aviso', criadoEm: Timestamp.now(), por: 'admin' });
o = run('avisos.mjs');
assert.match(o, /Avisos: 2 · enviados: 4 /, o);
o = run('avisos.mjs');
assert.match(o, /Sem avisos novos/, o);

o = run('copia.mjs', COPIA);
const c = JSON.parse(readFileSync(COPIA, 'utf8'));
assert.equal(c.colecoes.notifs.length, 2);
const users = c.colecoes.data.find((d) => d.id === 'users');
assert.ok(users.sub.alice.find((d) => d.id === 'push'));
assert.ok(users.sub.alice.find((d) => d.id === 'dia_2026-11-06'));
assert.equal(typeof c.colecoes.config.find((d) => d.id === 'pushEstado').dados.ate.__ts, 'number');
console.log('Tarefas: tudo certo.', o.trim());

// ---------- restauro: apaga dados, repõe a cópia e confirma que voltou tudo ----------
const antesPush = (await db.doc('data/users/alice/push').get()).data();
await db.doc('data/users/alice/push').delete();
await db.doc('data/users/alice/dia_2026-11-06').delete();
for (const d of (await db.collection('notifs').get()).docs) await d.ref.delete();
const estado = (await db.doc('config/pushEstado').get()).data();
await db.doc('config/pushEstado').delete();
o = run('restaurar.mjs', COPIA);
assert.match(o, /Restaurados \d+ documentos/, o);
assert.deepEqual((await db.doc('data/users/alice/push').get()).data(), antesPush);
assert.ok((await db.doc('data/users/alice/dia_2026-11-06').get()).exists);
assert.equal((await db.collection('notifs').get()).size, 2);
assert.equal((await db.doc('config/pushEstado').get()).data().ate.toMillis(), estado.ate.toMillis());
console.log('Restauro: a cópia repõe os dados, incluindo subcoleções e datas.');
// 9.14: quem apagou a conta depois da cópia não volta com ela
{
  const f = path.join(tmpdir(), 'pronex-copia-apagadas.json'), feitaEm = new Date(Date.now() - 60000).toISOString(), D = (id, dados, sub) => ({ id, dados, ...(sub ? { sub } : {}) });
  await getAuth().importUsers(['fica1', 'fica2', 'pediuAntes', 'pediuDepois'].map((uid) => ({ uid, email: uid.toLowerCase() + '@exemplo.pt' })));
  await db.doc('contasapagadas/pediuDepois').set({ estudar: Timestamp.now() });
  await db.doc('contasapagadas/pediuAntes').set({ estudar: Timestamp.fromMillis(Date.now() - 5 * 864e5) });
  writeFileSync(f, JSON.stringify({ app: 'Pronex_Study', feitaEm, colecoes: {
    perfis: ['fica1', 'saiuDeVez', 'pediuAntes', 'pediuDepois'].map((u) => D(u, { nick: u })),
    posts: [D('rA', { uid: 'saiuDeVez', text: 'a' }), D('rB', { uid: 'fica1', text: 'b' }, { coments: [D('rc1', { uid: 'pediuDepois', text: 'c' }), D('rc2', { uid: 'fica2', text: 'd' })] })],
    grupos: [D('rg', { nome: 'G', dono: 'fica1', membros: { fica1: true, saiuDeVez: true } })],
    link_pessoas: [D('pediuDepois', { nome: 'Só apagou Estudar' })],
    contasapagadas: [D('fica1', { estudar: { __ts: Date.now() } })] } }));
  const r = run('restaurar.mjs', f), ha1 = async (c) => (await db.doc(c).get()).exists;
  assert.match(r, /De contas entretanto apagadas, 4 não voltaram/, r);
  assert.deepEqual(await Promise.all(['perfis/fica1', 'perfis/pediuAntes', 'posts/rB', 'posts/rB/coments/rc2', 'link_pessoas/pediuDepois'].map(ha1)), [true, true, true, true, true]);
  assert.deepEqual(await Promise.all(['perfis/saiuDeVez', 'perfis/pediuDepois', 'posts/rA', 'posts/rB/coments/rc1', 'contasapagadas/fica1'].map(ha1)), [false, false, false, false, false]);
  assert.deepEqual((await db.doc('grupos/rg').get()).get('membros'), { fica1: true });
  for (const c of ['perfis/fica1', 'perfis/pediuAntes', 'posts/rB/coments/rc2', 'posts/rB', 'link_pessoas/pediuDepois', 'grupos/rg', 'contasapagadas/pediuDepois', 'contasapagadas/pediuAntes']) await db.doc(c).delete();
  for (const u of ['fica1', 'fica2', 'pediuAntes', 'pediuDepois']) await getAuth().deleteUser(u);
  console.log('Restauro: as contas apagadas depois da cópia não voltam.');
}

// ---------- lembretes: só a quem pediu, à hora pedida, e nunca a quem já estudou hoje ----------
{
  const T = (n) => String(n).repeat(40), qua17 = Date.parse('2026-12-23T17:06:00Z'); // quarta-feira, hora de inverno
  await db.doc('data/users/lemA/push').set({ toks: { d1: T('a'), d2: T('b'), lembrete: 'd17.exames.portugues' } });
  await db.doc('data/users/lemB/push').set({ toks: { d1: T('c'), lembrete: 's17.trabalhos.modelacao3d' } });
  await db.doc('data/users/lemC/push').set({ toks: { d1: T('d'), lembrete: 'd17.notas.mat' } });
  await db.doc('data/users/lemC/dia_2026-12-23').set({ date: '2026-12-23', items: [{ t: 1 }] });
  await db.doc('data/users/lemD/push').set({ toks: { d1: T('e'), lembrete: 'd20.gosto.hca' } });
  await db.doc('data/users/lemE/push').set({ toks: { d1: T('f'), lembrete: 'x99.nada.nada' } });
  const runLe = (agora) => execFileSync('node', ['lembretes.mjs'], { env: { ...process.env, PUSH_SECO: '1', MOSTRAR: '1', AGORA: String(agora) } }).toString();
  let l = runLe(qua17);
  assert.match(l, /Lembretes das 17 h: 3 pedidos · já tinham estudado: 1 · enviados: 3 /, l);
  assert.match(l, /Português/, l); assert.ok(!l.includes('{m}'), l);
  assert.match(runLe(qua17 + 35 * 6e4), /já foram enviados/);
  assert.match(runLe(Date.parse('2026-12-23T12:30:00Z')), /Fora das horas/);
  assert.match(runLe(Date.parse('2026-12-23T22:30:00Z')), /Fora das horas/, 'depois das 22 não se incomoda ninguém');
  assert.match(runLe(Date.parse('2026-12-23T18:30:00Z')), /já foram enviados/, 'uma hora já enviada não se repete');
  assert.match(runLe(Date.parse('2026-12-23T21:40:00Z')), /Lembretes das 20 h: 1 pedidos/, 'uma corrida atrasada ainda envia, no mesmo dia');
  assert.match(runLe(Date.parse('2026-12-24T17:06:00Z')), /Lembretes das 17 h: 2 pedidos/, 'à quinta não se envia a quem pediu três dias por semana');
  assert.match(runLe(Date.parse('2026-07-01T16:06:00Z')), /Lembretes das 17 h/, 'no verão, 16 h UTC são 17 h em Lisboa');
  // o pedido de lembrete não é um telemóvel: os avisos normais não o contam
  await db.collection('notifs').add({ titulo: 'Teste', texto: 'Só para a A', alvo: 'lemA', tipo: 'aviso', criadoEm: Timestamp.now(), por: 'admin' });
  assert.match(run('avisos.mjs'), /enviados: 2 /);
  for (const u of ['lemA', 'lemB', 'lemC', 'lemD', 'lemE']) { await db.doc('data/users/' + u + '/push').delete(); await db.doc('data/users/' + u + '/dia_2026-12-23').delete(); }
  console.log('Lembretes: hora, dias, quem já estudou e repetição, tudo certo.');
}

// ---------- ligas ----------
const runL = (agora) => execFileSync('node', ['ligas.mjs'], { env: { ...process.env, AGORA: String(agora) } }).toString();
const sem1 = '2026-11-02', sem2 = '2026-11-09';
const P = (nick, wxp, xp, wk = sem1) => ({ nick, xp, wxp, wk, nivel: 1, streak: 0, ranking: true });
const nomes = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10', 'a11'];
for (let i = 0; i < nomes.length; i++) await db.doc('perfis/' + nomes[i]).set(P(nomes[i], (11 - i) * 10, 600 - i * 10));
await db.doc('perfis/fora').set({ ...P('fora', 999, 999), ranking: false });
o = runL(Date.parse('2026-11-04T12:00:00Z'));
let lg = (await db.doc('config/ligas').get()).data();
assert.equal(lg.semana, sem1, o);
assert.equal(Object.values(lg.grupos).reduce((a, g) => a + g.membros.length, 0), 11, 'grupos: ' + JSON.stringify(lg.grupos));
assert.ok(!JSON.stringify(lg.grupos).includes('"fora"'));
// aluno novo a meio da semana entra num grupo
await db.doc('perfis/novo').set(P('novo', 0, 0));
runL(Date.parse('2026-11-05T12:00:00Z'));
lg = (await db.doc('config/ligas').get()).data();
assert.ok(JSON.stringify(lg.grupos).includes('"novo"'));
// a3 já estudou na semana nova antes de a tarefa correr: conta a cópia da semana anterior (pwk/pwxp)
await db.doc('perfis/a3').set({ ...P('a3', 5, 585, sem2), pwk: sem1, pwxp: 90 });
// fecha a semana: 12 no grupo Bronze -> sobem 3 (a1, a2, a3), ninguém desce no Bronze; pódio a1, a2, a3
o = runL(Date.parse('2026-11-09T01:00:00Z'));
lg = (await db.doc('config/ligas').get()).data();
assert.equal(lg.semana, sem2);
assert.equal(lg.anterior.semana, sem1);
assert.deepEqual(lg.anterior.podio, ['a1', 'a2', 'a3']);
assert.equal(lg.anterior.resultados.a1.mov, 'sobe');
assert.equal(lg.anterior.resultados.a4.mov, 'fica');
assert.equal(lg.anterior.resultados.novo.mov, 'fica');
assert.equal(lg.tierDe.a1, 1);
const pr = (await db.doc('premios/a1').get()).data();
assert.equal(pr.moedas, 30 + 15);
assert.equal(pr.medalhas.ouro, 1);
// correr outra vez no mesmo dia não repete prémios
runL(Date.parse('2026-11-09T02:00:00Z'));
assert.equal((await db.doc('premios/a1').get()).data().moedas, 45);
// a semana seguinte: a1 está na Prata
lg = (await db.doc('config/ligas').get()).data();
const gA1 = Object.values(lg.grupos).find((g) => g.membros.includes('a1'));
assert.equal(gA1.tier, 1);
console.log('Ligas: tudo certo.', o.trim());

// ---------- suspensões nas ligas ----------
await db.doc('perfis/suspenso').set({ nick: 'Susp', xp: 100, wxp: 100, wk: '2026-11-09', nivel: 2, streak: 0, ranking: true });
await db.doc('bans/suspenso').set({ motivo: 'x', por: 'a', em: Timestamp.now(), ate: Timestamp.fromMillis(Date.parse('2026-12-01T00:00:00Z')) });
runL(Date.parse('2026-11-10T02:00:00Z'));
lg = (await db.doc('config/ligas').get()).data();
assert.ok(!Object.values(lg.grupos).some((g) => g.membros.includes('suspenso')), 'quem está suspenso não entra nos grupos');
console.log('Ligas: quem está suspenso fica de fora.');

// ---------- limpeza ----------
await db.doc('data/users/velho/tutor').set({ msgs: [{ r: 'u', t: 'olá' }], upd: 1 });
await db.doc('data/users/velho/log_2026-10-01').set({ date: '2026-10-01', ev: [] });
await db.doc('data/users/velho/dia_2026-10-01').set({ date: '2026-10-01', items: [] });
await db.doc('utilizadores/velho').set({ uid: 'velho', dev: { d1: { so: 'Android' } }, versao: '1.8.0' });
await db.doc('grupos/g_apagado01').set({ nome: 'Apagado', dono: 'velho', membros: {}, apagado: true });
await db.doc('canais/g_apagado01/msgs/m1').set({ uid: 'velho', text: 'segredo', ts: 1 });
await db.doc('grupos/g_vivo0000000001').set({ nome: 'Vivo', dono: 'velho', membros: { velho: true } });
await db.doc('canais/g_vivo0000000001/msgs/m1').set({ uid: 'velho', text: 'continua', ts: 1 });
await db.doc('grupos/g_curto0001').set({ nome: 'Antigo', dono: 'velho', membros: { velho: true } });
await db.doc('canais/g_curto0001/msgs/m1').set({ uid: 'velho', text: 'antiga', ts: 1 });
await db.doc('canais/g_orfao0001/msgs/m1').set({ uid: 'velho', text: 'órfã', ts: 1 });
await db.doc('canais/geral/msgs/m1').set({ uid: 'velho', text: 'público', ts: 1 });
await db.doc('bans/antigo').set({ motivo: 'x', por: 'a', em: Timestamp.now(), ate: Timestamp.fromMillis(Date.now() - 400 * 864e5) });
await db.doc('bans/recente').set({ motivo: 'x', por: 'a', em: Timestamp.now(), ate: Timestamp.fromMillis(Date.now() - 30 * 864e5) });
await db.doc('bans/definitivo').set({ motivo: 'x', por: 'a', em: Timestamp.now() });
await db.doc('duelos/velho').set({ a: 'x', b: 'y', ts: Timestamp.fromMillis(Date.now() - 40 * 864e5) });
await db.doc('duelos/novo').set({ a: 'x', b: 'y', ts: Timestamp.now() });
await db.doc('salas/acabou').set({ nome: 'S', dono: 'x', fim: Date.now() - 3 * 864e5 });
await db.doc('salas/agora').set({ nome: 'S', dono: 'x', fim: Date.now() + 36e5 });
await db.doc('erros/velho').set({ by: 'x', msg: 'm', ts: Date.now() - 400 * 864e5 });
await db.doc('erros/novo').set({ by: 'x', msg: 'm', ts: Date.now() });
await db.doc('sugestoes/velha').set({ by: 'x', text: 'ideia', ts: Date.now() - 400 * 864e5 });
// 1.38: prazos da política: registo de auditoria e denúncias com mais de 12 meses, contas paradas
const DIA = 864e5, ha = (n) => new Date(Date.now() - n * DIA).toUTCString();
const DONO = (readFileSync(new URL('./regras/firestore.rules', import.meta.url), 'utf8').match(/token\.get\('email', ''\) == '([^']+)'/) || [])[1];
assert.ok(DONO, 'o email do administrador tem de estar nas regras');
await db.doc('audit/antigo').set({ acao: 'x', por: 'adm', em: Timestamp.fromMillis(Date.now() - 400 * DIA) });
await db.doc('audit/recente').set({ acao: 'x', por: 'adm', em: Timestamp.now() });
await db.doc('denuncias/antiga').set({ by: 'x', tipo: 'post', ts: Date.now() - 400 * DIA });
await db.doc('denuncias/recente').set({ by: 'x', tipo: 'post', ts: Date.now() });
const imp = await getAuth().importUsers([
  { uid: 'anonVelha', metadata: { creationTime: ha(500), lastSignInTime: ha(400) } },
  { uid: 'anonNova', metadata: { creationTime: ha(30), lastSignInTime: ha(2) } },
  { uid: 'semUso', email: 'sem.uso@exemplo.pt', metadata: { creationTime: ha(500), lastSignInTime: ha(400) } },
  { uid: 'avisada', email: 'avisada@exemplo.pt', metadata: { creationTime: ha(800), lastSignInTime: ha(600) } },
  { uid: 'avisadaLink', email: 'avisada.link@exemplo.pt', metadata: { creationTime: ha(800), lastSignInTime: ha(600) } },
  { uid: 'voltou', email: 'voltou@exemplo.pt', metadata: { creationTime: ha(800), lastSignInTime: ha(10) } },
  { uid: 'soLink', email: 'so.link@exemplo.pt', metadata: { creationTime: ha(800), lastSignInTime: ha(600) } },
  { uid: 'dono', email: DONO, metadata: { creationTime: ha(900), lastSignInTime: ha(800) } },
]);
assert.equal(imp.failureCount, 0, 'contas de teste importadas: ' + JSON.stringify(imp.errors));
for (const u of ['anonVelha', 'semUso', 'avisada', 'avisadaLink', 'voltou', 'dono']) await db.doc('utilizadores/' + u).set({ uid: u, ultimo: Date.now() - 400 * DIA });
await db.doc('utilizadores/anonNova').set({ uid: 'anonNova', ultimo: Date.now() - 2 * DIA });
for (const u of ['avisada', 'avisadaLink', 'voltou']) await db.doc('inatividade/' + u).set({ avisado: Timestamp.fromMillis(Date.now() - 200 * DIA) });
await db.doc('notifs/avisoVoltou').set({ titulo: 'A tua conta vai ser apagada', texto: 'x', alvo: 'voltou', tipo: 'aviso', criadoEm: Timestamp.now(), por: 'limpeza' });
await db.doc('perfis/avisada').set({ nick: 'Avisada', xp: 10, nivel: 1, streak: 0 });
await db.doc('consent/avisada').set({ idade13: true });
await db.doc('data/users/avisada/dia_2025-01-01').set({ date: '2025-01-01', items: [] });
await db.doc('posts/pAvisada').set({ uid: 'avisada', text: 'olá', ts: 1, likes: {} });
await db.doc('posts/pAvisada/coments/c1').set({ uid: 'x', text: 'resposta', ts: 1 });
await db.doc('posts/pOutro').set({ uid: 'x', text: 'outro', ts: 2, likes: { avisada: true, x: true }, reac: { avisada: 'gosto' } });
await db.doc('posts/pOutro/coments/c2').set({ uid: 'avisada', text: 'comentário', ts: 2 });
await db.doc('canais/geral/msgs/mAvisada').set({ uid: 'avisada', text: 'mensagem', ts: 2 });
await db.doc('grupos/g_membro0000000001').set({ nome: 'G', dono: 'x', membros: { x: true, avisada: true } });
await db.doc('duelos/dAvisada').set({ a: 'avisada', b: 'x', ts: Timestamp.now() });
await db.doc('sugestoes/sAvisada').set({ by: 'avisada', text: 'ideia', ts: Date.now() });
await db.doc('perfis/avisadaLink').set({ nick: 'Link', xp: 10, nivel: 1, streak: 0 });
await db.doc('link_pessoas/avisadaLink').set({ nome: 'Link' });
await db.doc('link_pessoas/soLink').set({ nome: 'Só Link' });
await db.doc('posts/pEscondido').set({ uid: 'x', text: 'antigo', img: '', ts: 3, likes: {}, oculto: true });
await db.doc('canais/geral/msgs/mEscondida').set({ uid: 'x', text: 'antiga', ts: 3, oculto: true });
await db.doc('ocultos/posts~deAvisada').set({ uid: 'avisada', text: 'escondido', img: '', em: Timestamp.now() });
o = run('limpeza.mjs');
assert.match(o, /Prazos da política: auditoria 1 · denúncias 1 · contas avisadas 1 · voltaram 1 · contas apagadas 3 \(só os dados da Pronex_Study: 1\) · para os dias seguintes 0/, o);
assert.equal((await db.doc('audit/antigo').get()).exists, false);
assert.equal((await db.doc('audit/recente').get()).exists, true);
assert.equal((await db.doc('denuncias/antiga').get()).exists, false);
assert.equal((await db.doc('denuncias/recente').get()).exists, true);
const existe = async (uid) => !!(await getAuth().getUser(uid).catch(() => null));
assert.equal(await existe('anonVelha'), false, 'conta automática parada há 12 meses é apagada');
assert.equal((await db.doc('utilizadores/anonVelha').get()).exists, false);
assert.equal(await existe('anonNova'), true);
assert.equal(await existe('semUso'), true, 'conta com email parada há 12 meses recebe primeiro um aviso');
assert.equal((await db.doc('inatividade/semUso').get()).exists, true);
assert.equal((await db.collection('notifs').where('alvo', '==', 'semUso').get()).size, 1, 'o aviso fica na app');
assert.equal(await existe('avisada'), false, '6 meses depois do aviso, a conta é apagada');
for (const d of ['utilizadores/avisada', 'perfis/avisada', 'consent/avisada', 'data/users/avisada/dia_2025-01-01', 'posts/pAvisada', 'posts/pAvisada/coments/c1', 'posts/pOutro/coments/c2', 'canais/geral/msgs/mAvisada', 'duelos/dAvisada', 'sugestoes/sAvisada', 'inatividade/avisada']) {
  assert.equal((await db.doc(d).get()).exists, false, d + ' devia ter sido apagado');
}
const pOutro = (await db.doc('posts/pOutro').get()).data();
assert.deepEqual([pOutro.likes, pOutro.reac], [{ x: true }, {}], 'gostos e reações da conta apagada saem das publicações dos outros');
assert.deepEqual((await db.doc('grupos/g_membro0000000001').get()).get('membros'), { x: true });
assert.deepEqual([(await db.doc('posts/pEscondido').get()).get('text'), (await db.doc('ocultos/posts~pEscondido').get()).get('text'), (await db.doc('canais/geral/msgs/mEscondida').get()).get('text'), (await db.doc('ocultos/canais~geral~msgs~mEscondida').get()).get('text')], ['', 'antigo', '', 'antiga'], 'o que estava escondido passa para o formato novo');
assert.equal((await db.doc('ocultos/posts~deAvisada').get()).exists, false, 'o que se guardou de uma conta apagada sai com ela');
assert.equal(!!(await db.doc('contasapagadas/avisada').get()).get('estudar'), true, 'fica só o dia em que a conta foi apagada');
assert.equal(await existe('avisadaLink'), true, 'com dados na Pronex_Link, a conta de entrada fica');
assert.equal((await db.doc('perfis/avisadaLink').get()).exists, false, 'mas os dados da Pronex_Study saem');
assert.equal((await db.doc('link_pessoas/avisadaLink').get()).exists, true);
assert.equal(await existe('voltou'), true);
assert.equal((await db.doc('inatividade/voltou').get()).exists, false, 'quem voltou deixa de estar avisado');
assert.equal((await db.doc('notifs/avisoVoltou').get()).exists, false, 'e o aviso sai da app');
assert.equal(await existe('soLink'), true, 'quem só usa a Pronex_Link não entra nesta política');
assert.equal((await db.doc('inatividade/soLink').get()).exists, false);
assert.equal(await existe('dono'), true, 'a conta do administrador nunca é apagada');
assert.equal((await db.doc('inatividade/dono').get()).exists, false);
console.log('Limpeza: prazos da política cumpridos (registo de auditoria, denúncias, contas paradas).');
assert.equal((await db.doc('erros/velho').get()).exists, false);
assert.equal((await db.doc('erros/novo').get()).exists, true);
assert.equal((await db.doc('sugestoes/velha').get()).exists, false);
assert.equal((await db.doc('duelos/velho').get()).exists, false);
assert.equal((await db.doc('duelos/novo').get()).exists, true);
assert.equal((await db.doc('salas/acabou').get()).exists, false);
assert.equal((await db.doc('salas/agora').get()).exists, true);
assert.match(o, /Limpeza: tutor 1 · atividade 1 · dispositivos 1 · mensagens 3 · grupos 2 \(antigos fechados: 1\) · duelos 1 · salas 1 · imagens 0 · suspensões 1 · relatórios antigos 2/, o);
assert.equal((await db.doc('data/users/velho/tutor').get()).exists, false);
assert.equal((await db.doc('data/users/velho/log_2026-10-01').get()).exists, false);
assert.equal((await db.doc('data/users/velho/dia_2026-10-01').get()).exists, true, 'o progresso fica');
assert.equal((await db.doc('utilizadores/velho').get()).get('dev'), undefined);
assert.equal((await db.doc('canais/g_apagado01/msgs/m1').get()).exists, false);
assert.equal((await db.doc('canais/g_orfao0001/msgs/m1').get()).exists, false);
assert.equal((await db.doc('canais/g_vivo0000000001/msgs/m1').get()).exists, true, 'os grupos vivos ficam');
assert.equal((await db.doc('canais/geral/msgs/m1').get()).exists, true, 'os canais públicos ficam');
assert.equal((await db.doc('grupos/g_apagado01').get()).exists, false);
assert.equal((await db.doc('grupos/g_curto0001').get()).exists, false, 'os grupos antigos de código curto fecham');
assert.equal((await db.doc('canais/g_curto0001/msgs/m1').get()).exists, false);
assert.equal((await db.doc('grupos/g_vivo0000000001').get()).exists, true);
assert.equal((await db.doc('bans/antigo').get()).exists, false);
assert.equal((await db.doc('bans/recente').get()).exists, true);
assert.equal((await db.doc('bans/definitivo').get()).exists, true);
console.log('Limpeza: tudo certo.');

// ---------- 9.14: limpeza de Trabalhos (conversas de contas apagadas, sessões, ligações, provas) ----------
{
  const M = (id, uid, por) => ({ id, uid, ...(por ? { por } : {}), texto: 'olá', em: Date.now() }), le = async (c) => (await db.doc(c).get()).data(), ha1 = async (c) => (await db.doc(c).get()).exists;
  await getAuth().importUsers(['lkA', 'lkB', 'lkSoEstudo', 'lkPediu'].map((uid) => ({ uid, email: uid.toLowerCase() + '@exemplo.pt' })));
  for (const u of ['lkA', 'lkB']) await db.doc('link_pessoas/' + u).set({ uid: u, nome: u });
  await db.doc('contasapagadas/lkPediu').set({ trabalhos: Timestamp.now() });
  const cv = async (id, uids) => { await db.doc('link_conversas/' + id).set({ id, pedidoId: 'pd_' + id, uids }); await db.doc('link_conversas/' + id + '/msgs/a').set(M('a', uids[0])); await db.doc('link_conversas/' + id + '/msgs/b').set(M('b', uids[1])); await db.doc('link_conversas/' + id + '/msgs/s').set(M('s', '', uids[1])); };
  await cv('cvViva', ['lkA', 'lkB']); await cv('cvEstudo', ['lkA', 'lkSoEstudo']); await cv('cvSaiu', ['lkA', 'lkApagada']); await cv('cvPediu', ['lkA', 'lkPediu']); await cv('cvNinguem', ['lkApagada', 'lkPediu']);
  const fut = Date.now() + 5 * 864e5, S = (id, x = {}) => ({ id, uid: 'lkA', titulo: 'T', quando: fut, duracao: 60, formato: 'escola', onde: '', lugares: 3, em: Date.now(), cancelada: false, oculto: false, ...x });
  await db.doc('link_sessoes/s1').set(S('s1', { onde: 'Biblioteca' }));
  await db.doc('link_inscricoes/s1_lkB').set({ id: 's1_lkB', sessaoId: 's1', dono: 'lkA', uid: 'lkB', em: Date.now() });
  await db.doc('link_lugares/solto').set({ id: 'solto', sessaoId: 's1' }); await db.doc('link_sessoesonde/apagada').set({ id: 'apagada', uid: 'lkA', onde: 'x' });
  await db.doc('link_ligacoes/lkA_lkB').set({ id: 'lkA_lkB', uids: ['lkA', 'lkB'], de: 'lkA', estado: 'aceite', em: 1 }); await db.doc('link_ligacoes/lkA_lkC').set({ id: 'lkA_lkC', uids: ['lkA', 'lkC'], de: 'lkA', estado: 'pendente', em: 1 });
  await db.doc('link_validacoes/v1').set({ alvo: 'lkPediu', uid: 'lkA', area: 'mat' }); await db.doc('link_validacoes/v2').set({ alvo: 'lkB', uid: 'lkA', area: 'mat' });
  await db.doc('link_denuncias/dAb').set({ estado: 'aberta', em: 1 }); await db.doc('link_denuncias/dRe').set({ estado: 'resolvida', em: 1 });
  for (const [k, em] of [['dAb', 1], ['dRe', 1], ['dFoi', Date.now()]]) await db.doc('link_provas/' + k).set({ cid: 'cvViva', msgs: [], em });
  // 9.15: quem apagou a conta em Estudar deixa de ter coisas em Trabalhos; as das outras pessoas e os trabalhos concluídos ficam
  const deles = [['link_pecas/x1', { uid: 'lkPediu' }], ['link_posts/x2', { uid: 'lkPediu', oculto: false }], ['link_avisos/x3', { para: 'lkPediu', de: 'lkA', lido: false }], ['link_recs/x4', { de: 'lkA', para: 'lkPediu' }], ['link_ligacoes/x5', { uids: ['lkA', 'lkPediu'], estado: 'aceite' }], ['link_pedidos/x6', { uid: 'lkPediu', estado: 'aberto' }], ['link_grupos/x7', { uid: 'lkPediu', nome: 'Sem ninguém' }], ['link_salas/gr~x8/msgs/m', { uid: 'lkPediu', texto: 'olá' }]];
  const ficam = [['link_pecas/y1', { uid: 'lkA' }], ['link_posts/y2', { uid: 'lkSoEstudo', oculto: false }], ['link_pedidos/y6', { uid: 'lkPediu', estado: 'concluido', freelancerUid: 'lkA' }], ['link_grupos/y7', { uid: 'lkPediu', nome: 'Com gente' }], ['link_membros/y7_lkA', { grupoId: 'y7', uid: 'lkA' }], ['link_grupos/x8', { uid: 'lkA' }], ['link_membros/x8_lkA', { grupoId: 'x8', uid: 'lkA' }], ['link_salas/gr~x8/msgs/n', { uid: 'lkA', texto: 'olá' }], ['link_pecas/y9', { uid: 'lkAntiga' }]];
  for (const [k, v] of deles.concat(ficam)) await db.doc(k).set(v);
  await db.doc('contasapagadas/lkAntiga').set({ trabalhos: Timestamp.fromMillis(Date.now() - 30 * 864e5) });   // já lá vai o prazo de procura
  await db.doc('link_denuncias/dVelhaAb').set({ estado: 'aberta', em: 1 }); await db.doc('link_moderacao/mVelha').set({ acao: 'x', em: Timestamp.fromMillis(1) }); await db.doc('link_moderacao/mNova').set({ acao: 'x', em: Timestamp.now() });
  let l = run('link-limpeza.mjs');
  assert.deepEqual(await Promise.all(deles.map(([k]) => ha1(k))), deles.map(() => false), 'o que era de quem apagou a conta sai todo');
  assert.deepEqual(await Promise.all(ficam.map(([k]) => ha1(k))), ficam.map(() => true), 'o que é dos outros fica');
  assert.match(l, /contasSaidas 1 /, l); assert.match(l, /perfisSemConta 0/, l);
  assert.deepEqual(await Promise.all(['link_denuncias/dRe', 'link_denuncias/dVelhaAb', 'link_moderacao/mVelha', 'link_moderacao/mNova'].map(ha1)), [false, true, false, true], 'denúncias tratadas e registo: 12 meses');
  assert.deepEqual(await Promise.all(['cvViva/msgs/a', 'cvViva/msgs/b', 'cvEstudo/msgs/b', 'cvSaiu/msgs/a', 'cvPediu/msgs/a'].map((c) => ha1('link_conversas/' + c))), [true, true, true, true, true], 'as mensagens de quem cá está ficam, e as de quem usa só Estudar também');
  assert.deepEqual(await Promise.all(['cvSaiu/msgs/b', 'cvSaiu/msgs/s', 'cvPediu/msgs/b', 'cvNinguem', 'cvNinguem/msgs/a'].map((c) => ha1('link_conversas/' + c))), [false, false, false, false, false]);
  assert.equal((await le('link_sessoes/s1')).onde, ''); assert.deepEqual(await le('link_sessoesonde/s1'), { id: 's1', uid: 'lkA', onde: 'Biblioteca' }); assert.equal(await ha1('link_sessoesonde/apagada'), false);
  const lugar = (await le('link_inscricoes/s1_lkB')).lugar; assert.ok(lugar); assert.deepEqual(await le('link_lugares/' + lugar), { id: lugar, sessaoId: 's1' }); assert.equal(await ha1('link_lugares/solto'), false);
  assert.deepEqual((await le('link_stats/ligacoes')).n, { lkA: 1, lkB: 1 });
  assert.deepEqual(await Promise.all(['dAb', 'dRe', 'dFoi'].map((k) => ha1('link_provas/' + k))), [true, false, false]);
  assert.deepEqual(await Promise.all(['v1', 'v2'].map((k) => ha1('link_validacoes/' + k))), [false, true]);
  l = run('link-limpeza.mjs');
  assert.match(l, /sitiosArrumados 0/, l); assert.match(l, /lugaresCriados 0/, l); assert.equal((await le('link_inscricoes/s1_lkB')).lugar, lugar, 'correr outra vez não muda nada');
  // travão: se quase todas as conversas parecessem de contas apagadas, não se apaga nenhuma
  for (let i = 0; i < 30; i++) { await db.doc('link_conversas/cvT' + i).set({ id: 'cvT' + i, pedidoId: 'p', uids: ['lkA', 'nao' + i] }); await db.doc('link_conversas/cvT' + i + '/msgs/x').set(M('x', 'nao' + i)); }
  run('link-limpeza.mjs'); assert.equal(await ha1('link_conversas/cvT3/msgs/x'), true);
  for (const c of ['link_pessoas', 'link_sessoes', 'link_sessoesonde', 'link_lugares', 'link_inscricoes', 'link_ligacoes', 'link_denuncias', 'link_provas', 'link_validacoes', 'link_pecas', 'link_posts', 'link_pedidos', 'link_grupos', 'link_membros', 'link_moderacao', 'contasapagadas']) for (const d of (await db.collection(c).get()).docs) await d.ref.delete();
  for (const d of (await db.collection('link_conversas').get()).docs) await db.recursiveDelete(d.ref);
  for (const d of await db.collection('link_salas').listDocuments()) await db.recursiveDelete(d);
  for (const u of ['lkA', 'lkB', 'lkSoEstudo', 'lkPediu']) await getAuth().deleteUser(u);
  console.log('Limpeza de Trabalhos: tudo certo.');
}

// ---------- 1.36: auditoria da base de dados (só lê) ----------
const antesAud = (await db.collection('perfis').get()).size;
await db.doc('perfis/mauNivel').set({ nick: 'Nível errado', xp: 50, wxp: 10, nivel: 7, streak: 0 });
await db.doc('config/ai').set({ key: 'chave-de-teste-nao-real', upd: 1 });
await db.doc('audit/velho').set({ acao: 'teste', por: 'adm', em: Timestamp.fromMillis(Date.now() - 400 * 864e5) });
await db.doc('utilizadores/parada').set({ uid: 'parada', anon: true, ultimo: Date.now() - 400 * 864e5 });
let aud = '';
try { aud = run('auditoria-bd.mjs'); assert.fail('a auditoria devia sair com código 1 quando há problemas'); }
catch (e) { if (e.code === 'ERR_ASSERTION') throw e; aud = String(e.stdout || ''); }
assert.match(aud, /## Auditoria da base de dados/, aud);
assert.match(aud, /config\/ai ainda guarda uma chave/, aud);
assert.match(aud, /perfil\(is\) com «nivel» fora do que as regras aceitam/, aud);
assert.match(aud, /Índices: \d+ de 8 consultas da app funcionam/, aud);
assert.ok(!aud.includes('chave-de-teste-nao-real'), 'a auditoria nunca mostra o valor de uma chave');
assert.ok(!aud.includes('Nível errado'), 'a auditoria nunca mostra nomes');
assert.equal((await db.collection('perfis').get()).size, antesAud + 1, 'a auditoria não apaga nada');
assert.equal((await db.doc('config/ai').get()).exists, true, 'a auditoria não apaga nada');
// 1.38: prazos da política de privacidade: conta o que passou do prazo, sem apagar
assert.match(aud, /1 registo\(s\) de auditoria com mais de 12 meses/, aud);
assert.match(aud, /1 conta\(s\) automáticas sem email paradas há mais de 12 meses/, aud);
assert.equal((await db.doc('audit/velho').get()).exists, true, 'a auditoria não apaga nada');
assert.equal((await db.doc('utilizadores/parada').get()).exists, true, 'a auditoria não apaga nada');
await db.doc('config/ai').delete(); await db.doc('perfis/mauNivel').delete(); await db.doc('audit/velho').delete(); await db.doc('utilizadores/parada').delete();
console.log('Auditoria: tudo certo.');
process.exit(0);
