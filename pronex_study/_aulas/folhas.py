# PRONEX · uma folha de cálculo por matéria, para os professores reverem e corrigirem (ponto 196 da lista das 200 coisas)
#   python3 folhas.py faz PASTA                     escreve «PRONEX Psicologia.xlsx», «PRONEX Filosofia.xlsx»…
#   python3 folhas.py le FICHEIRO.xlsx              mostra o que mudou, sem tocar em nada
#   python3 folhas.py le FICHEIRO.xlsx --aplica     passa as mudanças das perguntas para disc/<matéria>.json (os casos corrigem-se em casos/<matéria>.txt)
# O id liga cada linha à pergunta e nunca muda. Depois de aplicar: validar-conteudo.mjs, espelho.mjs e os ensaios.
import json, os, re, sys
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule
AQUI = os.path.dirname(os.path.abspath(__file__)); DISC = os.path.join(AQUI, '..', 'disc')
NOMES = {'psicologia': 'Psicologia', 'filosofia': 'Filosofia', 'portugues': 'Português', 'hca': 'História da Cultura e das Artes', 'ingles': 'Inglês', 'mat': 'Matemática', 'python': 'Python', 'teologia': 'EMR', 'desenho': 'Desenho A', 'modelacao3d': 'Modelação 3D'}
TIPOS = {'mc': 'Escolha múltipla', 'vf': 'Verdadeiro ou falso', 'escrita': 'Resposta escrita', 'texto': 'Texto com perguntas', 'codigo': 'Programa', 'desenho': 'Desenho', 'tarefa3d': 'Prática no Blender', 'projeto': 'Projeto'}
LET = 'ABCDEF'; FIXAS = ['Id', 'Tema', 'Tópico', 'Nível', 'Tipo']
def colunas(n):          # tantas opções quantas a matéria tiver (quase sempre quatro)
    O = LET[:n]; C = [(c, l) for c, l in zip(FIXAS, (13, 24, 24, 7, 16))] + [('Texto de apoio', 40), ('Pergunta', 52)] + [('Opção ' + x, 30) for x in O] + [('Certa', 8)] + [('Porquê ' + x, 34) for x in O] + [('Explicação', 44), ('Resposta-modelo', 50), ('Estado', 15), ('Nota do professor', 40)]
    return [c for c, _ in C], [l for _, l in C]
CAS = ['Id', 'Tópico', 'Nível', 'Título', 'Situação', 'Pergunta', 'Opção A', 'Opção B', 'Opção C', 'Opção D', 'Certa', 'Porquê A', 'Porquê B', 'Porquê C', 'Porquê D', 'Para levar', 'Estado', 'Nota do professor']
LARGC = [13, 24, 7, 28, 52, 36, 30, 30, 30, 30, 8, 34, 34, 34, 34, 40, 15, 40]
lê = lambda f: json.load(open(os.path.join(DISC, f), encoding='utf8'))
def topicos(J):
    R, ex = {}, J['mapa'].get('extra')
    for a in J['mapa']['anos'] + (ex if isinstance(ex, list) else [ex] if ex else []):
        for t in a['temas']:
            for c in t['conceitos']:
                for i in c.get('itens') or []: R.setdefault(i, (t['titulo'], c['nome']))
    return R
def linhas(d):
    """uma linha por pergunta; as perguntas de um texto vêm logo a seguir ao texto"""
    J = lê(d + '.json'); T = topicos(J)
    for m in J['modulos']:
        for i in m['itens']:
            tema, top = T.get(i['id'], (m['titulo'], ''))
            for q in [i] + (i.get('perguntas') or []):
                o, p = q.get('opcoes') or [], q.get('porque') or []; certa = LET[q['certa']] if q['tipo'] == 'mc' else ('V' if q['certa'] else 'F') if q['tipo'] == 'vf' else ''
                mod = q.get('modelo') or q.get('solucao') or ''
                yield q, {'Id': q['id'], 'Tema': tema, 'Tópico': top, 'Nível': q.get('nivel'), 'Tipo': TIPOS.get(q['tipo'], q['tipo']), 'Texto de apoio': q.get('excerto') or '', 'Pergunta': q['enunciado'], **{'Opção ' + LET[k]: o[k] if k < len(o) else '' for k in range(len(LET))}, 'Certa': certa, **{'Porquê ' + LET[k]: p[k] if k < len(p) else '' for k in range(len(LET))}, 'Explicação': q.get('explicacao') or '', 'Resposta-modelo': mod if isinstance(mod, str) else ''}
