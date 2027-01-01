// Valida o conteúdo das disciplinas (pronex_study/disc/*.json) antes de publicar.
// Corre no CI (pronex-testes). Sai com código 1 se encontrar erros.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const DIR = path.join(path.dirname(new URL(import.meta.url).pathname), '../../pronex_study/disc');
const erros = [];
const err = (f, m) => erros.push(f + ': ' + m);
let total = 0;
const simples = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const obras = new Set();

// 9.8: prova simulada (disc/prova_*.json): itens, pontos, figuras e respostas certas
function prova(f, j) {
  const L = j.grupos.flatMap((g) => g.blocos.flatMap((b) => { if (!b.docs.length) err(f, 'um bloco do Grupo ' + g.n + ' não tem documentos'); b.docs.forEach((d) => { if (d.t === 'img') { obras.add(d.f); if (!existsSync(path.join(DIR, '../../comum/obras', d.f))) err(f, 'falta a imagem ' + d.f); if (!d.alt || d.alt.length < 30 || !d.leg || !(d.w > 0 && d.h > 0)) err(f, d.n + ' sem descrição, legenda ou medidas'); } else if (!d.corpo || !d.fonte) err(f, d.n + ' sem texto ou sem fonte'); }); return b.itens; }));
  total += L.length; if (new Set(L.map((i) => i.id)).size !== L.length) err(f, 'há ids repetidos');
  const ob = L.filter((i) => !i.opc).reduce((s, i) => s + i.pts, 0), op = L.filter((i) => i.opc).map((i) => i.pts); if (ob + op.sort((a, b) => b - a).slice(0, j.contam).reduce((s, x) => s + x, 0) !== j.pontos) err(f, 'os pontos não somam ' + j.pontos);
  for (const i of L) {
    if (!i.q || !i.pts) err(f, i.id + ' sem pergunta ou sem pontos');
    if (i.tipo === 'mc') { if (i.op.length !== 4 || i.porque.length !== 4 || !(i.certa in i.op)) err(f, i.id + ': opções ou porquês em falta'); const c = i.op[i.certa].length, o = Math.max(...i.op.filter((_, k) => k !== i.certa).map((x) => x.length)); if (c >= 45 && c >= o * 1.5) err(f, i.id + ': a certa é muito mais comprida'); }
    else if (i.tipo === 'sel') { if (i.op.length !== 5 || i.porque.length !== 5 || i.certa.length !== 2) err(f, i.id + ': são cinco afirmações e duas verdadeiras'); }
    else if (i.tipo === 'lac') { if (['a', 'b', 'c', 'd'].some((x, k) => !i.texto.includes('[' + x + ']') || i.op[k].length !== 3 || !(i.certa[k] in i.op[k]))) err(f, i.id + ': lacunas mal feitas'); }
    else if (i.tipo === 'esc') { const C = i.partes.filter((p) => !p.voc).reduce((s, p) => s + p.vale * p.max, 0), v = i.partes.filter((p) => p.voc).reduce((s, p) => s + p.vale, 0); if ((i.teto || C) + v !== i.pts) err(f, i.id + ': as partes não somam ' + i.pts); if (!i.modelo) err(f, i.id + ': falta a resposta completa'); }
    else err(f, i.id + ': tipo desconhecido');
  }
}

