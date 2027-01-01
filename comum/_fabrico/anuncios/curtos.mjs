/* PRONEX · anuncios/curtos.mjs (9.16) — as versões leves das quatro apresentações (NOME-leve.mp4 e NOME-v-leve.mp4, abaixo de 3 MB), para quem tem a rede fraca.
   Uso: [SAI=<pasta>] node curtos.mjs [nome…]
   As versões curtas da primeira vez já não se cortam daqui: gravam-se com CURTO=1 node filma-apresenta.mjs, a partir de cenas inteiras (curtos.json), para a voz, a música e as passagens ficarem certas. */
import { execFileSync } from 'node:child_process'; import path from 'node:path';
const V = (process.env.SAI || path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../videos')) + '/', ff = a => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a.map(String)], { stdio: 'inherit' });
const TODOS = ['estudar', 'trabalhos', 'comunidade', 'marca'].flatMap(n => [n, n + '-en']);
for (const nome of process.argv.slice(2).length ? process.argv.slice(2) : TODOS) for (const v of ['', '-v']) {
  const e = V + nome + v + '.mp4', dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', e]), kb = Math.min(420, Math.floor(2.85 * 8 * 1024 / dur) - 34), log = '/tmp/leve-' + nome + v, vf = (v ? 'scale=406:-2' : 'scale=720:-2') + ':flags=lanczos,fps=24', c = ['-c:v', 'libx264', '-preset', 'medium', '-threads', 2, '-tune', 'animation', '-pix_fmt', 'yuv420p', '-b:v', kb + 'k', '-passlogfile', log];
  ff(['-i', e, '-vf', vf, ...c, '-pass', 1, '-an', '-f', 'null', '-']); ff(['-i', e, '-vf', vf, ...c, '-pass', 2, '-c:a', 'aac', '-b:a', '32k', '-ac', 1, '-movflags', '+faststart', V + nome + v + '-leve.mp4']); console.log(nome + v, dur.toFixed(0) + ' s', kb + ' kb/s');
}
