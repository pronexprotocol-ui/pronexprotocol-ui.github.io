/* PRONEX · anuncios/palco.js — os vídeos da PRONEX (9.2), desenhados num canvas, fotograma a fotograma, a 60 por segundo.
   Regras do Kaizer: cor sólida, uma ideia de cada vez, sem texturas, sem traços de progresso, o nome PRONEX em cima, nunca partir
   «Modelação 3D» em duas linhas, música e sons só de bancos de sons, e o Kaizer em 2D a apresentar (o personagem de comum/kz.js, desenhado aqui instante a instante).
   Um vídeo é uma lista de cenas: { dur, cor, faz(t, k), passa }. t = segundos dentro da cena; passa = a maneira de entrar.
   filma.mjs abre esta página, chama prepara(nome, formato) e depois pinta(segundo) para cada fotograma. */
const TI = '#0A0F2C', BR = '#FFFFFF', C = document.getElementById('c'), g = C.getContext('2d'); let W = 1280, H = 720, V = false, CENAS = [], IMG = {}, DUR = 0, LOGO, EVENTOS = [];
const cl = v => Math.max(0, Math.min(1, v)), fase = (t, a, b) => cl((t - a) / (b - a)), sai = x => 1 - Math.pow(1 - cl(x), 4), entra = x => Math.pow(cl(x), 3), meio = x => { x = cl(x); return x < .5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2; };
const mola = x => { x = cl(x); return x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -9 * x) * Math.sin((x * 7.5 - .75) * 2.0944) + 1; };
const imagem = u => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { console.error('falta', u); ok(null); }; i.src = u; });
const R = '../../../', mat = id => R + 'comum/materias/' + id + '.webp', obj = id => R + 'comum/objetos/' + id + '-g.webp';
// a largura de cada letra, com os acertos entre letras que a fonte já traz
const letras = l => { const X = []; for (let i = 0; i <= l.length; i++) X.push(g.measureText(l.slice(0, i)).width); return X; };
/* texto numa ou mais linhas («|» separa as linhas; nunca parte sozinho); o tamanho ajusta-se para caber na largura.
   o.s: segundos desde que começou a entrar. Cada letra salta de trás da linha de baixo, uma a seguir à outra. */
function texto(s, x, y, tam, larg, o) {
  o = o || {}; const L = s.split('|'); let t = tam; const fonte = () => { g.font = '800 ' + t + 'px B'; g.letterSpacing = -t * .03 + 'px'; }; fonte(); const m = Math.max(...L.map(l => g.measureText(l).width)); if (m > larg) { t = t * larg / m; fonte(); }
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = o.cor || TI; const al = t * (o.ent || .98), y0 = y - (L.length - 1) * al / 2 + t * .34, S = o.s == null ? 99 : o.s; let n = 0; const passo = Math.min(.028, .5 / Math.max(1, s.length));
  L.forEach((l, i) => { const X = letras(l), lw = X[l.length], xx = (o.al || 'center') === 'center' ? x - lw / 2 : x, yy = y0 + i * al; g.save(); g.beginPath(); g.rect(-9999, yy - t * 1.06, 99999, t * 1.4); g.clip();
    if (S > n * passo + l.length * passo + .62) { g.fillText(l, xx, yy); n += l.length; }
    else for (let j = 0; j < l.length; j++, n++) { const k = sai((S - n * passo) / .55); if (k <= 0 || l[j] === ' ') continue; g.save(); g.translate(xx + X[j], yy + (1 - k) * t * 1.25); g.rotate((1 - k) * .22); g.fillText(l[j], 0, 0); g.restore(); }
    g.restore(); });
  return { t, alt: al * L.length };
}
// uma figura: entra com um salto e depois fica a pairar devagar; a sombra no chão acompanha
function peca(im, x, y, tam, o) {
  if (!im) return; o = o || {}; const s = o.s == null ? 9 : o.s, e = (o.e == null ? 1 : o.e) * mola(s / .95), r = tam / Math.max(im.width, im.height); if (e <= .001) return; const ar = o.quieta ? 0 : 1, sobe = Math.sin(s * 1.9) * tam * .014 * ar, gira = (o.r || 0) * (1 - sai(s / .9)) + Math.sin(s * 1.35) * 1.6 * ar;
  if (!o.semchao) { g.fillStyle = 'rgba(10,15,44,.13)'; g.beginPath(); g.ellipse(x, y + im.height * r * .5 + tam * .035, tam * .33 * e * (1 - sobe / tam * 4), tam * .032 * e, 0, 0, 7); g.fill(); }
  g.save(); g.translate(x + (o.dx || 0) * (1 - sai(s / .7)), y - sobe + (1 - sai(s / .6)) * tam * .3); g.rotate(gira * Math.PI / 180); const es = 1 + .06 * Math.sin(Math.min(1, s / .6) * Math.PI) * (s < .6 ? 1 : 0); g.scale(e / es, e * es); g.drawImage(im, -im.width * r / 2, -im.height * r / 2, im.width * r, im.height * r); g.restore();
}
/* o Kaizer em 2D. gestos: [[segundo, gesto], …], os de comum/kz.js; depois de um gesto que acaba fica parado. alt: altura dele em píxeis, da cabeça aos pés.
   o.meio: só da cintura para cima, assente na borda de baixo; o.y: onde ficam os pés; o.desce: 0 a 1, sai por baixo */