for (const f of readdirSync(DIR).filter((x) => x.endsWith('.json')).sort()) {
  const p = path.join(DIR, f);
  if (statSync(p).size > 900 * 1024) err(f, 'ficheiro com mais de 900 KB');
  let j;
  try { j = JSON.parse(readFileSync(p, 'utf8')); } catch (e) { err(f, 'JSON inválido: ' + e.message); continue; }
  if (f.startsWith('ferr_')) continue;
  if (f.startsWith('prova_')) { prova(f, j); continue; }   // 9.8: a prova simulada tem uma forma própria
  const ids = new Map();
  // 1.36: pistas involuntárias que um aluno «esperto» usa sem saber a matéria
  const pista = { mc: 0, longa: 0, maior: 0, vfV: 0, vfF: 0 };
  const ver = (it, onde) => {
    total++;
    if (!it.id) { err(f, 'item sem id em ' + onde); return; }
    if (ids.has(it.id)) err(f, 'id repetido: ' + it.id);
    ids.set(it.id, it);
    // 9.7: a imagem existe, é descrita e tem as medidas (para o ecrã não saltar); os números têm uma tabela certa
    if (it.img) {
      const g = it.img, fi = path.join(DIR, '../../comum/obras', String(g.f || ''));
      if (!g.f || !existsSync(fi)) err(f, it.id + ': a imagem não existe em comum/obras (' + g.f + ')');
      if (!(g.w > 1 && g.h > 1)) err(f, it.id + ': imagem sem medidas');
      if (!g.alt || g.alt.length < 30) err(f, it.id + ': falta descrever a imagem para quem não a vê');
      if (!g.leg) err(f, it.id + ': falta a legenda da imagem (autor, título e data)');
      obras.add(g.f);
    }
    // 9.9: tocar na zona certa. Cada opção é uma zona que existe, descrita sem dizer o nome, com o número dentro da figura e longe dos outros (34 px num telemóvel de 360)
    if (it.z) {
      const Z = (j.zonas || {})[it.img && it.img.f] || {}, g = it.img || {}, px = 300 / g.w;
      if (it.tipo !== 'mc' || it.z.length !== (it.opcoes || []).length || it.z.length < 3) err(f, it.id + ': zonas e opções não batem certo');
      it.z.forEach((k, i) => {
        const z = Z[k]; if (!z) { err(f, it.id + ': falta a zona ' + k + ' de ' + g.f); return; }
        if (!z.o || !/^M[\d.]+ [\d.]+/.test(z.d || '')) err(f, it.id + ': a zona ' + k + ' não tem descrição ou contorno');
        if (simples(z.o).includes(simples(it.opcoes[i]))) err(f, it.id + ': a descrição da zona ' + k + ' diz o nome dela');
        const r = 17 / px; if (z.c[0] < r - 6 || z.c[1] < r - 6 || z.c[0] > g.w - r + 6 || z.c[1] > g.h - r + 6) err(f, it.id + ': o número da zona ' + k + ' sai da figura');
        it.z.slice(0, i).forEach((q) => { const w = Z[q]; if (w && Math.hypot(w.c[0] - z.c[0], w.c[1] - z.c[1]) * px < 34) err(f, it.id + ': os números das zonas ' + q + ' e ' + k + ' tapam-se num telemóvel'); });
      });
    }
    if (it.depois) { const g = it.depois; if (!existsSync(path.join(DIR, '../../comum/obras', String(g.f || ''))) || !(g.w > 1 && g.h > 1) || !g.alt || g.alt.length < 30 || !g.leg) err(f, it.id + ': o desenho corrigido não existe ou não está descrito'); obras.add(g.f); }
    if (it.dados) {
      const d = it.dados, cs = (d.cols || []).length;
      if (!d.titulo || cs < 2 || !(d.linhas || []).length) err(f, it.id + ': números sem título, colunas ou linhas');
      if ((d.linhas || []).some((l) => l.length !== cs)) err(f, it.id + ': a tabela tem linhas com um número de células diferente do cabeçalho');
      if (d.graf && !['barras', 'linha'].includes(d.graf)) err(f, it.id + ': gráfico desconhecido (' + d.graf + ')');
      if (d.graf && (d.linhas || []).some((l) => l.slice(1).some((v) => typeof v !== 'number'))) err(f, it.id + ': o gráfico precisa de números em todas as linhas');
      if (d.graf === 'barras' && cs !== 2) err(f, it.id + ': um gráfico de barras tem uma só série');
    }
    if (it.tipo === 'mc') {
      if (!Array.isArray(it.opcoes) || it.opcoes.length < 2) err(f, it.id + ': escolha múltipla com menos de 2 opções');
      else if (!Number.isInteger(it.certa) || it.certa < 0 || it.certa >= it.opcoes.length) err(f, it.id + ': «certa» fora das opções');
      if (Array.isArray(it.porque) && Array.isArray(it.opcoes) && it.porque.length !== it.opcoes.length) err(f, it.id + ': «porque» não tem uma explicação por opção');
      // 1.37: todas as escolhas múltiplas explicam cada opção (é o que o aluno lê quando falha)
      if (!Array.isArray(it.porque)) err(f, it.id + ': falta «porque» (uma explicação por opção)');
      else if (Number.isInteger(it.certa) && !/^Certo/.test(String(it.porque[it.certa] || ''))) err(f, it.id + ': a explicação da opção certa tem de começar por «Certo»');
      if (!it.z && Array.isArray(it.opcoes) && Number.isInteger(it.certa) && it.opcoes[it.certa] != null) {
        const ops = it.opcoes.map((o) => String(o).trim());
        if (new Set(ops).size < ops.length) err(f, it.id + ': opções repetidas');
        const L = ops.map((o) => o.length), k = it.certa, outros = L.filter((_, i) => i !== k);
        pista.mc++;
        if (outros.length && L[k] >= 1.25 * Math.max(...outros)) pista.longa++;
        if (outros.length > 1 && L[k] > Math.max(...outros)) pista.maior++;   // 9.6: basta ser a mais comprida, por pouco que seja
        if (outros.length && !/\bgap\b/.test(it.enunciado || '') && L[k] >= 45 && L[k] >= 1.5 * Math.max(...outros)) err(f, it.id + ': a opção certa vê-se pelo tamanho');   // 8.3
      }
    }
    if (it.tipo === 'vf' && typeof it.certa === 'boolean') pista[it.certa ? 'vfV' : 'vfF']++;
    if (it.tipo === 'vf' && typeof it.certa !== 'boolean') err(f, it.id + ': verdadeiro/falso sem «certa» booleana');
    if (it.tipo === 'escrita' && !(Array.isArray(it.criterios) && it.criterios.length && it.modelo)) err(f, it.id + ': escrita sem critérios ou sem modelo');
    if (it.tipo === 'escrita') (it.criterios || []).forEach((c, k) => { if (!Array.isArray(c.chaves) || !c.chaves.length) err(f, it.id + ': critério ' + (k + 1) + ' sem chaves'); });
    if (it.tipo === 'codigo' && !(it.solucao && (Array.isArray(it.testes) || typeof it.saida === 'string'))) err(f, it.id + ': código sem solução ou sem testes nem saída');
  };
  (j.modulos || []).forEach((m, mi) => (m.itens || []).forEach((it) => {
    ver(it, 'módulo ' + (mi + 1));
    if (it.tipo === 'texto') (it.perguntas || []).forEach((q) => ver(q, it.id || 'texto'));
  }));
  // A opção certa não pode ser quase sempre a mais comprida, nem o V/F quase sempre verdadeiro (ou falso).
  if (pista.mc >= 12 && pista.maior / pista.mc > 0.3) err(f, `a opção certa é a mais comprida, mesmo que por pouco, em ${pista.maior} de ${pista.mc} (máximo 30%; ao acaso seriam 25%)`);
  if (pista.mc >= 12 && pista.longa / pista.mc > 0.2) err(f, `a opção certa é a mais comprida em ${pista.longa} de ${pista.mc} perguntas de escolha múltipla (máximo 20%)`);
  const nvf = pista.vfV + pista.vfF;
  if (nvf >= 10 && (pista.vfV / nvf < 0.3 || pista.vfV / nvf > 0.7)) err(f, `verdadeiro/falso desequilibrado: ${pista.vfV} verdadeiras e ${pista.vfF} falsas (cada lado entre 30% e 70%)`);
  // 9.16: nenhuma pergunta fica sem uma explicação que se perceba, nem um tópico sem perguntas fáceis, difíceis e uma de escrever
  const expl = (i) => String(i.explicacao || '').length + (i.tipo === 'mc' && Array.isArray(i.porque) ? String(i.porque[i.certa] || '').length : 0);
  for (const i of ids.values()) if (!['texto', 'escrita'].includes(i.tipo) && expl(i) < 40) err(f, `${i.id}: a explicação é curta de mais («${String(i.explicacao || '').slice(0, 60)}»)`);
  if (j.modulos && j.mapa) {
    const mod = new Map(j.modulos.flatMap((m) => (m.itens || []).map((i) => [i.id, i]))), TX = j.mapa.extra, T = [...(j.mapa.anos || []), ...(Array.isArray(TX) ? TX : TX ? [TX] : [])].flatMap((a) => (a.temas || []).flatMap((t) => t.conceitos || []));
    for (const c of T) { const L = (c.itens || []).map((i) => mod.get(i)).filter(Boolean); if (!L.length) continue;
      if (!L.some((i) => i.nivel === 1)) err(f, `o tópico «${c.nome}» não tem perguntas fáceis`);
      if (!L.some((i) => i.nivel === 3)) err(f, `o tópico «${c.nome}» não tem perguntas difíceis`);
      if (!L.some((i) => ['escrita', 'texto', 'codigo', 'desenho', 'tarefa3d'].includes(i.tipo))) err(f, `o tópico «${c.nome}» não tem nada para escrever ou fazer`); }
  }
  if (j.mapa) {
    const vistos = new Set();
    const conc = (c, onde) => {
      if (!c.id || !c.nome) err(f, 'conceito sem id ou nome em ' + onde);
      if (vistos.has(c.id)) err(f, 'conceito repetido: ' + c.id);
      vistos.add(c.id);
      (c.itens || []).forEach((i) => { if (!ids.has(i)) err(f, 'conceito ' + c.id + ' aponta para um item que não existe: ' + i); });
    };
    (j.mapa.anos || []).forEach((a) => (a.temas || []).forEach((t) => (t.conceitos || []).forEach((c) => conc(c, 'ano ' + a.ano))));
    const ex = j.mapa.extra; (Array.isArray(ex) ? ex : ex ? [ex] : []).forEach((e) => (e.temas || []).forEach((t) => (t.conceitos || []).forEach((c) => conc(c, 'extra'))));
    // «ver»: conceitos do separador do ano mostrados também num tema do extra; têm de existir
    (Array.isArray(ex) ? ex : ex ? [ex] : []).forEach((e) => (e.temas || []).forEach((t) => (t.ver || []).forEach((id) => { if (!vistos.has(id)) err(f, 'tema ' + t.id + ' manda ver um conceito que não existe: ' + id); })));
    (j.mapa.exames || []).forEach((e) => (e.temas || []).forEach((t) => (t.conceitos || []).forEach((c) => conc(c, 'exames'))));
  }
}

