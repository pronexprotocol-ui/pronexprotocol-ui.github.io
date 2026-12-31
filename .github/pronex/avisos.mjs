// Envia por Firebase Cloud Messaging os avisos novos da coleção notifs.
// Corre de 10 em 10 minutos (.github/workflows/pronex-avisos.yml).
// Estado: config/pushEstado { ate: Timestamp } — só envia avisos criados depois disso.
import { getMessaging } from 'firebase-admin/messaging';
import { Timestamp, FieldValue } from 'firebase-admin/firestore';
import { ligar } from './comum.mjs';
import { esconder, repor } from './ocultos.mjs';

const { app, db } = ligar();
const fcm = process.env.PUSH_SECO ? null : getMessaging(app);
const estadoRef = db.doc('config/pushEstado');

async function tokensPorAluno() {
  const out = new Map(); // uid -> [{dev, tok}]
  const cols = await db.collection('data').doc('users').listCollections();
  const docs = await Promise.all(cols.map((c) => c.doc('push').get()));
  docs.forEach((d, i) => {
    if (!d.exists) return;
    const toks = d.get('toks') || {};
    const l = Object.entries(toks).filter(([dev, t]) => dev !== 'lembrete' && typeof t === 'string' && t.length > 20).map(([dev, tok]) => ({ dev, tok }));
    if (l.length) out.set(cols[i].id, l);
  });
  return out;
}

// 1.26: com denúncias de 3 pessoas diferentes, a publicação, o comentário ou a mensagem fica escondida
// (oculto: true) para todos menos o autor e o administrador, até o administrador decidir no painel.
// Só esta tarefa e a moderação escrevem «oculto»: as regras não deixam as outras contas mudá-lo.
// 9.14: o texto e a imagem ficam guardados à parte (ver ocultos.mjs).
const LIMITE_DENUNCIAS = 3;
export async function ocultarDenunciados() {
  const desde = Date.now() - 30 * 864e5;
  const snap = await db.collection('denuncias').where('ts', '>', desde).get();
  const alvos = new Map(); // caminho -> Set(quem denunciou)
  snap.docs.forEach((d) => {
    const v = d.data();
    let c = '';
    if (v.tipo === 'post' && v.post) c = 'posts/' + v.post;
    else if (v.tipo === 'com' && v.post && v.com) c = 'posts/' + v.post + '/coments/' + v.com;
    else if ((v.tipo === 'msg' || (!v.tipo && v.msg)) && v.canal && v.msg) c = 'canais/' + v.canal + '/msgs/' + v.msg;
    if (!c || !v.by) return;
    if (!alvos.has(c)) alvos.set(c, new Set());
    alvos.get(c).add(v.by);
  });
  let ocultos = 0;
  for (const [c, quem] of alvos) {
    if (quem.size < LIMITE_DENUNCIAS) continue;
    const ref = db.doc(c);
    const doc = await ref.get();
    if (!doc.exists || doc.get('oculto') === true || doc.get('revisto') === true) continue;
    await esconder(db, doc, true);
    ocultos++;
  }
  const r = await repor(db);
  console.log(`Denúncias: ${snap.size} · conteúdos escondidos agora: ${ocultos} · voltaram a aparecer: ${r.repostos}`);
  return ocultos;
}

