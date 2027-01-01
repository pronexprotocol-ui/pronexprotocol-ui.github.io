/* PRONEX · anuncios/filma.mjs — grava os vídeos.
   Uso: node filma.mjs [nomes separados por vírgulas]   (sem nomes: todos)      SO=segundos,… → só fotografa esses instantes para prova/ · CAPAS=1 → só faz as capas
   Precisa do Chrome, do ffmpeg e das músicas em MUSICAS (pasta com os ficheiros do banco; ver LEIA-ME.md). */
import { createRequire } from 'node:module'; import { spawn, execFileSync } from 'node:child_process'; import { mkdirSync, writeFileSync, rmSync } from 'node:fs'; import path from 'node:path';
const AQUI = path.dirname(new URL(import.meta.url).pathname), RAIZ = path.resolve(AQUI, '../../..'), SAI = process.env.SAI || path.join(RAIZ, 'comum/videos'), { chromium } = createRequire(RAIZ + '/.github/pronex/app/')('playwright-core'), VOZES = process.env.VOZES || '/home/claude/voz/marca', MUS = process.env.MUSICAS || '/home/claude/som/cc0/freepd.com';
// [música, segundo em que entra]
const MUSICA = { 'materia-mat': ['Beat One', 0], 'materia-filosofia': ['Think About It', 0], 'materia-portugues': ['Be Chillin', 0], 'materia-ingles': ['City Sunshine', 0], 'materia-desenho': ['Painting Room', 0], 'materia-teologia': ['Inspiration', 0], 'materia-modelacao3d': ['Blippy Trance', 0], 'materia-python': ['Bit Bit Loop', 0], 'materia-psicologia': ['Big Eyes', 0], 'materia-hca': ['The Celebrated Minuet', 0], marca: ['Funkeriffic', 0], 'marca-en': ['Funkeriffic', 0], 'marca-voz': ['Funkeriffic', 0], 'boas-vindas': ['Take the Ride', 0], personagem: ['City Sunshine', 0] };
const nomes = (process.argv[2] || Object.keys(MUSICA).filter(n => !['personagem', 'marca', 'marca-voz'].includes(n)).join(',')).split(','), FPS = 60, SO = process.env.SO, PORTA = process.env.PORTA || 8000;
// CENA: pasta com os 173 fotogramas da peça a montar-se (figuras/interpola.py); serve-se à parte porque não vai para o site
const CENA = process.env.CENA || '/home/claude/an/cena60', GIRA = process.env.GIRA || '/home/claude/an/gira180';
const b = await chromium.launch({ executablePath: process.env.PW_EXE || '/usr/bin/google-chrome' }), p = await (await b.newContext()).newPage(); p.on('console', m => { if (m.type() === 'error') console.log('!', m.text()); }); for (const [d, de] of [['cena60', CENA], ['gira180', GIRA]]) await p.route('**/' + d + '/*', r => r.fulfill({ path: path.join(de, path.basename(new URL(r.request().url()).pathname)), contentType: 'image/webp' })); p.on('pageerror', e => console.log('ERRO', e.message));
await p.goto(`http://localhost:${PORTA}/comum/_fabrico/anuncios/palco.html`); mkdirSync(SAI, { recursive: true });
// a capa: um desenho próprio, não um fotograma apanhado a meio
const capa = async (nome, sai) => { if (nome === 'personagem') return; const x = sai + '.png'; writeFileSync(x, Buffer.from(await p.evaluate(n => fotoCapa(n), nome), 'base64')); execFileSync('python3', ['-c', `from PIL import Image; Image.open('${x}').convert('RGB').save('${sai}.webp', quality=86, method=6)`]); rmSync(x); };
for (const nome of nomes) for (const f of (process.env.FORMATO || 'h,v').split(',')) {
  const I = await p.evaluate(([n, f]) => prepara(n, f), [nome, f]), sai = path.join(SAI, nome + (f === 'v' ? '-v' : ''));
  if (process.env.CAPAS) { await capa(nome, sai); continue; }
  if (SO) { mkdirSync(AQUI + '/prova', { recursive: true }); for (const s of SO.split(',')) writeFileSync(`${AQUI}/prova/${nome}-${f}-${s}.jpg`, Buffer.from(await p.evaluate(s => foto(s), +s), 'base64')); continue; }
  const [mus, ini] = MUSICA[nome], N = Math.round(I.dur * FPS), ev = I.eventos, fim = I.dur;
  const ent = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-ss', ini, '-i', `${MUS}/${mus}.mp3`]; I.eventos.sort((a, b) => a[0] - b[0]); ev.forEach(e => ent.push('-i', `${RAIZ}/comum/sons/${e[1]}.mp3`));
  // com voz de guia (marca-voz): cada frase entra no seu segundo e a música baixa enquanto ele fala
  const fala = I.falas || [], nv = ev.length + 2; fala.forEach(x => ent.push('-i', `${VOZES}/${String(x[1]).padStart(2, '0')}.wav`));
  const voz = fala.length ? fala.map((x, i) => `[${nv + i}:a]aresample=44100,adelay=${Math.round(x[0] * 1000)}:all=1[f${i}];`).join('') + `${fala.map((_, i) => `[f${i}]`).join('')}amix=inputs=${fala.length}:duration=longest:normalize=0,highpass=f=85,equalizer=f=220:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1.1:g=3.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=140:makeup=2,loudnorm=I=-15.5:TP=-1.5,aresample=44100,apad,atrim=0:${fim},aformat=channel_layouts=stereo,asplit[vz][vk];[m0][vk]sidechaincompress=threshold=0.02:ratio=7:attack=30:release=420[m];` : '[m0]anull[m];';
  const fc = `[1:a]atrim=0:${fim},loudnorm=I=${fala.length ? -21 : -19}:TP=-2,aresample=44100,aformat=channel_layouts=stereo,afade=t=in:d=0.3,afade=t=out:st=${(fim - 1.4).toFixed(2)}:d=1.4[m0];` + voz + ev.map((e, i) => `[${i + 2}:a]aresample=44100,volume=${fala.length ? .34 : .55},adelay=${Math.round(e[0] * 1000)}:all=1[s${i}];`).join('') + `[m]${ev.map((_, i) => `[s${i}]`).join('')}${fala.length ? '[vz]' : ''}amix=inputs=${ev.length + 1 + (fala.length ? 1 : 0)}:duration=first:normalize=0,alimiter=limit=0.9[a]`;
  const ff = spawn('ffmpeg', [...ent, '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-vf', 'scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709', '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-tune', 'animation', '-refs', 4, '-level', '4.0', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '128k', '-t', fim, sai + '.mp4'].map(String), { stdio: ['pipe', 'inherit', 'inherit'] });
  const acaba = new Promise((ok, mal) => ff.on('close', c => (c ? mal(new Error('ffmpeg ' + c)) : ok())));
  for (let i = 0; i < N; i += 10) { const l = await p.evaluate(([i, n, fps]) => Array.from({ length: n }, (_, k) => foto((i + k) / fps)), [i, Math.min(10, N - i), FPS]); for (const x of l) if (!ff.stdin.write(Buffer.from(x, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await acaba;
  await capa(nome, sai);
  if (nome === 'boas-vindas') execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', sai + '.mp4', '-vf', f === 'v' ? 'scale=540:-2' : 'scale=854:-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '64k', sai + '-leve.mp4']);
  console.log(path.basename(sai), I.dur.toFixed(1) + ' s');
}
await b.close();
