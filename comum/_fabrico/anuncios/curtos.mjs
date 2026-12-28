/* PRONEX · anuncios/curtos.mjs (9.6) — as versões curtas dos quatro vídeos da primeira vez (menos de 30 segundos), cortadas dos vídeos já publicados.
   Uso: node curtos.mjs [nome…]   Escreve comum/videos/NOME-curto.mp4, -curto-v.mp4, .webp e .vtt (as legendas seguem o corte). O vídeo completo fica sempre à mão.
   LEVES=1 node curtos.mjs → as versões leves dos vídeos completos (NOME-leve.mp4 e NOME-v-leve.mp4, abaixo de 3 MB), para quem tem a rede fraca.
   Cada corte é [início, fim] em segundos, no fim de uma frase: a voz nunca fica a meio e a música passa de um pedaço para o outro sem salto. */
import { execFileSync } from 'node:child_process'; import { readFileSync, writeFileSync, copyFileSync } from 'node:fs'; import path from 'node:path';
const V = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../videos') + '/', ff = a => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a.map(String)], { stdio: 'inherit' });
const LEVES = !!process.env.LEVES, C = JSON.parse(readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'curtos.json'), 'utf8')), P = .3;
const s = t => t.split(':').reduce((a, b) => a * 60 + +b, 0), h = t => { const m = Math.max(0, t); return '00:' + String(Math.floor(m / 60)).padStart(2, '0') + ':' + (m % 60).toFixed(3).padStart(6, '0'); };
for (const nome of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(C)) {
  const L = C[nome], sai = V + nome + '-curto';
  if (LEVES) { for (const v of ['', '-v']) {
    const e = V + nome + v + '.mp4', dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', e]), kb = Math.min(420, Math.floor(2.85 * 8 * 1024 / dur) - 34), log = '/tmp/leve-' + nome + v, vf = (v ? 'scale=406:-2' : 'scale=720:-2') + ':flags=lanczos,fps=24', c = ['-c:v', 'libx264', '-preset', 'medium', '-threads', 2, '-tune', 'animation', '-pix_fmt', 'yuv420p', '-b:v', kb + 'k', '-passlogfile', log];
    ff(['-i', e, '-vf', vf, ...c, '-pass', 1, '-an', '-f', 'null', '-']); ff(['-i', e, '-vf', vf, ...c, '-pass', 2, '-c:a', 'aac', '-b:a', '32k', '-ac', 1, '-movflags', '+faststart', V + nome + v + '-leve.mp4']); console.log(nome + v, dur.toFixed(0) + ' s', kb + ' kb/s'); } continue; }
  for (const v of ['', '-v']) {
    // um pedaço de cada vez à entrada (-ss antes de -i): o vídeo completo nunca fica todo em memória
    const G = P / 2, e = L.map(([a, b], i) => [i ? a - G : a, b + (i < L.length - 1 ? G : 0)]), f = L.map(([a, b], i) => `[${i}:v]trim=${(a - e[i][0]).toFixed(3)}:${(b - e[i][0]).toFixed(3)},setpts=PTS-STARTPTS[v${i}];[${i}:a]asetpts=PTS-STARTPTS[a${i}];`).join('')
      + L.map((_, i) => `[v${i}]`).join('') + `concat=n=${L.length}:v=1:a=0[v];` + L.slice(1).reduce((t, _, i) => t + `${i ? `[m${i}]` : '[a0]'}[a${i + 1}]acrossfade=d=${P}:c1=tri:c2=tri[m${i + 1}];`, '') + `[m${L.length - 1}]afade=t=in:d=0.25[a]`;
    ff([...e.flatMap(([a, b]) => ['-ss', a.toFixed(3), '-t', (b - a).toFixed(3), '-i', V + nome + v + '.mp4']), '-filter_complex', f, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-threads', 2, '-crf', 27, '-tune', 'animation', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '96k', sai + v + '.mp4']);
    copyFileSync(V + nome + v + '.webp', sai + v + '.webp');
  }
  let n = 0, t0 = 0, o = 'WEBVTT\n'; const Q = [...readFileSync(V + nome + '.vtt', 'utf8').matchAll(/(\d\d:\d\d:\d\d\.\d+) --> (\d\d:\d\d:\d\d\.\d+)\n([\s\S]*?)(?=\n\n|\s*$)/g)];
  for (const [a, b] of L) { for (const [, x, y, txt] of Q) if (s(x) >= a - .05 && s(y) <= b + .05) o += `\n${++n}\n${h(s(x) - a + t0)} --> ${h(s(y) - a + t0)}\n${txt.replace(/<([\d:.]+)>/g, (_, q) => '<' + h(s(q) - a + t0) + '>')}\n`; t0 += b - a; }
  writeFileSync(sai + '.vtt', o); console.log(nome, t0.toFixed(1) + ' s', n + ' legendas');
}