def casos(d):
    nomes = {}
    if d != 'mat':
        J = lê(d + '.json'); ex = J['mapa'].get('extra')
        for a in J['mapa']['anos'] + (ex if isinstance(ex, list) else [ex] if ex else []):
            for t in a['temas']: nomes.update({c['id']: c['nome'] for c in t['conceitos']})
    for c in lê('desafios_' + d + '.json')['casos']:
        yield {'Id': c['id'], 'Tópico': nomes.get(c['top'], c.get('tema', '')), 'Nível': c['n'], 'Título': c['t'], 'Situação': c['caso'], 'Pergunta': c['q'], **{'Opção ' + LET[k]: c['o'][k] for k in range(4)}, 'Certa': LET[c['a']], **{'Porquê ' + LET[k]: c['pq'][k] for k in range(4)}, 'Para levar': c['f']}
TINTA, FUNDO, CLARO, LARANJA = '0A0F2C', 'E6EAFF', 'FFF6E0', 'FFB03A'
LETRA = 'Arial'; fio = Side(style='thin', color='D5DBF2')
def folha(wb, nome, cols, larg, L, edita):
    ws = wb.create_sheet(nome); ws.append(cols)
    for k, w in enumerate(larg): ws.column_dimensions[ws.cell(1, k + 1).column_letter].width = w
    for c in ws[1]: c.font = Font(name=LETRA, bold=True, color='FFFFFF', size=11); c.fill = PatternFill('solid', fgColor=TINTA); c.alignment = Alignment(vertical='center', wrap_text=True)
    ws.row_dimensions[1].height = 30; n = 1
    for l in L:
        n += 1
        for k, c in enumerate(cols):
            x = ws.cell(n, k + 1); v = l.get(c); v = None if v in ('', None) else v; x.value = v
            if isinstance(v, str) and v[:1] in '=+-@': x.data_type = 's'; x.quotePrefix = True       # um texto que começa por «=» não é uma fórmula
            fim = c in ('Estado', 'Nota do professor'); x.font = Font(name=LETRA, size=10, color=TINTA if c in edita or fim else '5A648C'); x.alignment = Alignment(vertical='top', wrap_text=True); x.border = Border(bottom=fio)
            if fim: x.fill = PatternFill('solid', fgColor=CLARO)
    est = ws.cell(1, cols.index('Estado') + 1).column_letter; dv = DataValidation(type='list', formula1='"Certo,Corrigido,Tenho dúvidas"', allow_blank=True, showErrorMessage=True, errorTitle='Estado', error='Escolhe Certo, Corrigido ou Tenho dúvidas.'); ws.add_data_validation(dv); dv.add(f'{est}2:{est}{max(n, 2)}')
    for t, cor in (('Certo', 'BFEFD9'), ('Corrigido', 'CFE0FF'), ('Tenho dúvidas', 'FFD9B0')): ws.conditional_formatting.add(f'{est}2:{est}{max(n, 2)}', CellIsRule(operator='equal', formula=[f'"{t}"'], fill=PatternFill('solid', bgColor=cor)))
    ws.freeze_panes = ws.cell(2, 2 if nome == 'Casos' else 1 + 1); ws.auto_filter.ref = f'A1:{ws.cell(1, len(cols)).column_letter}{n}'; ws.sheet_view.zoomScale = 90; return est, n
