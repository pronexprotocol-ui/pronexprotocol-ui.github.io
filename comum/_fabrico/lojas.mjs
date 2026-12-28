/* PRONEX · comum/_fabrico/lojas.mjs — as imagens para o Google Play e a App Store: oito ecrãs verdadeiros da app, com uma frase cada, e a imagem de destaque.
   Ficam em fonte/_nao-publicar/lojas/ (não vão para o site). Usa dados de demonstração, nunca contas verdadeiras.
   Uso: node comum/_fabrico/lojas.mjs   (com o servidor local na porta 8000; SO=nex faz só esse) */
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; import path from 'node:path';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), { chromium } = createRequire(RAIZ + '/.github/pronex/app/')('playwright-core'), SAI = RAIZ + '/fonte/_nao-publicar/lojas/';
const sem = n => { const j = JSON.parse(readFileSync(RAIZ + '/.github/pronex/app/dados-antigos/' + n, 'utf8')); return j.localStorage || j; };
const DADOS = { ...sem('study-1.48.0.json'), ...sem('freelancer-0.22.0.json'), 'pronex-link-modo': 'demo', 'x8-inst': '1', 'x30-video': '1', 'x30-foco': 'psicologia', 'pronex-tema-comum': 'escuro', 'pronex-movimento': 'nao',
  'x93-guia': '{"v":{"trabalhos":1,"comunidade":1,"estudar":1},"t":{"freelancer":1,"study":1}}' };
const clica = s => `(document.querySelector('${s}')||document.body).click()`;
// nome, ecrã, cor do fundo, cor da letra, frase, o que se faz no ecrã antes da fotografia
const E = [
  ['1-estudar', 'pronex/', '#5B7CFF', '#fff', 'Estuda um tema de cada vez'],
  ['2-exercicio', 'pronex/', '#FFCC33', '#0A0F2C', 'Percebe cada erro que fazes', [clica('#fc-go'), clica('#xd-cgo'), "document.querySelectorAll('main .xdopt,main .opt')[1].click()", "[...document.querySelectorAll('main button')].filter(b=>b.offsetParent&&/^(Verificar|Confirmar|Responder)/.test(b.textContent.trim())).forEach(b=>b.click())"]],
  ['3-aula', 'pronex/#aprender', '#35D6A4', '#0A0F2C', 'Aprende a matéria antes de treinar'],
  ['4-nex', 'pronex/#nex', '#A48BFF', '#0A0F2C', 'Tira dúvidas com o Nex', ["document.querySelector('#tu-in').value='O que é o condicionamento clássico?';document.querySelector('#tu-f').requestSubmit()"]],
  ['5-trabalhos', 'pronex_link/#pedidos', '#FF7F66', '#0A0F2C', 'Encontra pedidos de trabalho', ["document.querySelector('.pedb').scrollIntoView({block:'start'});scrollBy(0,-170)"]],
  ['6-pedido', 'pronex_link/#pedidos', '#6DBBFF', '#0A0F2C', 'Vê tudo antes de responder', [clica('.pedb')]],
  ['7-portefolio', 'pronex_link/#pessoa/ex_rita', '#FF8CC6', '#0A0F2C', 'Mostra o que sabes fazer', ["document.querySelectorAll('#vista *').forEach(e=>{if(!e.children.length&&/Escola Profissional/.test(e.textContent))e.textContent=e.textContent.replace(/ · Escola Profissional da Lousã/,'')})"]],
  ['8-progresso', 'pronex/#perfil', '#FF9A52', '#0A0F2C', 'Vê o que já sabes e o que falta'],
];
const b = await chromium.launch({ executablePath: process.env.PW_EXE || '/usr/bin/google-chrome' }), u64 = f => 'data:image/' + f.split('.').pop() + ';base64,' + readFileSync(RAIZ + '/' + f).toString('base64');
const LETRA = '@font-face{font-family:B;src:url(data:font/woff2;base64,' + readFileSync(RAIZ + '/fontes/bricolage-latin-800.woff2').toString('base64') + ')}*{margin:0;box-sizing:border-box}h1{font:800 104px/1.02 B;letter-spacing:-.025em;text-wrap:balance}';
const pagina = async (w, h, html, f) => { const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); await p.setContent('<style>' + LETRA + '</style>' + html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200); await p.screenshot({ path: SAI + f }); await c.close(); console.log(f); };
for (const [n, u, cor, letra, frase, faz] of E) { if (process.env.SO && !n.includes(process.env.SO)) continue;
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block', reducedMotion: 'reduce', locale: 'pt-PT' }); await c.route(/config\.js(\?|$)/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
  await c.addInitScript(d => { sessionStorage.setItem('pronex-splash', '1'); for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k])); }, DADOS);
  const p = await c.newPage(); await p.goto('http://localhost:8000/' + u); await p.waitForTimeout(2600); for (const f of faz || []) { await p.evaluate(f); await p.waitForTimeout(1800); }
  await p.evaluate(() => document.querySelectorAll('#demo,.nsheet,.nsheet-bg,.x8sheet,.x8sheet-bg,.pxgu,#toast').forEach(e => e.remove())); await p.waitForTimeout(300);
  const foto = 'data:image/png;base64,' + (await p.screenshot()).toString('base64'); await c.close();
  await pagina(1080, 1920, `<body style="background:${cor};color:${letra};height:1920px;padding:84px 84px 0;display:flex;flex-direction:column"><h1>${frase}</h1><div style="flex:1;display:grid;place-items:center;padding:20px 0 44px"><img src="${foto}" style="height:1500px;border:16px solid #0A0F2C;border-radius:76px;display:block"></div></body>`, n + '.png'); }
// a imagem de destaque do Google Play: 1024 × 500
if (!process.env.SO || 'destaque'.includes(process.env.SO)) await pagina(1024, 500, `<body style="background:#0A0F2C;color:#fff;height:500px;position:relative;overflow:hidden"><div style="position:absolute;right:0;top:0;bottom:0;width:380px;background:#A48BFF;border-radius:56px 0 0 56px"></div><div style="position:absolute;left:0;top:0;bottom:0;width:640px;display:flex;flex-direction:column;justify-content:center;gap:34px;padding-left:64px"><img src="${u64('comum/logo.webp')}" style="height:124px;align-self:flex-start;margin-left:-14px"><h1 style="font-size:54px">Estuda, mostra o que fazes e encontra trabalho</h1></div><img src="${u64('comum/kz/confiante-c-g.webp')}" style="position:absolute;right:-92px;top:44px;height:900px"></body>`, 'destaque.png');
await b.close();
