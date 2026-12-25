# PRONEX · a voz de guia de um vídeo e os movimentos da boca do personagem, som a som.
# Uso: VOZ=<modelo Piper .onnx com tempos> python3 voz.py marca <pasta para os .wav>      (pip install piper-tts onnx soundfile)
# A voz é a «tugão» (português de Portugal, conjunto de dados CC0) do projeto Piper. Para ter os tempos de cada som:
#   python3 -m piper_tts.patch_voice_with_alignment --output tugao.onnx pt_PT-tugao-medium.onnx
# Lê guiao-<nome>.json e escreve voz-<nome>.json: a duração de cada frase, o segundo em que começa cada palavra e a boca a 60 por segundo.
import sys, os, json, pickle, numpy as np, soundfile as sf
from piper_tts import PiperVoice, SynthesisConfig
A = os.path.dirname(os.path.abspath(__file__)); nome, sai = sys.argv[1], sys.argv[2]; os.makedirs(sai, exist_ok=True); V = PiperVoice.load(os.environ['VOZ'])
# cada frase: a tomada que já se escolheu (TOMADAS=ficheiro .pkl) ou uma nova
ESC = pickle.load(open(os.environ['TOMADAS'], 'rb')) if os.environ.get('TOMADAS') else []
def tomada(i, t): return ESC[i] if i < len(ESC) else [(p.audio_float_array, p.sample_rate, [(a.phoneme, int(a.num_samples)) for a in p.phoneme_alignments]) for p in V.synthesize(t, syn_config=SynthesisConfig(length_scale=1.18, noise_scale=.4, noise_w_scale=.6), include_alignments=True)]
# boca: [largura, abertura, sorriso, redonda, dentes]
B = {}
for sons, b in [('pbm', (17, 0, .35, 0, 0)), ('fv', (17, .1, .3, 0, 1)), ('szʃʒ', (20, .12, .45, 0, 1)), ('tdnlɾɹrʎɲ', (19, .2, .4, 0, 0)), ('kɡgʁŋ', (18, .24, .35, 0, 0)), ('aɐ', (21, .66, .5, 0, 0)), ('ɛ', (22, .5, .55, 0, 0)), ('eẽ', (22, .38, .55, 0, 0)), ('iĩɪj', (24, .22, .7, 0, 0)), ('ɨ', (19, .14, .4, 0, 0)), ('ɔ', (15, .56, .1, .7, 0)), ('oõ', (13, .42, 0, 1, 0)), ('uũʊw', (11, .24, 0, 1, 0))]:
    for s in sons: B[s] = b
FE = (20, 0, .75, 0, 0); out = []
for i, t in enumerate(json.load(open(f'{A}/guiao-{nome}.json'))):
    X, ev, pal, at = [], [], [], 0
    for x, sr, sons in tomada(i, t):
        q = 0; nova = True
        for f, amostras in sons:
            if f == ' ': nova = True
            elif f in B:
                if nova: pal.append(float(at + q / sr)); nova = False
                ev.append((at + q / sr, B[f]))
            if f in ' .,:?!;' or f in '^$': ev.append((at + q / sr, FE if f != ' ' else None))
            q += amostras
        p_ = np.zeros(int(.17 * sr), dtype=np.float32); X += [x, p_]; at += (len(x) + len(p_)) / sr      # um fôlego entre frases
    x = np.concatenate(X); k = np.where(abs(x) > .01)[0]; c = max(0, k[0] - 300); x = x[c:k[-1] + 1500]; ini = c / sr; d = len(x) / sr; sf.write(f'{sai}/{i:02d}.wav', x, sr)
    ev = [(s - ini, b) for s, b in ev if b]; n = int(d * 60) + 1; M = np.array([FE] * n, dtype=float)
    for j, (s, b) in enumerate(ev):
        e = ev[j + 1][0] if j + 1 < len(ev) else d; M[max(0, int((s - .035) * 60)):max(0, int((e - .035) * 60))] = b
    env = np.array([np.sqrt(np.mean(x[int(z / 60 * sr):int(z / 60 * sr) + sr // 30] ** 2) + 1e-9) for z in range(n)]); env = np.clip(env / np.percentile(env, 85), 0, 1.25); M[:, 1] *= .55 + .5 * env
    K = np.array([.15, .22, .26, .22, .15]); M = np.stack([np.convolve(np.pad(M[:, c], 2, 'edge'), K, 'valid') for c in range(5)], 1)
    out.append({'d': round(d, 3), 'pal': [round(s - ini, 2) for s in pal], 'boca': [[round(v[0], 1), round(v[1], 2), round(v[2], 2), round(v[3], 2), round(v[4], 2)] for v in M]}); print(i, round(d, 2), out[-1]['pal'])
json.dump(out, open(f'{A}/voz-{nome}.json', 'w'), separators=(',', ':')); print('total', round(sum(o['d'] for o in out), 1))