def faz(pasta):
    os.makedirs(pasta, exist_ok=True)
    for d, nome in NOMES.items():
        wb = Workbook(); g = wb.active; g.title = 'Como usar'; g.column_dimensions['A'].width = 26; g.column_dimensions['B'].width = 92; g.sheet_view.showGridLines = False
        P = [l for _, l in linhas(d)] if d != 'mat' else []; F = []; n = max([4] + [k + 1 for l in P for k in range(len(LET)) if l['Opção ' + LET[k]]]); COL, LARG = colunas(n)
        if P: F.append(('Perguntas', *folha(wb, 'Perguntas', COL, LARG, P, set(COL[5:-2]))))
        F.append(('Casos', *folha(wb, 'Casos', CAS, LARGC, casos(d), set(CAS[3:16]))))
        def põe(a, b, neg=False, tam=11): r = g.max_row + 1; x, y = g.cell(r, 1, a), g.cell(r, 2, b); [setattr(c, 'font', Font(name=LETRA, size=tam, bold=neg or c is x, color=TINTA)) for c in (x, y)]; [setattr(c, 'alignment', Alignment(vertical='top', wrap_text=True)) for c in (x, y)]; return r
        g['A1'] = 'PRONEX · ' + nome; g['A1'].font = Font(name=LETRA, size=18, bold=True, color=TINTA); g.row_dimensions[1].height = 34
        põe('Para que serve', 'Rever as perguntas e os casos desta matéria. O que corrigires aqui passa para a app.')
        põe('O que podes mudar', 'Tudo o que está a escuro: a pergunta, as opções, a letra da certa, os porquês, a explicação e a resposta-modelo. Escreve por cima.')
        põe('O que não se muda', 'As colunas a cinzento: Id, Tema, Tópico, Nível e Tipo. O Id liga a linha à app. Não juntes nem apagues linhas.')
        põe('Quando acabares uma linha', 'Escolhe o Estado, nas colunas a amarelo: Certo, Corrigido ou Tenho dúvidas. Se quiseres explicar, usa a Nota do professor.')
        põe('Certa', 'Nas de escolha múltipla, a letra da opção certa. Nas de verdadeiro ou falso, V ou F.')
        põe('Porquê', 'Cada opção tem a sua explicação. A da certa começa por «Certo:».')
        if d == 'mat': põe('As contas', 'Os exercícios de Matemática são feitos pela app, com números diferentes de cada vez. Por isso só aqui estão os casos.')
        if d in ('python', 'modelacao3d', 'desenho'): põe('Programas e práticas', 'Os testes de um programa e a lista de verificação de uma prática não estão na folha. Se algum estiver errado, escreve na Nota.')
        g.append([]); r = põe('Um exemplo', 'Id s98-012 · Certa: mudaste de B para C · Porquê B: «Isso é a memória de trabalho.» · Estado: Corrigido · Nota: «A opção B também podia ser aceite.»')
        g.append([]); r0 = g.max_row + 1; k = r0
        for c, t in enumerate(('Por rever', 'Linhas')): g.cell(k, c + 1, t).font = Font(name=LETRA, bold=True, size=11, color=TINTA)
        for f, est, n in F:
            for t, x in ((f + ', ao todo', f"=COUNTA('{f}'!A2:A{n})"), (f + ', certas', f"=COUNTIF('{f}'!{est}2:{est}{n},\"Certo\")"), (f + ', corrigidas', f"=COUNTIF('{f}'!{est}2:{est}{n},\"Corrigido\")"), (f + ', com dúvidas', f"=COUNTIF('{f}'!{est}2:{est}{n},\"Tenho dúvidas\")"), (f + ', por rever', f"=COUNTA('{f}'!A2:A{n})-COUNTA('{f}'!{est}2:{est}{n})")):
                k += 1; a, b = g.cell(k, 1, t), g.cell(k, 2, x); a.font = Font(name=LETRA, size=11, color=TINTA); b.font = Font(name=LETRA, size=11, color=TINTA); b.number_format = '#,##0'; b.alignment = Alignment(horizontal='left')
        s = os.path.join(pasta, 'PRONEX ' + nome + '.xlsx'); wb.save(s); print(os.path.basename(s).ljust(48), len(P), 'perguntas,', F[-1][2] - 1, 'casos')