// 9.7: cada imagem usada tem a origem escrita em comum/obras/ORIGEM.md
{
  const O = path.join(DIR, '../../comum/obras/ORIGEM.md'), t = existsSync(O) ? readFileSync(O, 'utf8') : '';
  for (const g of obras) if (!t.includes('`' + g + '`')) erros.push('comum/obras/' + g + ': falta a origem em ORIGEM.md');
}

// 8.0: os casos (_aulas/casos/) têm de estar certos e passados para disc/desafios_*.json
import { execFileSync } from 'node:child_process';
try { execFileSync('node', [new URL('../../pronex_study/_aulas/casos.mjs', import.meta.url).pathname, '--ver'], { stdio: ['ignore', 'ignore', 'pipe'] }); } catch (e) { erros.push(...String(e.stderr || e.message).trim().split('\n').map((x) => 'casos: ' + x)); }
// 8.0: as perguntas dizem tudo o que é preciso; o aluno não tem o manual de onde vieram.
// 9.10: apanha também «Exercise 1.11», «(chave, p. 288)», «Figura 9.2» e «Prova simulada 1, item 3».
// 8.3: vale também para as explicações, as pistas, as opções, os resumos, as fichas e as aulas; e não se remete para secções, páginas ou exercícios de um livro.
{
  const MANUAL = /(segundo|\b[Oo]|\b[Dd]o|\b[Nn]o|\b[Pp]elo|\b[Aa]o|\bneste|\beste) manual\b(?! (sobre um ficheiro|e recupera-se|a várias cores|de (instruções|psicologia|diagnóstico)|em linha))/, SECAO = /\((?:cf\.? |secção |tabela de |quadro de )?\d{1,2}\.\d{1,2}\.\d{1,2}\)|\b[Vv]er \d{1,2}\.\d|\((?:Exercício \d+\.\d+|[Uu]nidade \d+|pp?\. \d[^)]*)\)|\bsecção \d+\.\d|\b(?:exercício|exemplo) \d+\.\d|\bExercise \d+\.\d|\(chave(?:: \d|, (?:p|Exerc))|\b(?:modelo|ordem|notas) da chave\b|\b[Cc]have do Exerc|\bsoluções,? pp?\. ?\d|\bpp?\. ?\d{2,3}\b|\b(?:Figura|Tabela) \d+\.\d|[Pp]rova simulada \d, item|\bTreino T\.\d|\b[Ss]olução (?:do item|I+V?\.\d)|\bitem I+V?\.\d|[Pp]roposta de resposta d/;
  // 9.16: «no projeto do Nível 1», «no artigo X», «as AE», «RF4» e «prova desta disciplina» eram do livro de onde as perguntas vieram
  const FORMAL = /(?:^|[.;:(] |\be (?:só para esses )?)(?:[Nn]ão )?(?:[Uu]tilize|[Uu]se|[Ff]aça|[Ee]screva|[Rr]esponda|[Ii]ndique|[Ee]xplique|[Ii]dentifique|[Ii]ntroduza|[Ss]elecione|[Rr]egiste|[Cc]rie|[Cc]alcule|[Dd]etermine|[Oo]bserve|[Ll]eia|[Jj]ustifique|[Aa]ssinale) (?![a-z]+ mostre)/;   // 9.16: trata-se por tu, e uma pergunta também
  const CURSO = /\bAEs?\b|\bR(?:N)?F\d|\bPC[AE]P [A-Z]\.\d|[Tt]este teórico, item|exemplo resolvido \d|[Tt]arefa \d\b|tabela P\d|\b(?:neste|deste|desta|nesta) (?:curso|disciplina)\b|[Nn]o projeto d[oa] [^.]{0,40}\(Nível|núcleo de referência|[Ee]xemplo resolvido \(|\(G\d/;
  const fora = new Set(['id', 'fonte', 'chaves', 'titulo', 'refs', 'nota']);
  for (const f of readdirSync(DIR).filter((x) => x.endsWith('.json') && !/indice/.test(x))) {
    const vai = (o, onde) => {
      if (Array.isArray(o)) return o.forEach((x, i) => vai(x, (x && x.id) || onde + '/' + i));
      if (o && typeof o === 'object') { for (const k in o) if (!fora.has(k)) vai(o[k], (o.id || onde.split('·')[0]) + '·' + k); return; }
      if (typeof o === 'string') { const t = !/ingles/.test(f) && /·enunciado/.test(onde) && FORMAL.exec(o); if (t) erros.push(f + ' ' + onde + ': trata por você («' + t[0].trim() + '»)'); const m = MANUAL.exec(o) || SECAO.exec(o) || (/·(enunciado|explicacao|porque)/.test(onde) && CURSO.exec(o)); if (m) erros.push(f + ' ' + onde + ': remete para um livro que o aluno não vê («' + m[0] + '»)'); }
    };
    vai(JSON.parse(readFileSync(path.join(DIR, f), 'utf8')), f);
  }
}

// 9.11: a lista dos tipos de Matemática (00-matematica-tipos.js) tem de ser igual, e pela mesma ordem, à dos exercícios (01-matematica-geradores.js): o progresso guarda-se pela posição
{ const { runInNewContext } = await import('node:vm'), js = f => readFileSync(path.join(DIR, '../js', f), 'utf8'), L = runInNewContext(js('00-matematica-tipos.js') + '\n' + js('01-matematica-geradores.js') + '\n;[TYPES, GMAT].map(X => X.map(t => [t.t, t.n, t.h, t.pri || 0].join(" | ")))', {});
  for (let i = 0; i < Math.max(L[0].length, L[1].length); i++) if (L[0][i] !== L[1][i]) erros.push(`Matemática, tipo ${i}: «${L[0][i]}» na lista e «${L[1][i]}» nos exercícios`); }

if (erros.length) {
  console.log(erros.slice(0, 80).join('\n'));
  console.log(`\nConteúdo: ${erros.length} erro(s) em ${total} itens.`);
  process.exit(1);
}
console.log(`Conteúdo: ${total} itens verificados, sem erros.`);