function eu(gestos, t, x, alt, o) {
  o = o || {}; const L = []; gestos.forEach((q, i) => { L.push(q); const fim = q[0] + pxKz.dura(q[1]), seg = gestos[i + 1]; if (!CICLO.has(q[1]) && (!seg || seg[0] > fim)) L.push([fim, 'parado']); }); let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++;
  const Q = pxKz.QUADROS[o.meio ? 'meio' : 'corpo'], z = alt / 985, w = Q[2] * z, h = Q[3] * z, d = t - L[i][0], ant = L[i - 1], base = o.meio ? H + 2 : (o.y || H * .965) + 46 * z, sobe = L[0][1] === 'entrar' ? 1 : sai((t - (o.a || 0)) / .7);
  pxKz.instante(g, { gesto: L[i][1], t: Math.max(0, d), quadro: o.meio ? 'meio' : 'corpo', x: x - w / 2, y: base - h + (1 - sobe) * h * 1.1 + (o.desce || 0) * h * 1.15, w, relogio: 1.3, coroa: L.slice(0, i).some(q => q[1] === 'coroa'), ...(ant && d < .3 ? { de: ant[1], deT: L[i][0] - ant[0] + d, mistura: d / .3 } : {}) });
}
const CICLO = new Set(['parado', 'mostrar', 'apontar', 'apontar-e', 'pensar', 'falar', 'desenhar', 'ler', 'procurar', 'andar', 'andar-e', 'sentar']);
function caixa(x, y, l, a, r, cor) { g.fillStyle = cor; g.beginPath(); g.roundRect(x, y, l, a, r); g.fill(); }
// a marca, sempre em cima e ao meio
function marca(cor) { const h = V ? 74 : 56, w = h * LOGO.width / LOGO.height; g.font = '800 ' + h * .56 + 'px B'; g.letterSpacing = '0px'; const tw = g.measureText('PRONEX').width, x = W / 2 - (w + h * .24 + tw) / 2, y = V ? 84 : 40; g.drawImage(LOGO, x, y, w, h); g.fillStyle = cor || TI; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('PRONEX', x + w + h * .24, y + h * .54); }
const som = (t, n) => EVENTOS.push([t, n]);
/* ---------- as passagens entre cenas (k = 0 a 1): desenham a forma onde a cor nova já se vê ---------- */
const PASSA = {
  circulo: (k, i) => { const x = i % 2 ? 0 : W, y = i % 3 ? H : 0; g.arc(x, y, Math.hypot(W, H) * 1.02 * meio(k), 0, 7); },
  cortina: k => { const y = H * 1.25 * (1 - meio(k)), c = H * .24 * Math.sin(Math.PI * k); g.moveTo(-9, H + 9); g.lineTo(-9, y); g.quadraticCurveTo(W / 2, y - c, W + 9, y); g.lineTo(W + 9, H + 9); g.closePath(); },
  faixas: k => { const n = V ? 4 : 6; for (let j = 0; j < n; j++) { const q = meio(cl(k * 1.55 - j * .55 / n)), a = H * q; g.rect(W / n * j - .5, j % 2 ? H - a : 0, W / n + 1, a); } },
  lado: k => { const q = meio(k), x = W * 1.35 * (1 - q); g.moveTo(x, -9); g.lineTo(W * 1.4, -9); g.lineTo(W * 1.4, H + 9); g.lineTo(x - W * .32 * (1 - q), H + 9); g.closePath(); },
  porta: k => { const q = meio(k), l = W * 1.04 * q, a = H * 1.04 * Math.pow(q, .8), r = Math.min(l, a) * .24 * (1 - q); g.roundRect(W / 2 - l / 2, H / 2 - a / 2, l, a, r); }
}, ORDEM = ['circulo', 'cortina', 'faixas', 'lado', 'porta'];