def norma(v): return re.sub(r'[ \t]+', ' ', str(v if v is not None else '').replace('\r\n', '\n').replace('_x000D_', '')).strip()
def le(fich, aplica):
    wb = load_workbook(fich, data_only=True); nome = os.path.basename(fich).replace('PRONEX ', '').split('.xlsx')[0]; d = next((k for k, v in NOMES.items() if nome.startswith(v)), None)
    if not d: sys.exit('Não percebo de que matéria é o ficheiro: o nome tem de começar por «PRONEX Matéria».')
    def tabela(f): ws = wb[f]; c = [x.value for x in ws[1]]; return {norma(l[0]): dict(zip(c, l)) for l in ws.iter_rows(min_row=2, values_only=True) if l[0]}
    muda, avisos, erros = [], [], []
    if 'Perguntas' in wb.sheetnames:
        A = {l['Id']: (q, l) for q, l in linhas(d)}; N = tabela('Perguntas')
        for i in A.keys() - N.keys(): erros.append(i + ': a linha desapareceu da folha')
        for i in N.keys() - A.keys(): erros.append(i + ': este id não existe na app')
        for i in A.keys() & N.keys():
            for c in colunas(len(LET))[0][5:-2]:
                if c not in N[i]: continue
                a, b = norma(A[i][1].get(c)), norma(N[i].get(c))
                if a != b: muda.append((i, c, a, b))
            if norma(N[i].get('Estado')) == 'Tenho dúvidas' or norma(N[i].get('Nota do professor')): avisos.append(f"{i}: {norma(N[i].get('Estado')) or 'nota'}: {norma(N[i].get('Nota do professor'))}")
    N = tabela('Casos'); C = {c['Id']: c for c in casos(d)}
    for i in C.keys() & N.keys():
        for c in CAS[3:16]:
            a, b = norma(C[i].get(c)), norma(N[i].get(c))
            if a != b: avisos.append(f'caso {i}, {c}: «{a[:80]}» passa a «{b[:160]}» (corrigir em casos/{d}.txt)')
        if norma(N[i].get('Nota do professor')): avisos.append(f"caso {i}: {norma(N[i]['Nota do professor'])}")
    J = lê(d + '.json') if muda else None; Q = {q['id']: q for m in J['modulos'] for x in m['itens'] for q in [x] + (x.get('perguntas') or [])} if J else {}; feitas = 0
    for i, c, a, b in sorted(muda):
        q = Q[i]
        if c == 'Certa':
            if q['tipo'] == 'mc' and b.upper() in LET[:len(q['opcoes'])] and b: q['certa'] = LET.index(b.upper())
            elif q['tipo'] == 'vf' and b.upper() in ('V', 'F'): q['certa'] = b.upper() == 'V'
            else: erros.append(f'{i}: «{b}» não serve para a certa'); continue
        elif not b and c != 'Texto de apoio': erros.append(f'{i}: {c} ficou vazio'); continue
        elif c.startswith(('Opção', 'Porquê')):
            L, k = q.get('opcoes' if c[0] == 'O' else 'porque') or [], LET.index(c[-1])
            if q.get('z') and c[0] == 'O': erros.append(f'{i}: as opções são zonas de uma figura e mudam-se em zonas.json'); continue
            if k >= len(L): erros.append(f'{i}: não há {c}'); continue
            L[k] = b
        else: q[{'Texto de apoio': 'excerto', 'Pergunta': 'enunciado', 'Explicação': 'explicacao', 'Resposta-modelo': 'modelo' if 'modelo' in q else 'solucao'}[c]] = b
        feitas += 1; print(f'{i} · {c}\n   antes:  {a[:200]}\n   agora:  {b[:200]}')
    print(f'\n{NOMES[d]}: {feitas} mudanças, {len(avisos)} notas, {len(erros)} problemas'); [print('  nota  ', x) for x in avisos]; [print('  !     ', x) for x in erros]
    if aplica and feitas:
        p = os.path.join(DISC, d + '.json'); s = open(p, encoding='utf8').read(); open(p, 'w', encoding='utf8').write(json.dumps(J, ensure_ascii=False, separators=(',', ':')) + ('\n' if s.endswith('\n') else '')); print('Escrito em disc/' + d + '.json. Falta validar-conteudo.mjs e espelho.mjs.')
if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'faz': faz(sys.argv[2])
    elif len(sys.argv) > 2 and sys.argv[1] == 'le': le(sys.argv[2], '--aplica' in sys.argv)
    else: sys.exit('python3 folhas.py faz PASTA   ou   python3 folhas.py le FICHEIRO.xlsx [--aplica]')
