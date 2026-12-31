// O que a moderação esconde (9.14): o texto e a imagem ficam guardados à parte, em ocultos/{caminho com «~»}, para quem escreveu
// e para a moderação. Ao voltar a mostrar, regressam ao documento tal como estavam.
import { Timestamp } from 'firebase-admin/firestore';

export const chaveDe = (caminho) => caminho.split('/').join('~');
export const caminhoDe = (chave) => chave.split('~').join('/');
const TEM = (d) => String(d.get('text') || '') !== '' || String(d.get('img') || '') !== '';

// Tira o texto e a imagem de um documento e guarda-os à parte, no mesmo lote. Devolve true se havia o que tirar.
export async function esconder(db, doc, marcar) {
  const muda = { ...(marcar ? { oculto: true, ocultoEm: Timestamp.now() } : {}) };
  const lote = db.batch(), tem = TEM(doc);
  if (tem) {
    lote.set(db.doc('ocultos/' + chaveDe(doc.ref.path)), { uid: String(doc.get('uid') || ''), text: String(doc.get('text') || ''), img: String(doc.get('img') || ''), em: Timestamp.now() });
    muda.text = ''; if (doc.get('img') !== undefined) muda.img = '';
  }
  if (Object.keys(muda).length) { lote.update(doc.ref, muda); await lote.commit(); }
  return tem;
}

// O que a moderação voltou a mostrar recupera o texto; o que foi apagado deixa de estar guardado.
export async function repor(db) {
  let repostos = 0, saidos = 0;
  for (const o of (await db.collection('ocultos').get()).docs) {
    const alvo = await db.doc(caminhoDe(o.id)).get();
    if (alvo.exists && alvo.get('oculto') === true) continue;
    const lote = db.batch();
    if (alvo.exists) { if (!TEM(alvo)) { lote.update(alvo.ref, { text: o.get('text') || '', ...(alvo.get('img') !== undefined ? { img: o.get('img') || '' } : {}) }); repostos++; } }
    else saidos++;
    lote.delete(o.ref); await lote.commit();
  }
  return { repostos, saidos };
}

// Uma vez por dia: passa para o formato novo o que foi escondido antes da 9.14.
export async function antigos(db) {
  let n = 0; const ver = async (q) => { for (const d of (await q.where('oculto', '==', true).get()).docs) if (await esconder(db, d, false)) n++; };
  await ver(db.collection('posts'));
  for (const p of await db.collection('posts').listDocuments()) await ver(p.collection('coments'));
  for (const c of await db.collection('canais').listDocuments()) await ver(c.collection('msgs'));
  return n;
}
