// Repõe uma cópia feita por copia.mjs (depois de decifrada, ver LEIA-ME.md).
// Por segurança só escreve no emulador. Para a base de dados real é preciso escrever de propósito
// RESTAURAR_CONFIRMO=restaurar-base-real, e isso substitui os documentos com o mesmo caminho.
// 9.14: quem apagou a conta depois da cópia não volta. Contam duas coisas: a lista contasapagadas (escrita quando alguém apaga a conta
// em Estudar ou os dados dos Trabalhos) e as contas que ainda existem para entrar.
import { readFileSync } from 'node:fs';
import { Timestamp, GeoPoint } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { ligar } from './comum.mjs';

const origem = process.argv[2];
if (!origem) { console.error('Uso: node restaurar.mjs copia.json'); process.exit(1); }
if (!process.env.FIRESTORE_EMULATOR_HOST && process.env.RESTAURAR_CONFIRMO !== 'restaurar-base-real') {
  console.error('Recusado: sem emulador, é preciso RESTAURAR_CONFIRMO=restaurar-base-real.');
  process.exit(1);
}
const { app, db } = ligar();

function valor(v) {
  if (Array.isArray(v)) return v.map(valor);
  if (v && typeof v === 'object') {
    if (typeof v.__ts === 'number') return Timestamp.fromMillis(v.__ts);
    if (Array.isArray(v.__geo)) return new GeoPoint(v.__geo[0], v.__geo[1]);
    if (typeof v.__ref === 'string') return db.doc(v.__ref);
    if (typeof v.__bytes === 'string') return Buffer.from(v.__bytes, 'base64');
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, valor(x)]));
  }
  return v;
}

const copia = JSON.parse(readFileSync(origem, 'utf8'));
if (copia.app !== 'Pronex_Study') { console.error('Este ficheiro não é uma cópia da Pronex_Study.'); process.exit(1); }

// ---------- de quem é cada documento ----------
const FEITA = Date.parse(copia.feitaEm) || 0;
const POR_ID = new Set(['utilizadores', 'perfis', 'consent', 'premios', 'inatividade', 'link_pessoas', 'link_privado', 'link_sus', 'link_pedidosprof']);
// documentos que só fazem sentido com as duas pessoas
const PARES = { duelos: ['a', 'b'], link_ligacoes: ['uids'], link_avisos: ['para', 'de'], link_recs: ['de', 'para'], link_validacoes: ['uid', 'alvo'], link_testemunhos: ['uid', 'alvo'], link_visitas: ['uid', 'alvo'], link_vistos: ['uid', 'para'], notifs: ['alvo'] };
function donos(caminho, v) {
  const p = caminho.split('/'), col = p[0];
  if (col === 'data' && p[1] === 'users') return p[2] ? [p[2]] : [];
  if (POR_ID.has(col)) return [p[1]];
  if (!v || typeof v !== 'object') return [];
  if (PARES[col]) return PARES[col].flatMap((k) => (Array.isArray(v[k]) ? v[k] : [v[k]])).filter((x) => typeof x === 'string' && x && x !== 'todos');
  if (col === 'link_pedidos' && v.estado === 'concluido') return [];   // um trabalho feito é também de quem o fez: fica, sem o nome
  if (col === 'link_conversas' && p.length === 2) return [];            // a conversa é das duas pessoas; as mensagens veem-se uma a uma
  return [v.uid || v.por || v.by || v.dono].filter((x) => typeof x === 'string' && x && x !== 'limpeza');
}
const saiu = new Map((await db.collection('contasapagadas').get()).docs.map((d) => [d.id, { estudar: d.get('estudar')?.toMillis?.() || 0, trabalhos: d.get('trabalhos')?.toMillis?.() || 0 }]));
let existe = null;   // as contas que ainda entram; null = não foi possível saber (sem o emulador de contas)
if (!process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST) {
  existe = new Set(); let pagina; do { const r = await getAuth(app).listUsers(1000, pagina); r.users.forEach((u) => existe.add(u.uid)); pagina = r.pageToken; } while (pagina);
  if (!existe.size) existe = null;
}
const foi = (uid, link) => (existe && !existe.has(uid)) || (saiu.get(uid)?.[link ? 'trabalhos' : 'estudar'] || 0) > FEITA;
const naoVolta = (caminho, v) => donos(caminho, v).some((u) => foi(u, caminho.startsWith('link_')));
// nos grupos e nas salas, sai só o nome de quem já não tem conta
function semQuemSaiu(caminho, v) { if (/^(grupos|salas)\/[^/]+$/.test(caminho) && v && v.membros) for (const u of Object.keys(v.membros)) if (foi(u, false)) delete v.membros[u]; return v; }

let n = 0, ficaram = 0;
let lote = db.batch();
let noLote = 0;
async function guardar(ref, dados) {
  lote.set(ref, dados);
  n++;
  if (++noLote === 400) { await lote.commit(); lote = db.batch(); noLote = 0; }
}
async function colecao(col, itens) {
  for (const it of itens) {
    const ref = col.doc(it.id);
    if (it.dados && naoVolta(ref.path, it.dados)) ficaram++;
    else if (it.dados) await guardar(ref, valor(semQuemSaiu(ref.path, it.dados)));
    for (const [nome, sub] of Object.entries(it.sub || {})) await colecao(ref.collection(nome), sub);
  }
}

for (const [nome, itens] of Object.entries(copia.colecoes)) if (nome !== 'contasapagadas') await colecao(db.collection(nome), itens);
if (noLote) await lote.commit();
console.log(`Restaurados ${n} documentos da cópia de ${copia.feitaEm}.${ficaram ? ` De contas entretanto apagadas, ${ficaram} não voltaram.` : ''}`);
process.exit(0);
