/* PRONEX · anuncios/palco.js — os vídeos da PRONEX (9.0), desenhados num canvas, fotograma a fotograma.
   Regras do Kaizer (24-12-2026): cor sólida, uma peça de cada vez, sem texturas nem enfeites, sem personagem, sem traços de progresso,
   o nome PRONEX em cima, nunca partir «Modelação 3D» em duas linhas, e a música vem sempre de um banco de sons.
   Um vídeo é uma lista de cenas: { ate: segundos, cor, faz(t, k) }. t = segundos dentro da cena; k = 0 a 1.
   filma.mjs abre esta página, chama prepara(nome, formato) e depois pinta(segundo) para cada fotograma. */
const TI = '#0A0F2C', BR = '#FFFFFF', C = document.getElementById('c'), g = C.getContext('2d'); let W = 1280, H = 720, V = false, CENAS = [], IMG = {}, DUR = 0, LOGO, EVENTOS = [];
const cl = v => Math.max(0, Math.min(1, v)), fase = (t, a, b) => cl((t - a) / (b - a)), sai = x => 1 - Math.pow(1 - cl(x), 4), entra = x => Math.pow(cl(x), 3);
const mola = x => { x = cl(x); return x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -9 * x) * Math.sin((x * 7.5 - .75) * 2.0944) + 1; };
const imagem = u => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { console.error('falta', u); ok(null); }; i.src = u; });
const R = '../../../', mat = id => R + 'comum/materias/' + id + '.svg', obj = id => R + 'comum/objetos/' + id + '-g.webp';
// texto numa ou mais linhas («|» separa as linhas; nunca parte sozinho); o tamanho ajusta-se para caber na largura
function texto(s, x, y, tam, larg, o) {
  o = o || {}; const L = s.split('|'); let t = tam; g.font = '800 ' + t + 'px B'; g.letterSpacing = -t * .03 + 'px'; const m = Math.max(...L.map(l => g.measureText(l).width)); if (m > larg) { t = t * larg / m; g.font = '800 ' + t + 'px B'; g.letterSpacing = -t * .03 + 'px'; }
  g.textAlign = o.al || 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = o.cor || TI; const al = t * (o.ent || .98), y0 = y - (L.length - 1) * al / 2 + t * .34;
  // cada linha sobe de trás de uma margem, uma a seguir à outra
  L.forEach((l, i) => { const k = o.k == null ? 1 : sai((o.k - i * .12) / (1 - .12 * (L.length - 1))), f = o.f || 0, yy = y0 + i * al; g.save(); g.beginPath(); g.rect(-9999, yy - t * 1.02, 99999, t * 1.34); g.clip(); g.fillText(l, x, yy + (1 - k) * t * 1.3 - entra(f) * t * 1.3); g.restore(); });
  return { t, alt: al * L.length };
}
function peca(im, x, y, tam, o) { if (!im) return; o = o || {}; const e = (o.e == null ? 1 : o.e), r = tam / Math.max(im.width, im.height); if (e <= .001) return; g.save(); g.translate(x, y); g.rotate((o.r || 0) * Math.PI / 180); g.scale(e, e); g.drawImage(im, -im.width * r / 2, -im.height * r / 2, im.width * r, im.height * r); g.restore(); }
function caixa(x, y, l, a, r, cor) { g.fillStyle = cor; g.beginPath(); g.roundRect(x, y, l, a, r); g.fill(); }
// a marca, sempre em cima e ao meio
function marca(cor) { const h = V ? 74 : 56, w = h * LOGO.width / LOGO.height; g.font = '800 ' + h * .56 + 'px B'; g.letterSpacing = '0px'; const tw = g.measureText('PRONEX').width, x = W / 2 - (w + h * .24 + tw) / 2, y = V ? 84 : 40; g.drawImage(LOGO, x, y, w, h); g.fillStyle = cor || TI; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('PRONEX', x + w + h * .24, y + h * .54); }
// a cor seguinte entra como um círculo que cresce de um canto
function troca(cor, k, x, y) { if (k <= 0) return; g.fillStyle = cor; g.beginPath(); g.arc(x, y, Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * sai(k), 0, 7); g.fill(); }
const som = (t, n) => EVENTOS.push([t, n]);

