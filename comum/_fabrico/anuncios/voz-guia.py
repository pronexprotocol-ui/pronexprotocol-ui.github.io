# PRONEX · a voz de guia dos vídeos de apresentação e os movimentos da boca do personagem, som a som.
# Uso: VOZ=<pasta do Kokoro pt-PT> python3 voz-guia.py servicos|estudar|trabalhos|comunidade <pasta para os .wav>
#      VOZEN=<pasta do Kokoro oficial> python3 voz-guia.py servicos-en … → a mesma voz (mesmo timbre), em inglês. No guião inglês, {palavra} marca o sítio a que corresponde a palavra portuguesa que as cenas procuram.
# Voz: Kokoro em português de Portugal (modelo logus2k/kokoro_tts_eu_pt, licença Apache-2.0) com o timbre «am_puck» e a maneira de falar «am_fenrir» do Kokoro oficial (Apache-2.0).
# A entoação (perguntas que soam a perguntas, exclamações, pausas) vem de entoa.py. No guião, *palavra* leva mais força.
# O modelo diz quanto dura cada som: daí saem o segundo em que começa cada palavra e a boca a 60 por segundo.
import sys, os, json, re, subprocess, numpy as np, soundfile as sf
A = os.path.dirname(os.path.abspath(__file__)); nome, sai = sys.argv[1], sys.argv[2]; os.makedirs(sai, exist_ok=True); D = os.environ.get('VOZ', '/home/claude/voz2'); sys.path[:0] = [D, A]; EN = nome.endswith('-en')
if EN: import fala_en as fala
else: import fala
from entoa import entoa
Z = np.load(D + '/ko/voices-v1.0.bin'); fala.P = Z[os.environ.get('TIMBRE', 'am_puck')].copy(); fala.P[..., 128:] = Z[os.environ.get('MODO', 'am_fenrir')][..., 128:]; RITMO = float(os.environ.get('RITMO', .98 if EN else 1)); VIDA = float(os.environ.get('VIDA', 1.06))
# como se dizem as palavras que o conversor de sons não conhece bem
DIZ = json.load(open(A + '/como-se-diz.json')) if os.path.exists(A + '/como-se-diz.json') else {}
B = {}
for sons, b in [('pbm', (17, 0, .3, 0, 0)), ('fv', (17, .1, .3, 0, 1)), ('szʃʒ', (20, .12, .4, 0, 1)), ('tdnlɾɹrʎɲɫ', (19, .2, .4, 0, 0)), ('kɡgʁŋRx', (18, .24, .35, 0, 0)), ('aɐ', (21, .66, .45, 0, 0)), ('ɛ', (22, .5, .5, 0, 0)), ('eə', (21, .36, .5, 0, 0)), ('ɨ', (18, .16, .35, 0, 1)), ('i', (22, .24, .6, 0, 1)), ('j', (20, .22, .5, 0, 1)), ('ɔ', (16, .62, .1, .5, 0)), ('o', (13, .5, 0, .85, 0)), ('uʊw', (11, .32, 0, 1, 0)), ('θð', (18, .16, .4, 0, 1)), ('ʧʤ', (18, .16, .1, .4, 1)), ('h', (18, .3, .3, 0, 0)), ('æʌɑI', (22, .66, .4, 0, 0)), ('ɪᵊA', (21, .28, .5, 0, 1)), ('ɜ', (16, .34, .1, .3, 0)), ('OWY', (13, .55, 0, .75, 0))]:
    for s in sons: B[s] = b
FE = (21, 0, .8, 0, 0); out = []; T = json.load(open(f'{A}/guiao-{nome}.json'))
for i, t0 in enumerate(T):
    mk = {}   # {palavra} → em que palavra desta frase está
    if EN:
        for m in re.finditer(r'\{(\w+)\}', t0): mk.setdefault(m[1], []).append(len(re.findall(r'[^\s-]+-?', re.sub(r'\{\w+\}', '', t0[:m.start()]))))
        t0 = re.sub(r'\{\w+\}', '', t0)
    t = t0.replace('*', ''); ps = fala.G.phonemize(t)
    if not EN:
        for k, v in DIZ.items(): ps = ps.replace(k, v)
    x, sr, ps, ids, d = fala.fala(t, RITMO, ps); tk = [0, *fala.G.phonemes_to_input_ids(ps), 0] if len(ids) != len(d) else ids; q = np.concatenate([[0], np.cumsum(d)]); desl = 1 if len(d) >= len(ps) + 2 else 0
    tt = [(q[min(len(q) - 1, j + desl)], q[min(len(q) - 1, j + desl + 1)]) for j in range(len(ps))]; x, novo = entoa(x, sr, ps, tt, t0, VIDA, [k for k, w in enumerate(re.findall(r'[^\s-]+-?', t0)) if '*' in w]); q = np.array([novo(z) for z in q])
    ev, pal, nova = [], [], True
    for j, f in enumerate(ps):
        s = q[min(len(q) - 1, j + desl)]
        if f == ' ': nova = True
        elif f in B:
            if nova: pal.append(float(s)); nova = False
            ev.append((s, B[f]))
        if f in '.,:;?!…—': ev.append((s, FE))
    k = np.where(abs(x) > .008)[0]; c = max(0, k[0] - 480); x = x[c:k[-1] + 2600]; ini = c / sr; dur = len(x) / sr; bruto = f'{sai}/{i:02d}-cru.wav'; sf.write(bruto, x, sr)
    # acabamento: limpa os graves, tira o abafado, dá presença, segura os «s», comprime em dois tempos e põe um pouco de sala
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', bruto, '-af', 'aresample=48000,highpass=f=75,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=420:t=q:w=1.2:g=-2.5,equalizer=f=3400:t=q:w=1.1:g=2.4,treble=g=2.5:f=8500,deesser=i=.35:m=.5:f=.5,acompressor=threshold=-24dB:ratio=2.2:attack=12:release=160:makeup=2,acompressor=threshold=-12dB:ratio=5:attack=2:release=60,aecho=1:.9:11|19|31:.05|.035|.022,alimiter=limit=.89', '-ar', '48000', f'{sai}/{i:02d}.wav'], check=True)
    ev = [(s - ini, b) for s, b in ev]; n = int(dur * 60) + 1; M = np.array([FE] * n, dtype=float)
    for j, (s, b) in enumerate(ev): e = ev[j + 1][0] if j + 1 < len(ev) else dur; M[max(0, int((s - .03) * 60)):max(0, int((e - .03) * 60))] = b
    env = np.array([np.sqrt(np.mean(x[int(z / 60 * sr):int(z / 60 * sr) + sr // 30] ** 2) + 1e-9) for z in range(n)]); env = np.clip(env / np.percentile(env, 85), 0, 1.25); M[:, 1] *= .55 + .5 * env
    K = np.array([.15, .22, .26, .22, .15]); M = np.stack([np.convolve(np.pad(M[:, z], 2, 'edge'), K, 'valid') for z in range(5)], 1); W = re.findall(r"[^\s-]+-?", t)
    out.append({'d': round(dur, 3), 'txt': W, **({'mk': mk} if EN else {}), 'pal': [round(s - ini, 2) for s in pal], 'boca': [[round(v[0], 1), round(v[1], 2), round(v[2], 2), round(v[3], 2), round(v[4], 2)] for v in M]}); print(i, round(dur, 2), 'palavras', len(W), len(pal), '' if len(W) == len(pal) else '<<< ' + ps, flush=True)
json.dump(out, open(f'{A}/voz-{nome}.json', 'w'), separators=(',', ':'), ensure_ascii=False); print(nome, 'total', round(sum(o['d'] for o in out), 1))