/* ---------- anúncio de uma matéria: a pergunta, o que há lá dentro, um exercício, os números ---------- */
const M = {
  mat: { nome: 'Matemática', cor: '#5B7CFF', g: 'Muda o método|e muda quem é eleito', d: [['bandeira', 'Eleições: Borda,|Hondt e Sainte-Laguë'], ['moeda', 'Salário, IRS e juros,|passo a passo'], ['barras', 'Estatística que se|lê num gráfico']], q: '500 € a 3 % ao ano.|Quanto tens um ano depois?', o: ['503 €', '515 €', '530 €'], c: 1, n: [['28', 'aulas'], ['42', 'tipos de exercício']] },
  filosofia: { nome: 'Filosofia', cor: '#B7A8FF', g: 'E se nunca|tiveste escolha?', d: [['pergunta', 'Livre-arbítrio,|Kant e Mill'], ['texto', 'Argumentos que se|aguentam de pé'], ['lupa', 'Descartes, Hume|e a ciência']], q: '«Penso, logo existo.»|Quem o escreveu?', o: ['Kant', 'Descartes', 'Hume'], c: 1, n: [['78', 'aulas'], ['369', 'exercícios']] },
  portugues: { nome: 'Português', cor: '#FF9452', g: 'Um texto diz mais|do que parece', d: [['livro', 'De Camões a|Pessoa e Saramago'], ['texto', 'Gramática, da|palavra à frase'], ['ficha', 'Treino para|o exame 639']], q: '«O livro que me deste é bom.»|O que é «que me deste»?', o: ['Oração relativa', 'Vocativo', 'Predicativo'], c: 0, n: [['119', 'aulas'], ['734', 'exercícios']] },
  ingles: { nome: 'Inglês', cor: '#FF7D8B', g: 'How far can|your English go?', d: [['mapa', 'Do B1 ao B2,|tema a tema'], ['fones', 'Ler, ouvir|e escrever'], ['ficha', 'Treino para|o exame 550']], q: 'I ___ here since 2020.', o: ['live', 'am living', 'have lived'], c: 2, n: [['137', 'aulas'], ['883', 'exercícios']] },
  desenho: { nome: 'Desenho A', cor: '#FF8CC6', g: 'Ver é o|primeiro traço', d: [['ideia', 'Luz, volume|e espaço'], ['foto', 'Cor, perspetiva|e figura humana'], ['design', 'Desenhas no ecrã|ou no papel']], q: 'Onde se encontram|as linhas paralelas?', o: ['No ponto de fuga', 'Na linha de terra', 'Na sombra'], c: 0, n: [['52', 'aulas'], ['373', 'exercícios']] },
  teologia: { nome: 'EMR', cor: '#35D0B2', g: 'De onde vem|o sentido da vida?', d: [['livro', 'Antigo e|Novo Testamento'], ['comunidade', 'Fé, ética|e sociedade'], ['lupa', 'Fé, razão|e ciência']], q: 'Quem escreveu a|Carta aos Romanos?', o: ['Pedro', 'Lucas', 'Paulo'], c: 2, n: [['86', 'aulas'], ['393', 'exercícios']] },
  modelacao3d: { nome: 'Modelação 3D', cor: '#4FE0A0', g: 'Tudo começa|num cubo', d: [['foguetao', 'Modelar, iluminar|e animar'], ['ferramentas', 'Tarefas práticas|no Blender'], ['pista', 'Do Blender ao|motor de jogo']], q: 'No Blender, o que puxa|uma face para fora?', o: ['Bevel', 'Extrude', 'Loop Cut'], c: 1, n: [['79', 'aulas'], ['517', 'exercícios']] },
  python: { nome: 'Python', cor: '#5CB8FF', g: 'Escreve, executa|e vê acontecer', d: [['ficha', 'Decisões, ciclos|e funções'], ['telefone', 'O código corre no|teu telemóvel'], ['quadro', 'Ficheiros, dados e|um projeto teu']], q: 'O que escreve|print(7 // 2)?', o: ['3', '3.5', '4'], c: 0, n: [['78', 'aulas'], ['385', 'exercícios']] },
  psicologia: { nome: 'Psicologia', cor: '#C79BFF', g: 'Porque é que fazes|o que fazes?', d: [['ideia', 'Cérebro, emoção|e memória'], ['perfil', 'Como aprendes|e como cresces'], ['estudar', 'E as cadeiras|da licenciatura']], q: 'Quem mostrou que|aprendemos a observar?', o: ['Bandura', 'Freud', 'Pavlov'], c: 0, n: [['56', 'aulas'], ['560', 'exercícios']] },
  hca: { nome: 'História da Cultura|e das Artes', curto: 'HCA', cor: '#FFB84D', g: 'Cada época|deixou uma pista', d: [['mapa', 'Antiguidade e|Idade Média'], ['foto', 'Idade Moderna|e século XIX'], ['video', 'Do século XX|à arte digital']], q: 'De que estilo são|os Jerónimos?', o: ['Barroco', 'Manuelino', 'Românico'], c: 1, n: [['20', 'aulas'], ['80', 'exercícios']] }
};
// ao alto, uma frase comprida reparte-se por mais linhas para as letras ficarem grandes
const aoAlto = f => { const L = ['']; f.replace('|', ' ').split(' ').forEach(p => { const u = L[L.length - 1]; if (u && (u + ' ' + p).length > 12) L.push(p); else L[L.length - 1] = u ? u + ' ' + p : p; }); return L.join('|'); };
const SEQ = ['#FFCC33', '#FF7F66', '#35D6A4', '#6DBBFF', '#FF8CC6', '#C0B2FF'], junta = (dur, cor, faz, o) => CENAS.push(Object.assign({ dur, cor, faz }, o));
function materia(id) {
  const m = M[id], U = SEQ.filter(c => c !== m.cor), f = IMG.f; CENAS = [];
  junta(2.7, U[U.length - 1], t => { if (V) { texto(aoAlto(m.g), W / 2, H * .3, 118, W * .86, { s: t - .12 }); eu([[0, 'pensar']], t, W / 2, 980, { meio: 1 }); } else { texto(m.g, W * .06, H * .54, 118, W * .56, { s: t - .12, al: 'left' }); eu([[0, 'pensar']], t, W * .8, 560); } });
  junta(2.3, m.cor, t => { peca(f, W / 2, V ? H * .42 : H * .43, V ? 600 : 390, { s: t, r: -16 }); texto(m.nome, W / 2, V ? H * .74 : H * .84, V ? 118 : 104, W * .88, { s: t - .3 }); }, { passa: 'porta' });
  m.d.forEach((x, i) => junta(1.75, U[i], t => { if (V) { peca(IMG['d' + i], W / 2, H * .4, 500, { s: t, r: 14 }); texto(x[1], W / 2, H * .69, 98, W * .86, { s: t - .2 }); } else { peca(IMG['d' + i], i % 2 ? W * .27 : W * .73, H * .54, 400, { s: t, r: i % 2 ? -14 : 14 }); texto(x[1], i % 2 ? W * .49 : W * .07, H * .54, 92, W * .44, { s: t - .2, al: 'left' }); } }));
  const resp = 3.1;
  junta(5.4, BR, t => {
    const top = V ? H * .235 : H * .26; texto(m.q, V ? W / 2 : W * .39, top, V ? 74 : 60, V ? W * .88 : W * .66, { s: t - .15 });
    const l = V ? W * .78 : 420, a = V ? 104 : 88, gap = V ? 22 : 18;
    if (V) eu([[0, 'pensar'], [resp + .06, 'certo']], t, W / 2, 800, { a: .25, meio: 1 }); else eu([[0, 'pensar'], [resp + .06, 'vitoria']], t, W * .82, 520, { a: .25 });
    m.o.forEach((o, i) => { const e = sai(fase(t, 1 + i * .14, 1.6 + i * .14)), x = V ? W / 2 : W * .39, y = V ? H * .365 + i * (a + gap) : H * .475 + i * (a + gap), certo = i === m.c, k = fase(t, resp, resp + .28); if (e <= 0) return;
      g.save(); g.translate(x - (1 - e) * W * .5, y); const z = certo && k > 0 ? 1 + .07 * Math.sin(Math.PI * fase(t, resp, resp + .5)) : 1; g.scale(z, z); if (!certo) g.globalAlpha = 1 - .62 * k; caixa(-l / 2, -a / 2, l, a, a / 2, certo && k > 0 ? '#35D6A4' : '#E3E9FF'); texto(o, 0, 0, V ? 50 : 42, l * .82); g.restore(); });
  });
  junta(2.6, U[3], t => { m.n.forEach((n, i) => { const x = V ? W / 2 : W * (i ? .7 : .3), y = V ? H * (i ? .68 : .38) : H * .5, k = t - .1 - i * .2, v = String(Math.round(+n[0] * sai(fase(k, 0, 1.2)))); texto(v, x, y - (V ? 40 : 34), V ? 250 : 220, W * (V ? .8 : .4), { s: k > .5 ? 9 : k }); texto(n[1], x, y + (V ? 130 : 112), V ? 66 : 54, W * .4, { s: k - .1 }); }); });
  junta(3.6, m.cor, t => { const nome = m.curto || m.nome; if (V) { texto('Estuda ' + nome + '|de graça', W / 2, H * .3, 120, W * .86, { s: t - .15 }); eu([[0, 'vitoria']], t, W / 2, 560); } else { texto('Estuda|' + nome + '|de graça', W * .07, H * .56, 128, W * .46, { s: t - .15, al: 'left' }); eu([[0, 'apontar-e']], t, W * .77, 570); } });
  som(.1, 'subir'); let s = 2.7; som(s + .05, 'abrir'); s += 2.3; m.d.forEach(() => { som(s + .04, 'escolher'); s += 1.75; }); som(s + 1, 'toque'); som(s + 1.14, 'toque'); som(s + 1.28, 'toque'); som(s + resp, 'certo'); s += 5.4; som(s + .1, 'escolher'); s += 2.6; som(s + .05, 'vitoria');
}
/* ---------- a marca: ele apresenta, o produto monta-se, entra numa página e fica à venda ---------- */
const CENA60 = window.CENA60 || '/cena60/';
function daMarca(en) {
  CENAS = []; const T = (a, b) => en ? b : a, x3 = V ? W / 2 : W * .69, y3 = V ? H * .6 : H * .54, l3 = V ? 740 : 700, quadro = (a, b, t, d) => IMG.q[Math.max(0, Math.min(172, Math.round((a + (b - a) * cl(t / d)) * 172)))];
  const lado = (s, t) => texto(s, V ? W / 2 : W * .06, V ? H * .255 : H * .54, V ? 98 : 112, V ? W * .88 : W * .38, { s: t - .2, al: V ? 'center' : 'left' });
  junta(3.3, '#5B7CFF', t => { if (V) { texto(T('O teu negócio|merece um site|feito de raiz', 'Your business|deserves a site|made from scratch'), W / 2, H * .3, 104, W * .88, { s: t - .15 }); eu([[0, 'entrar'], [1.45, 'acenar']], t, W / 2, 720); } else { texto(T('O teu negócio|merece um site|feito de raiz', 'Your business|deserves a site|made from scratch'), W * .06, H * .55, 104, W * .47, { s: t - .15, al: 'left' }); eu([[0, 'entrar'], [1.45, 'acenar']], t, W * .77, 570); } });
  // a peça nasce entre as mãos dele, cresce até ao seu lugar e ele sai por baixo
  junta(4.6, '#FFCC33', t => { const k = meio(fase(t, .75, 2)), h = V ? 720 : 570, my = H * .965 - h * .6, q = .13 + .87 * k; eu([[0, 'mostrar']], t, x3, h, { a: -1, desce: meio(fase(t, 1.05, 2)) }); peca(quadro(0, .47, t - .9, 3.4), x3, my + (y3 - my) * k, l3 * q, { s: t - .45, quieta: 1, semchao: 1 }); lado(T('Modelamos|o que vendes', 'We model|what you sell'), t); }, { passa: 'cortina' });
  junta(4.4, '#A48BFF', t => { peca(quadro(.47, 1, t - .1, 3.6), x3, y3, l3, { quieta: 1, semchao: 1 }); lado(T('Montamos|a página|à volta dele', 'We build|the page|around it'), t); }, { passa: 'lado' });
  [['#6DBBFF', 'cartao_digital', T('Cartão digital', 'Digital card'), T('120 €, em 3 a 5 dias', '€120, in 3 to 5 days')], ['#FF8CC6', 'pagina_unica', T('Página única', 'One-page site'), T('290 €, em 1 a 2 semanas', '€290, in 1 to 2 weeks')], ['#35D6A4', 'site_pro', T('Site profissional', 'Professional site'), T('390 €, em 2 a 4 semanas', '€390, in 2 to 4 weeks')]].forEach((x, i) => junta(1.75, x[0], t => { peca(IMG['s' + i], W / 2, V ? H * .4 : H * .41, V ? 560 : 380, { s: t, r: i % 2 ? -12 : 12 }); texto(x[2], W / 2, V ? H * .69 : H * .77, V ? 108 : 92, W * .88, { s: t - .15 }); texto(x[3], W / 2, V ? H * .765 : H * .895, V ? 52 : 44, W * .86, { s: t - .35 }); }));
  junta(2.7, '#FF9A52', t => { texto(T('Vês o preço|antes de falares|connosco', 'You see the price|before you|talk to us'), W / 2, H * .53, V ? 116 : 124, W * .86, { s: t - .1 }); }, { passa: 'porta' });
  junta(4, '#5B7CFF', t => { const s = T('Calcula|o preço do teu', 'Work out|yours'), u = 'pronexprotocol-ui.github.io'; if (V) { texto(s, W / 2, H * .27, 128, W * .88, { s: t - .15 }); texto(u, W / 2, H * .385, 44, W * .86, { s: t - .7 }); eu([[0, 'mostrar']], t, W / 2, 700); } else { texto(s, W * .06, H * .47, 124, W * .5, { s: t - .15, al: 'left' }); texto(u, W * .062, H * .72, 40, W * .44, { s: t - .7, al: 'left' }); eu([[0, 'apontar-e']], t, W * .79, 570); } });
  let s = 0; [3.3, 4.6, 4.4, 1.75, 1.75, 1.75, 2.7, 4].forEach((d, i) => { som(s + .05, ['subir', 'abrir', 'abrir', 'escolher', 'escolher', 'escolher', 'moeda', 'vitoria'][i]); s += d; }); som(3.3 + .9, 'subir'); som(3.3 + 4.6 + 3.5, 'certo');
}
/* ---------- boas-vindas: ele mostra o que há na app ---------- */
function boasVindas() {
  CENAS = []; const par = (cor, gestos, tit, sub, i) => junta(2.9, cor, t => { if (V) { texto(tit, W / 2, H * .2, 132, W * .88, { s: t - .15 }); texto(sub, W / 2, H * .305, 54, W * .86, { s: t - .4, ent: 1.12 }); eu(gestos, t, W / 2, i === 1 ? 580 : 760); } else { const d = i % 2; eu(gestos, t, d ? W * .24 : W * .77, 570); texto(tit, d ? W * .46 : W * .07, H * .46, 116, W * .46, { s: t - .15, al: 'left' }); texto(sub, d ? W * .46 : W * .07, H * .68, 44, W * .44, { s: t - .4, al: 'left', ent: 1.16 }); } });
  junta(3.4, '#5B7CFF', t => { if (V) { texto('Olá! Bem-vindo|à PRONEX', W / 2, H * .24, 124, W * .88, { s: t - .15 }); eu([[0, 'entrar'], [1.45, 'acenar']], t, W / 2, 760); } else { texto('Olá!|Bem-vindo|à PRONEX', W * .06, H * .55, 130, W * .47, { s: t - .15, al: 'left' }); eu([[0, 'entrar'], [1.45, 'acenar']], t, W * .77, 570); } });
  par('#6DBBFF', [[-2.2, 'ler']], 'Aprende', 'Aulas de 2 minutos,|com um exemplo resolvido', 0); par('#35D6A4', [[0, 'pensar'], [1, 'certo']], 'Treina', 'Exercícios com números|sempre novos', 1); par('#FFCC33', [[-.2, 'coroa']], 'Sobe de liga', 'Cada resposta certa|dá-te pontos', 2); par('#FF9A52', [[-1.7, 'desenhar']], 'Trabalha', 'Pede ajuda num projeto|ou faz o de outra pessoa', 3); par('#FF8CC6', [[0, 'procurar']], 'Pergunta', 'Alguém já teve|a mesma dúvida', 4);
  junta(3.4, '#5B7CFF', t => { if (V) { texto('Por onde|começas?', W / 2, H * .24, 160, W * .86, { s: t - .15 }); eu([[0, 'pensar'], [1.4, 'mostrar']], t, W / 2, 760); } else { texto('Por onde|começas?', W * .06, H * .55, 140, W * .42, { s: t - .15, al: 'left' }); eu([[0, 'pensar'], [1.4, 'apontar-e']], t, W * .77, 570); } });
  let s = 0; [3.4, 2.9, 2.9, 2.9, 2.9, 2.9, 3.4].forEach((d, i) => { som(s + .05, i === 0 ? 'subir' : i === 6 ? 'vitoria' : 'abrir'); s += d; });
}
/* ---------- o personagem: cada gesto e o sítio da app onde aparece (só para mostrar; não vai para o site) ---------- */
function personagem() {
  CENAS = []; const C6 = ['#5B7CFF', '#FFCC33', '#35D6A4', '#6DBBFF', '#FF7F66', '#C0B2FF', '#FFCC33', '#A48BFF', '#FF9A52', '#6DBBFF', '#FF8CC6', '#5B7CFF'];
  [[3.6, [[0, 'entrar'], [1.45, 'acenar']], 'Chega e acena', 'Quando a app abre', 'subir'], [2.6, [[0, 'mostrar']], 'Abre as mãos', 'A peça 3D do Início|sai de entre elas', 'abrir'], [2.8, [[-.3, 'andar']], 'Anda', 'Até ao tópico|que vem a seguir', 'toque'], [2.8, [[0, 'pensar'], [.8, 'certo']], 'Acertaste', 'Levanta-se por trás|da tua resposta', 'certo'], [2.8, [[.2, 'errado']], 'Erraste', 'Diz-te que não faz mal', 'errado'], [3.4, [[0, 'vitoria']], 'Festeja', 'No fim de um treino', 'vitoria'], [3.4, [[0, 'coroa']], 'Recebe a coroa', 'Quando sobes de nível|ou acertas tudo', 'vitoria'], [2.8, [[-2, 'ler']], 'Lê', 'Em Aprender', 'escolher'], [4.4, [[0, 'desenhar']], 'Desenha', 'Em Trabalhos', 'escolher'], [2.8, [[0, 'falar']], 'Fala', 'No Nex, o tutor', 'nex'], [2.8, [[0, 'procurar']], 'Procura', 'Quando ainda|não há nada', 'escolher'], [3, [[-1, 'sentar']], 'Descansa', 'No fim de cada|página do site', 'fechar']].forEach((x, i) => junta(x[0], C6[i], t => {
    const senta = x[2] === 'Descansa', anda = x[2] === 'Anda', cx = V ? W / 2 : W * .75; if (senta) caixa(V ? -40 : W * .56, H * .69, V ? W + 80 : W * .5, H, 34, TI);
    eu(x[1], t, anda ? cx + (V ? 200 : 170) * (t - 1.4) : cx, V ? 600 : 570, senta ? { y: H * .69 - 28, a: -1 } : { a: anda ? -1 : 0 });
    if (V) { texto(x[2], W / 2, H * .19, 112, W * .88, { s: t - .15 }); texto(x[3], W / 2, H * .285, 52, W * .86, { s: t - .4, ent: 1.14 }); } else { texto(x[2], W * .06, H * .46, 116, W * .5, { s: t - .15, al: 'left' }); texto(x[3], W * .062, H * .64, 46, W * .46, { s: t - .4, al: 'left', ent: 1.16 }); } }), 0);
  let s = 0; const N = [3.6, 2.6, 2.8, 2.8, 2.8, 3.4, 3.4, 2.8, 4.4, 2.8, 2.8, 3], Q = ['subir', 'abrir', 'toque', 'certo', 'errado', 'vitoria', 'vitoria', 'escolher', 'escolher', 'nex', 'escolher', 'fechar']; N.forEach((d, i) => { som(s + (i === 3 ? .95 : i === 4 ? .3 : .08), Q[i]); s += d; });
}
async function prepara(nome, formato) {
  V = formato === 'v'; W = C.width = V ? 720 : 1280; H = C.height = V ? 1280 : 720; g.imageSmoothingQuality = 'high'; EVENTOS = []; IMG = {}; await document.fonts.load('800 80px B', 'Aãç€∞'); await document.fonts.ready; LOGO = await imagem(R + 'comum/logo.webp');
  const id = nome.replace('materia-', '');
  if (M[id]) { IMG.f = await imagem(mat(id)); for (const [i, d] of M[id].d.entries()) IMG['d' + i] = await imagem(obj(d[0])); materia(id); }
  else if (/^marca/.test(nome)) { IMG.q = await Promise.all(Array.from({ length: 173 }, (_, i) => imagem(CENA60 + String(i).padStart(3, '0') + '.webp'))); for (const [i, n] of ['cartao_digital', 'pagina_unica', 'site_pro'].entries()) IMG['s' + i] = await imagem(obj(n)); daMarca(/en$/.test(nome)); }
  else if (nome === 'personagem') personagem(); else boasVindas();
  DUR = CENAS.reduce((a, c) => a + c.dur, 0); return { dur: DUR, w: W, h: H, eventos: EVENTOS };
}
// uma cena, com a câmara a aproximar-se devagar para nada ficar parado
function cena(c, t, z) { g.fillStyle = c.cor; g.fillRect(0, 0, W, H); g.save(); const e = 1 + .028 * t / c.dur + (z || 0); g.translate(W / 2, H * .56); g.scale(e, e); g.translate(-W / 2, -H * .56); c.faz(t); g.restore(); }
function pinta(s) {
  let a = 0, i = 0; while (i < CENAS.length - 1 && s >= a + CENAS[i].dur) a += CENAS[i++].dur; const t = s - a, c = CENAS[i], ant = CENAS[i - 1], T = .58;
  if (ant && t < T) { // a cena anterior continua por baixo e afasta-se enquanto a cor nova entra
    const k = t / T; cena(ant, ant.dur + t, .10 * meio(k)); marca(); g.save(); g.beginPath(); (PASSA[c.passa] || PASSA[ORDEM[i % ORDEM.length]])(k, i); g.clip(); cena(c, t); marca(); g.restore();
  } else { cena(c, t); marca(); }
}
const foto = (s, q) => { pinta(s); return C.toDataURL('image/jpeg', q || .93).slice(23); };