/* ---------- anúncio de uma matéria ---------- */
const M = {
  mat: { nome: 'Matemática', cor: '#5B7CFF', tres: ['Juros', 'Salários', 'Estatística'], q: '500 € a 3 % ao ano.|Quanto tens um ano depois?', o: ['503 €', '515 €', '530 €'], c: 1, n: [['28', 'aulas'], ['42', 'tipos de exercício']] },
  filosofia: { nome: 'Filosofia', cor: '#B7A8FF', tres: ['Liberdade', 'Justiça', 'Conhecimento'], q: '«Penso, logo existo.»|Quem o escreveu?', o: ['Kant', 'Descartes', 'Hume'], c: 1, n: [['78', 'aulas'], ['369', 'exercícios']] },
  portugues: { nome: 'Português', cor: '#FF9452', tres: ['Camões', 'Eça', 'Pessoa'], q: '«O livro que me deste é bom.»|O que é «que me deste»?', o: ['Oração relativa', 'Vocativo', 'Predicativo'], c: 0, n: [['119', 'aulas'], ['734', 'exercícios']] },
  ingles: { nome: 'Inglês', cor: '#FF7D8B', tres: ['Gramática', 'Leitura', 'Escrita'], q: 'I ___ here since 2020.', o: ['live', 'am living', 'have lived'], c: 2, n: [['137', 'aulas'], ['883', 'exercícios']] },
  desenho: { nome: 'Desenho A', cor: '#FF8CC6', tres: ['Traço', 'Luz', 'Perspetiva'], q: 'Onde se encontram|as linhas paralelas?', o: ['No ponto de fuga', 'Na linha de terra', 'Na sombra'], c: 0, n: [['52', 'aulas'], ['373', 'exercícios']] },
  teologia: { nome: 'EMR', cor: '#35D0B2', tres: ['Bíblia', 'História', 'Valores'], q: 'Quem escreveu a|Carta aos Romanos?', o: ['Pedro', 'Lucas', 'Paulo'], c: 2, n: [['86', 'aulas'], ['393', 'exercícios']] },
  modelacao3d: { nome: 'Modelação 3D', cor: '#4FE0A0', tres: ['Modelar', 'Iluminar', 'Animar'], q: 'No Blender, o que puxa|uma face para fora?', o: ['Bevel', 'Extrude', 'Loop Cut'], c: 1, n: [['79', 'aulas'], ['517', 'exercícios']] },
  python: { nome: 'Python', cor: '#5CB8FF', tres: ['Variáveis', 'Ciclos', 'Funções'], q: 'O que escreve|print(7 // 2)?', o: ['3', '3.5', '4'], c: 0, n: [['78', 'aulas'], ['385', 'exercícios']] },
  psicologia: { nome: 'Psicologia', cor: '#C79BFF', tres: ['Memória', 'Emoção', 'Mente'], q: 'Quem mostrou que|aprendemos a observar?', o: ['Bandura', 'Freud', 'Pavlov'], c: 0, n: [['56', 'aulas'], ['560', 'exercícios']] },
  hca: { nome: 'História da Cultura|e das Artes', curto: 'HCA', cor: '#FFB84D', tres: ['Grécia', 'Gótico', 'Barroco'], q: 'De que estilo são|os Jerónimos?', o: ['Barroco', 'Manuelino', 'Românico'], c: 1, n: [['20', 'aulas'], ['80', 'exercícios']] }
};
const SEQ = ['#FFCC33', '#FF7F66', '#35D6A4', '#6DBBFF', '#FF8CC6', '#C0B2FF'];
function materia(id) {
  const m = M[id], U = SEQ.filter(c => c !== m.cor), f = IMG.f; CENAS = []; const add = (dur, cor, faz, so) => CENAS.push({ dur, cor, faz, so });
  add(2.5, m.cor, t => { peca(f, W / 2, V ? H * .43 : H * .45, V ? 520 : 330, { e: mola(fase(t, .05, .95)), r: (1 - sai(fase(t, .05, .9))) * -14 }); texto(m.nome, W / 2, V ? H * .74 : H * .815, V ? 118 : 104, W * .88, { k: fase(t, .45, 1.15) }); });
  m.tres.forEach((x, i) => add(.92, U[i], t => { texto(x, W / 2, H * .52, V ? 190 : 210, W * .86, { k: fase(t, .05, .5) }); }));
  add(5.4, BR, t => {
    const top = V ? H * .29 : H * .27; texto(m.q, W / 2, top, V ? 74 : 62, W * .88, { k: fase(t, .15, .9) });
    const l = V ? W * .84 : 330, a = V ? 132 : 116, gap = V ? 26 : 28, tot = V ? 0 : l * 3 + gap * 2, resp = 3.1;
    m.o.forEach((o, i) => { const e = sai(fase(t, 1 + i * .14, 1.6 + i * .14)), x = V ? W / 2 : W / 2 - tot / 2 + i * (l + gap) + l / 2, y = V ? H * .5 + i * (a + gap) : H * .64, certo = i === m.c, k = fase(t, resp, resp + .28); if (e <= 0) return;
      g.save(); g.translate(x, y); const z = e * (certo && k > 0 ? 1 + .06 * Math.sin(Math.PI * fase(t, resp, resp + .5)) : 1); g.scale(z, z); if (!certo) g.globalAlpha = 1 - .55 * k; caixa(-l / 2, -a / 2, l, a, a / 2, certo && k > 0 ? '#35D6A4' : '#E8EDFF'); texto(o, 0, 0, V ? 54 : 44, l * .82); g.restore(); });
  });
  add(2.7, U[3], t => { m.n.forEach((n, i) => { const x = V ? W / 2 : W * (i ? .7 : .3), y = V ? H * (i ? .68 : .38) : H * .5, k = fase(t, .1 + i * .2, .8 + i * .2), v = +n[0] ? String(Math.round(+n[0] * sai(fase(t, .1 + i * .2, 1.3 + i * .2)))) : n[0]; texto(v, x, y - (V ? 40 : 34), V ? 250 : 220, W * (V ? .8 : .4), { k }); texto(n[1], x, y + (V ? 130 : 112), V ? 66 : 54, W * .4, { k }); }); });
  add(3.6, m.cor, t => { peca(f, W / 2, V ? H * .36 : H * .34, V ? 380 : 230, { e: mola(fase(t, .05, .9)) }); texto('Aprende|de graça', W / 2, V ? H * .64 : H * .68, V ? 150 : 128, W * .86, { k: fase(t, .3, 1.1) }); });
  som(.08, 'subir'); let s = 2.5; m.tres.forEach(() => { som(s + .02, 'abrir'); s += .92; }); som(s + 1, 'toque'); som(s + 3.1, 'certo'); s += 5.4; som(s + .1, 'escolher'); s += 2.7; som(s + .05, 'vitoria');
  return [f];
}
/* ---------- a marca: um cubo que passa a site ---------- */
function daMarca(en) {
  CENAS = []; const T = (a, b) => en ? b : a, add = (dur, cor, faz, so) => CENAS.push({ dur, cor, faz, so }), cubo = (k, x, y, tam, e) => peca(IMG.q[Math.max(0, Math.min(63, Math.round(k * 63)))], x, y, tam, { e });
  add(2.4, '#5B7CFF', t => { texto(T('Tens|uma ideia?', 'Got|an idea?'), W / 2, H * .53, V ? 170 : 180, W * .84, { k: fase(t, .1, .9) }); });
  add(3.8, '#FFCC33', t => { const y = V ? H * .57 : H * .52, x = V ? W / 2 : W * .69; cubo(.36 * fase(t, 0, 3.8), x, y, V ? 640 : 590, mola(fase(t, .05, .9))); texto(T('Damos-lhe|forma.', 'We give it|shape.'), V ? W / 2 : W * .07, V ? H * .23 : H * .53, V ? 120 : 112, V ? W * .86 : W * .37, { k: fase(t, .3, 1.1), al: V ? 'center' : 'left' }); });
  add(4.2, '#A48BFF', t => { const y = V ? H * .57 : H * .52, x = V ? W / 2 : W * .69; cubo(.36 + .64 * fase(t, .1, 3.3), x, y, V ? 640 : 590, 1); texto(T('E pomo-la|online.', 'And put it|online.'), V ? W / 2 : W * .07, V ? H * .23 : H * .53, V ? 120 : 112, V ? W * .86 : W * .37, { k: fase(t, .3, 1.1), al: V ? 'center' : 'left' }); });
  [['#35D6A4', 'cartao_digital', T('Cartão digital', 'Digital card')], ['#FF8CC6', 'marca_site', T('Marca e site', 'Brand and site')], ['#FF7F66', 'modelacao3d', T('Modelação 3D', '3D modelling')]].forEach((x, i) => add(1.25, x[0], t => { peca(IMG['s' + i], W / 2, V ? H * .45 : H * .44, V ? 500 : 340, { e: mola(fase(t, .02, .7)), r: (1 - sai(fase(t, 0, .7))) * 12 }); texto(x[2], W / 2, V ? H * .74 : H * .83, V ? 104 : 96, W * .88, { k: fase(t, .15, .7) }); }));
  add(2.6, '#6DBBFF', t => { texto(T('Preço à vista.|Prazo combinado.', 'Clear prices.|Agreed dates.'), W / 2, H * .53, V ? 112 : 128, W * .86, { k: fase(t, .1, 1) }); });
  add(3.6, '#5B7CFF', t => { peca(LOGO, W / 2, V ? H * .4 : H * .4, V ? 400 : 270, { e: mola(fase(t, .05, .95)) }); texto('PRONEX', W / 2, V ? H * .63 : H * .74, V ? 170 : 150, W * .8, { k: fase(t, .4, 1.1), cor: BR }); texto(T('Lousã, Portugal', 'Lousã, Portugal'), W / 2, V ? H * .72 : H * .885, V ? 54 : 44, W * .8, { k: fase(t, .7, 1.4) }); }, 1);
  let s = 0; [2.4, 3.8, 4.2, 1.25, 1.25, 1.25, 2.6, 3.6].forEach((d, i) => { som(s + .04, ['subir', 'abrir', 'abrir', 'escolher', 'escolher', 'escolher', 'toque', 'vitoria'][i]); s += d; });
}
/* ---------- boas-vindas: o que há na app ---------- */
function boasVindas() {
  CENAS = []; const add = (dur, cor, faz, so) => CENAS.push({ dur, cor, faz, so }), par = (cor, im, tit, sub, dur) => add(dur || 3.1, cor, t => { if (V) { peca(IMG[im], W / 2, H * .42, 520, { e: mola(fase(t, .03, .85)), r: (1 - sai(fase(t, 0, .8))) * -10 }); texto(tit, W / 2, H * .69, 130, W * .88, { k: fase(t, .25, .95) }); texto(sub, W / 2, H * .79, 56, W * .86, { k: fase(t, .5, 1.2) }); } else { peca(IMG[im], W * .72, H * .53, 420, { e: mola(fase(t, .03, .85)), r: (1 - sai(fase(t, 0, .8))) * 10 }); texto(tit, W * .07, H * .47, 128, W * .46, { k: fase(t, .25, .95), al: 'left' }); texto(sub, W * .07, H * .66, 46, W * .46, { k: fase(t, .5, 1.2), al: 'left' }); } });
  add(2.4, '#5B7CFF', t => { peca(LOGO, W / 2, H * .42, V ? 440 : 300, { e: mola(fase(t, .05, .95)) }); texto('Olá!', W / 2, V ? H * .68 : H * .79, V ? 190 : 170, W * .8, { k: fase(t, .4, 1.1) }); }, 1);
  par('#6DBBFF', 'aula', 'Aprende', 'Aulas curtas, com exemplos'); par('#35D6A4', 'alvo', 'Pratica', 'Pergunta a pergunta'); par('#FFCC33', 'podio', 'Sobe', 'Pontos, ligas e desafios'); par('#FF9A52', 'trabalhos', 'Trabalha', 'Pede ou oferece ajuda'); par('#FF8CC6', 'comunidade', 'Partilha', 'Dúvidas, ideias e projetos');
  add(3.4, '#5B7CFF', t => { texto('Por onde|começas?', W / 2, H * .53, V ? 180 : 190, W * .86, { k: fase(t, .1, 1) }); });
  let s = 0; [2.4, 3.1, 3.1, 3.1, 3.1, 3.1, 3.4].forEach((d, i) => { som(s + .04, i === 0 ? 'subir' : i === 6 ? 'vitoria' : 'abrir'); s += d; });
}
async function prepara(nome, formato) {
  V = formato === 'v'; W = C.width = V ? 720 : 1280; H = C.height = V ? 1280 : 720; EVENTOS = []; IMG = {}; await document.fonts.load('800 80px B', 'Aãç€∞'); await document.fonts.ready; LOGO = await imagem(R + 'comum/logo.webp');
  const id = nome.replace('materia-', '');
  if (M[id]) { IMG.f = await imagem(mat(id)); materia(id); }
  else if (/^marca/.test(nome)) { IMG.q = await Promise.all(Array.from({ length: 64 }, (_, i) => imagem(R + 'comum/cena/g/' + String(i).padStart(2, '0') + '.webp'))); for (const [i, n] of [obj('cartao_digital'), obj('marca_site'), mat('modelacao3d')].entries()) IMG['s' + i] = await imagem(n); daMarca(/en$/.test(nome)); }
  else { for (const n of ['aula', 'alvo', 'podio', 'trabalhos', 'comunidade']) IMG[n] = await imagem(obj(n)); boasVindas(); }
  DUR = CENAS.reduce((a, c) => a + c.dur, 0); return { dur: DUR, w: W, h: H, eventos: EVENTOS };
}
function pinta(s) {
  let a = 0, i = 0; while (i < CENAS.length - 1 && s >= a + CENAS[i].dur) a += CENAS[i++].dur; const t = s - a, c = CENAS[i], ant = CENAS[i - 1], T = .42;
  // a cena anterior fica por baixo enquanto a cor nova cresce
  if (ant && t < T) { g.fillStyle = ant.cor; g.fillRect(0, 0, W, H); ant.faz(ant.dur + t); } else { g.fillStyle = c.cor; g.fillRect(0, 0, W, H); }
  if (ant && t < T) { g.save(); const x = i % 2 ? 0 : W, y = i % 3 ? H : 0; g.beginPath(); g.arc(x, y, Math.hypot(W, H) * sai(t / T), 0, 7); g.clip(); g.fillStyle = c.cor; g.fillRect(0, 0, W, H); c.faz(t); g.restore(); } else c.faz(t);
  if (!c.so) marca();   // nas cenas em que o logótipo já é a peça, não se repete em cima
}
const foto = (s, q) => { pinta(s); return C.toDataURL('image/jpeg', q || .92).slice(23); };