// 9.14: quando alguém denuncia uma conversa, as últimas mensagens ficam guardadas em link_provas/{denúncia}. Se a outra pessoa
// as apagar a seguir, a moderação continua a ver o que se passou. Só conta a denúncia de quem está na conversa.
export async function guardarProvas() {
  let n = 0;
  for (const d of (await db.collection('link_denuncias').where('em', '>', Date.now() - 3 * 864e5).get()).docs) {
    const v = d.data(), cid = String(v.alvo || '').split('/')[0], sala = v.tipo === 'salamsg';
    if (v.estado !== 'aberta' || !['msg', 'conversa', 'salamsg'].includes(v.tipo) || !/^[A-Za-z0-9_~-]{1,300}$/.test(cid)) continue;
    const prova = db.doc('link_provas/' + d.id); if ((await prova.get()).exists) continue;
    const casa = db.doc((sala ? 'link_salas/' : 'link_conversas/') + cid);
    if (!sala) { const c = await casa.get(); if (!c.exists || !(c.get('uids') || []).includes(v.uid)) continue; }
    else { const [tp, ref] = cid.split('~'); if (tp === 'gr') { if (!(await db.doc('link_membros/' + ref + '_' + v.uid).get()).exists) continue; } else { const p = (await db.doc('link_pedidos/' + ref).get()).data(); if (!p || ![p.uid, p.freelancerUid, ...Object.keys(p.equipa || {})].includes(v.uid)) continue; } }
    let peso = 0; const msgs = (await casa.collection('msgs').orderBy('em', 'desc').limit(20).get()).docs.map((x) => {
      const m = x.data(), img = String(m.img || ''), cabe = peso + img.length < 600000; if (cabe) peso += img.length;
      return { id: x.id, uid: String(m.uid || ''), texto: String(m.texto || '').slice(0, 1000), img: cabe ? img : '', temImg: !!img, em: Number(m.em) || 0 };
    }).reverse();
    await prova.set({ cid, msgs, em: Date.now() }); n++;
  }
  if (n) console.log('Provas guardadas: ' + n);
  return n;
}

const ESTRAGADO = new Set(['messaging/registration-token-not-registered', 'messaging/invalid-registration-token', 'messaging/invalid-argument']);

async function main() {
  const est = await estadoRef.get();
  const agora = Timestamp.now();
  if (!est.exists) {
    // Primeira vez: começa agora, para não enviar avisos antigos.
    await estadoRef.set({ ate: agora, atualizado: agora });
    console.log('Primeira execução: a partir de agora os avisos novos são enviados.');
    return;
  }
  const ate = est.get('ate');
  const snap = await db.collection('notifs').where('criadoEm', '>', ate).orderBy('criadoEm').limit(20).get();
  if (snap.empty) { console.log('Sem avisos novos.'); return; }

  const tokens = await tokensPorAluno();
  let enviados = 0, falhados = 0, removidos = 0, ultimo = ate;
  for (const n of snap.docs) {
    const v = n.data();
    const alvos = v.alvo === 'todos' ? [...tokens.keys()] : (tokens.has(v.alvo) ? [v.alvo] : []);
    const lista = alvos.flatMap((uid) => tokens.get(uid).map((x) => ({ uid, ...x })));
    for (let i = 0; i < lista.length; i += 500) {
      const parte = lista.slice(i, i + 500);
      const msgs = parte.map((x) => ({
        token: x.tok,
        data: { titulo: String(v.titulo || 'Pronex_Study').slice(0, 80), texto: String(v.texto || '').slice(0, 300), id: n.id },
        webpush: { headers: { Urgency: 'high', TTL: '86400' } },
      }));
      if (!fcm) { enviados += msgs.length; continue; }
      const r = await fcm.sendEach(msgs);
      for (let k = 0; k < r.responses.length; k++) {
        const res = r.responses[k];
        if (res.success) { enviados++; continue; }
        falhados++;
        if (res.error && ESTRAGADO.has(res.error.code)) {
          const x = parte[k];
          await db.doc('data/users/' + x.uid + '/push').update({ ['toks.' + x.dev]: FieldValue.delete() }).catch(() => {});
          removidos++;
        }
      }
    }
    ultimo = v.criadoEm;
  }
  await estadoRef.set({ ate: ultimo, atualizado: agora });
  console.log(`Avisos: ${snap.size} · enviados: ${enviados} · falhados: ${falhados} · tokens antigos removidos: ${removidos}`);
}

ocultarDenunciados().catch((e) => console.error('Denúncias:', e.message)).then(guardarProvas).catch((e) => console.error('Provas:', e.message)).then(main).then(() => process.exit(0)).catch((e) => { console.error('Erro:', e.message); process.exit(1); });
