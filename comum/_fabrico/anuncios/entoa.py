# PRONEX · a entoação da voz de guia: a pontuação do texto manda na melodia, na força e nas pausas.
#   «?» sobe no fim (se a pergunta começa por «o que», «quando»…, começa alta e sobe só um pouco) · «!» fala mais alto e com mais altos e baixos · «,» e «:» ficam no ar · «.» assenta · «...» abranda
#   *palavra* no guião: essa palavra leva mais força (os asteriscos não aparecem nas legendas)
# Muda-se a altura e a duração com o método PSOLA do Praat (praat-parselmouth), que mexe na melodia sem mudar o timbre.
import re, numpy as np, parselmouth as pm
from parselmouth.praat import call
VOG = set('aɐɛeəɨiɔouʊAIOWYᵊæɑʌɪɜ'); FIM = '.,:;?!…—'
# Fluidez (27-12-2026): numa vírgula a voz não para, só muda de tom, que é o que uma pessoa faz a falar. Antes cada vírgula levava 0,2 s de silêncio e a voz soava aos soluços.
PAUSA = {',': 0, ':': .14, ';': .16, '—': .12, '.': .34, '!': .34, '?': .4, '…': .34}
WH = re.compile(r'^(e |mas |então,? |and |but )?(o que|quem|quando|onde|como|porqu[eê]|para qu[eê]|para quando|quant|qual|quais|what|who|when|where|how|why|which)', re.I)
def frases(t):  # [(texto, sinal)]
    return [(a.strip(), '…' if '…' in b or '..' in b else b[0]) for a, b in re.findall(r'([^.,:;?!…—]+)([.,:;?!…—]+)', t if t.rstrip()[-1] in FIM else t + '.')]
def liso(x, n):
    k = np.hanning(2 * n + 1); k /= k.sum(); return np.convolve(np.pad(x, n, 'edge'), k, 'valid')
