// Lembretes com uma ideia: «Porque não treinares um pouco para o exame de Português?», «Porque não fazeres um logótipo?».
// Só recebe quem o ligou em Perfil › Definições. O pedido é uma entrada curta em data/users/{uid}/push → toks.lembrete: «d17.exames.portugues»
//   d = todos os dias, s = segunda, quarta e sexta · 17 = hora de Lisboa · objetivo · matéria em foco.
// Não se envia a quem já estudou hoje (dia_<data> com exercícios), nem mais do que um lembrete por pessoa e por dia.
// Os textos vêm de comum/sugestoes.js, o mesmo ficheiro que a app usa. Corre à hora certa (.github/workflows/pronex-lembretes.yml).
// Estado: config/lembretes { ultimo: «2026-12-23 17», dia: «2026-12-23», feitas: [8, 17] } — cada hora só se envia uma vez por dia.
// Corre também a seguir aos avisos (.github/workflows/pronex-avisos.yml), para haver mais corridas ao longo do dia.
import { createRequire } from 'node:module';
import { getMessaging } from 'firebase-admin/messaging';
import { FieldValue } from 'firebase-admin/firestore';
import { ligar } from './comum.mjs';

const { IDEIAS, OBJETIVOS, ordenar, texto } = createRequire(import.meta.url)('../../comum/sugestoes.js');
const HORAS = [8, 13, 17, 20], ATRASO = 4, SILENCIO = 22; // o GitHub atrasa as corridas (às vezes horas): um lembrete ainda sai até quatro horas depois, mas nunca depois das 22
export const NOMES = { mat: 'Matemática', filosofia: 'Filosofia', portugues: 'Português', ingles: 'Inglês', desenho: 'Desenho', teologia: 'EMR', modelacao3d: 'Modelação 3D', python: 'Python', psicologia: 'Psicologia', hca: 'História da Arte' };

const agora = new Date(process.env.AGORA ? +process.env.AGORA : Date.now());
const lx = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23', weekday: 'short' }).formatToParts(agora).map((p) => [p.type, p.value]));
const hoje = `${lx.year}-${lx.month}-${lx.day}`, hora = +lx.hour, diaUtil = ['Mon', 'Wed', 'Fri'].includes(lx.weekday);

export function ler(v) {
  const m = /^([ds])(\d{1,2})\.([a-z]+)\.([a-z0-9]+)$/.exec(String(v || ''));
  return m && HORAS.includes(+m[2]) && OBJETIVOS.some((o) => o.id === m[3]) && NOMES[m[4]] ? { f: m[1], h: +m[2], quer: m[3], mat: m[4] } : null;
}
// uma ideia por dia, a andar à roda: duas pessoas com o mesmo objetivo não recebem sempre a mesma
export function escolher(l, uid) {
  const n = [...uid].reduce((s, c) => s + c.charCodeAt(0), 0), dia = Math.floor(agora / 864e5), L = ordenar({ quer: [l.quer], dia }).filter((i) => i.quer.includes(l.quer) && !i.so);
  return L[(dia + n) % L.length] || IDEIAS[0];
}

async function main() {
  const abertas = hora < SILENCIO ? HORAS.filter((h) => h <= hora && hora - h < ATRASO) : [];
  if (!abertas.length) { console.log('Fora das horas dos lembretes.'); return; }
  const { app, db } = ligar(), estado = db.doc('config/lembretes'), e0 = await estado.get(), feitas = e0.get('dia') === hoje ? e0.get('feitas') || [] : [];
  const porEnviar = abertas.filter((h) => !feitas.includes(h) && e0.get('ultimo') !== hoje + ' ' + h);
  if (!porEnviar.length) { console.log('Os lembretes desta hora já foram enviados.'); return; }
  const fcm = process.env.PUSH_SECO ? null : getMessaging(app);
  let pediram = 0, jaEstudou = 0, enviados = 0, falhados = 0;
  for (const col of await db.collection('data').doc('users').listCollections()) {
    const p = await col.doc('push').get(), toks = p.exists ? p.get('toks') || {} : {}, l = ler(toks.lembrete);
    if (!l || !porEnviar.includes(l.h) || (l.f === 's' && !diaUtil)) continue;
    pediram++;
    const d = await col.doc('dia_' + hoje).get(); if (d.exists && (d.get('items') || []).length) { jaEstudou++; continue; }
    const i = escolher(l, col.id), tokens = Object.entries(toks).filter(([k, t]) => k !== 'lembrete' && typeof t === 'string' && t.length > 20);
    for (const [dev, token] of tokens) {
      const msg = { token, data: { titulo: texto(i.t, NOMES[l.mat]).slice(0, 80), texto: texto(i.p, NOMES[l.mat]).slice(0, 300), id: 'lembrete-' + i.id }, webpush: { headers: { Urgency: 'normal', TTL: '14400' } } };
      if (!fcm) { enviados++; if (process.env.MOSTRAR) console.log(msg.data.titulo); continue; }
      try { await fcm.send(msg); enviados++; } catch (e) {
        falhados++;
        if (/registration-token-not-registered|invalid-registration-token/.test(e.code || '')) await col.doc('push').update({ ['toks.' + dev]: FieldValue.delete() }).catch(() => {});
      }
    }
  }
  await estado.set({ ultimo: hoje + ' ' + porEnviar[porEnviar.length - 1], dia: hoje, feitas: [...feitas, ...porEnviar] }, { merge: true });
  console.log(`Lembretes das ${porEnviar.join(' e ')} h: ${pediram} pedidos · já tinham estudado: ${jaEstudou} · enviados: ${enviados} · falhados: ${falhados}`);
}
if (process.argv[1] && process.argv[1].endsWith('lembretes.mjs')) main().then(() => process.exit(0)).catch((e) => { console.error('Erro:', e.message); process.exit(1); });
