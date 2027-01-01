# 9.16 · corre os programas das perguntas de Python e confirma a saída que a resposta certa diz. Uso: python3 916-confere.py
import io, contextlib, re, os
L = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '916-python.txt'), encoding='utf8').read().split('\n'); mal = vistos = 0
for i, l in enumerate(L):
    m = re.match(r'\? \d .*?(?:O que escreve este programa|Quantas vezes aparece).*?\\n(.*)', l)
    if not m: continue
    cod = m[1].replace('\\n', '\n'); s = io.StringIO()
    with contextlib.redirect_stdout(s): exec(cod, {})
    sai = s.getvalue().strip(); certa = next(x for x in L[i + 1:] if x.startswith('+ '))[2:].split(' | ')[0].strip(); ok = sai == certa or ('Quantas vezes' in l and str(len(sai.split('\n'))) == certa); vistos += 1; mal += not ok
    print('certo' if ok else 'ERRADO', repr(sai), '|', certa)
raise SystemExit(bool(mal) or not vistos)