def entoa(x, sr, ps, tt, texto, vida=1.06, forca=()):
    """x: onda; ps: sons; tt: (início, fim) de cada som em segundos; forca: índices das palavras com força. Devolve a onda nova e a função que leva um tempo antigo ao novo."""
    dur = len(x) / sr; F = frases(texto.replace('*', '')); P = []; cur = []; pal = -1; nova = True; forte = []
    for j, s in enumerate(ps):
        if s in FIM:
            if cur: P.append([cur, s, tt[j][0]]); cur = []
            elif P: P[-1][1] = '…' if s == '.' else P[-1][1]
            nova = True; continue
        if s == ' ': nova = True; continue
        if s in VOG or s not in 'ˈˌː ̃-':
            if nova: pal += 1; nova = False
        cur.append((j, s, pal))
    if cur: P.append([cur, '.', tt[-1][1]])
    if len(P) != len(F): print('   <<< pontuação', len(P), len(F), texto[:60]); F = [(F[min(i, len(F) - 1)][0], p[1]) for i, p in enumerate(P)]
    som = pm.Sound(x.astype(float), sr); pit = som.to_pitch_ac(time_step=.005, pitch_floor=75, pitch_ceiling=420); T = pit.xs(); f = pit.selected_array['frequency'].copy()
    # saltos de oitava do detetor
    v = f > 0; med = np.median(f[v]); f[(f > med * 2.1) | (f < med * .48)] = 0; v = f > 0; med = np.median(f[v]); s = np.zeros(len(f)); s[v] = 12 * np.log2(f[v] / med)
    env = np.array([np.sqrt(np.mean(x[max(0, int((t - .012) * sr)):int((t + .012) * sr) + 1] ** 2) + 1e-12) for t in T]); alto = env > .06 * np.percentile(env, 95)
    esc = np.full(len(T), vida); som_ = np.zeros(len(T)); alvo = np.full(len(T), np.nan); peso = np.zeros(len(T)); gan = np.zeros(len(T)); est = np.ones(len(T)); pausas = []
    ini_f = 0  # início da frase completa (até . ! ? …)
    for i, ((cur, _, tp), (tx, sinal)) in enumerate(zip(P, F)):
        a = tt[cur[0][0]][0]; b = tt[cur[-1][0]][1]; k = (T >= a) & (T <= b); vv = np.where(k & v & alto)[0]
        if not len(vv): continue
        ult = T[vv[-1]]; ton = [j for j, s_, _ in cur if s_ in VOG and any(ps[q] == 'ˈ' for q in range(max(0, j - 3), j) if not any(ps[z] in VOG or ps[z] == ' ' for z in range(q + 1, j)))] or [j for j, s_, _ in cur if s_ in VOG] or [cur[0][0]]
        n0, n1 = tt[ton[-1]]; n0 = min(n0, ult - .05); sent = (T >= tt[P[ini_f][0][0][0]][0]) & (T <= b)
        if sinal == '?':
            wh = WH.match(F[ini_f][0] if ini_f == i else F[ini_f][0]); r = np.clip((T - n0) / max(.05, ult - n0), 0, 1); base = np.median(s[vv]) if len(vv) else 0
            if wh: som_[sent] += 2.4 * np.clip(1 - (T[sent] - T[sent][0]) / max(.2, (b - T[sent][0]) * .7), 0, 1); al = -2 + 5 * r ** 1.6
            else: som_[sent] += .8; al = -1.8 + 9.8 * r ** 1.35
            q = (T >= n0 - .05) & (T <= ult + .02); alvo[q] = al[q]; peso[q] = np.clip((T[q] - (n0 - .05)) / .07, 0, 1); gan[(T >= n0) & (T <= b)] += 2.2; est[(T >= n0) & (T <= ult)] = 1.1
        elif sinal == '!':
            # começa alta na última sílaba forte e cai até ao fim: se subisse, soava a pergunta
            esc[sent] = vida * 1.12; som_[sent] += .8; gan[sent] += 1.4; est[(T >= n0) & (T <= n1)] = 1.06; pico = 3.8 if cur[-1][2] in forca else 2.8; r = np.clip((T - n0) / max(.08, ult - n0), 0, 1); al = pico - (pico + 5.2) * r ** .7; q = (T >= n0 - .04) & (T <= b); alvo[q] = al[q]; peso[q] = np.clip((T[q] - (n0 - .04)) / .06, 0, 1)
        elif sinal in ',:;—':
            r = np.clip((T - n0) / max(.06, ult - n0), 0, 1); q = (T >= n0) & (T <= b); som_[q] += (1.3 if sinal == ',' else .8) * r[q]
        elif sinal == '…': est[(T >= n0) & (T <= n1)] = 1.08; som_[(T >= n0) & (T <= b)] -= .8; gan[(T >= n0) & (T <= b)] -= .8
        else: r = np.clip((T - n0) / max(.06, b - n0), 0, 1); q = (T >= n0) & (T <= b); som_[q] -= 1.2 * r[q]; est[(T >= n0) & (T <= n1)] = 1.03
        for j, s_, w in cur:
            if w in forca and j in ton and not (sinal == '!' and j == ton[-1]): m = sum(tt[j]) / 2; c = np.exp(-((T - m) / .09) ** 2); som_ += 1.9 * c; gan += 1.6 * np.exp(-((T - m) / .14) ** 2); est[(T >= tt[j][0]) & (T <= tt[j][1])] = 1.08
        if sinal in '.!?…': ini_f = i + 1
        if i < len(P) - 1: pausas.append((tp, PAUSA.get(sinal, .3), tt[P[i + 1][0][0][0]][0]))
    n = s * esc + som_; w = ~np.isnan(alvo); n[w] = n[w] * (1 - peso[w]) + alvo[w] * peso[w]
    # alisa cada zona com voz e segura os extremos
    j = 0
    while j < len(n):
        if not v[j]: j += 1; continue
        z = j
        while z < len(n) and v[z]: z += 1
        if z - j > 6: n[j:z] = liso(n[j:z], 4)
        j = z
    n = np.clip(n, -8, 11.5); gan = liso(gan, 10); est = liso(est, 6)
    man = call(som, 'To Manipulation', .005, 75, 420); pt = call('Create PitchTier', 'p', 0, dur)
    for t, h, q in zip(T, n, v):
        if q: call(pt, 'Add point', float(t), float(med * 2 ** (h / 12)))
    dt = call('Create DurationTier', 'd', 0, dur)
    for t, e in zip(T[::4], est[::4]): call(dt, 'Add point', float(t), float(e))
    call([man, pt], 'Replace pitch tier'); call([man, dt], 'Replace duration tier'); y = call(man, 'Get resynthesis (overlap-add)').values[0]
    ac = np.concatenate([[0], np.cumsum(np.interp((np.arange(int(dur * 1000)) + .5) / 1000, T, est) / 1000)]); g1 = np.arange(len(ac)) / 1000
    esti = lambda t: float(np.interp(t, g1, ac)); y = y * 10 ** (np.interp(np.arange(len(y)) / sr, [esti(t) for t in T], gan) / 20)
    # pausas: o silêncio que já existe conta; só se junta o que falta
    cor = [];
    for tp, quer, prox in pausas:
        a, b = esti(tp - .12), esti(prox + .06); h = sr // 200; e = np.array([np.sqrt(np.mean(y[z:z + h] ** 2)) for z in range(int(a * sr), max(int(a * sr) + h, int(b * sr) - h), h)]); lim = .035 * np.percentile(np.abs(y), 99); c = e < lim; tem = c.sum() * h / sr; onde = a + (np.argmin(liso(e, 2)) + .5) * h / sr; cor.append((onde, max(0, quer - tem)))
    R, u, mapa = [], 0, []
    for onde, falta in cor:
        if falta < .03: continue   # o silêncio que já lá está chega: não se corta a voz para nada
        z = int(onde * sr); f_ = int(.012 * sr); seg = y[u:z].copy(); seg[-f_:] *= np.linspace(1, 0, f_) ** 2 if len(seg) > f_ else 1; y[z:z + f_] *= np.linspace(0, 1, f_) ** 2; R += [seg, np.zeros(int(falta * sr))]; u = z; mapa.append((onde, falta))
    R.append(y[u:]); novo = lambda t: (lambda q: q + sum(f_ for o, f_ in mapa if o <= q))(esti(t))
    return np.concatenate(R).astype(np.float32), novo
