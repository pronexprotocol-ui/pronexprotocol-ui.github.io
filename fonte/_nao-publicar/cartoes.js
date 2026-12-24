/* ==========================================================================
   PRONEX · cartoes.js
   Escreve os cartões que se repetem no site, a partir de um só sítio: os caminhos da app e as capas das matérias.
   O cartão (.pxk) é o mesmo do Study e do Freelancer: imagem 16:9 em cima, nome e uma linha de texto. O estilo está em comum/pronex.css
   (entre «cartao:inicio» e «cartao:fim») e o construir.js junta-o ao style.css do site.

   Em cada página, o que está entre «cartoes:NOME» e «/cartoes:NOME» é escrito por este ficheiro (não editar à mão).
   Como usar (na pasta do site):   node _nao-publicar/cartoes.js
   ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path');
const SRC = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const { pxIco } = require(path.join(__dirname, '..', '..', 'comum', 'icones.js'));
const COR = { mat: '#7C5CFF', filosofia: '#9FA8FF', portugues: '#FF7A3D', ingles: '#FF6673', desenho: '#E879C0', teologia: '#5FD6E8', modelacao3d: '#2DD4A0', python: '#4F8CFF', psicologia: '#FF8FB1', hca: '#F2B45A' };
const L = {
  pt: {
    caminhos: [['estudar', 'pronex_study/', 'Estudar', 'Escolhes uma matéria e a app leva-te ao exercício certo.', 'Começar'], ['trabalhos', 'pronex_link/#trabalhos', 'Trabalhos', 'Pede ajuda num projeto ou faz o de outra pessoa.', 'Ver pedidos'], ['comunidade', 'pronex_link/#inicio', 'Comunidade', 'Publicações, turma, dúvidas e conversas.', 'Entrar'], ['servicos', 'servicos.html', 'O teu site', 'Sites e marcas feitos de raiz, desde 150 €.', 'Ver formatos']],
    materias: { mat: ['Matemática', 'Eleições, finanças e estatística'], portugues: ['Português', 'Leitura, gramática e escrita'], ingles: ['Inglês', 'Do B1 ao B2, tema a tema'], filosofia: ['Filosofia', 'Lógica, ética e conhecimento'], psicologia: ['Psicologia', 'Do 12.º ano à licenciatura'], hca: ['História das Artes', 'Da Antiguidade ao digital'], desenho: ['Desenho A', 'Luz, cor e figura humana'], modelacao3d: ['Modelação 3D', 'Do primeiro cubo ao jogo'], python: ['Python', 'Código que corre na app'], teologia: ['EMR (evangélica)', 'Bíblia, ética e sociedade'] },
    ver: 'Ver o anúncio', estudar: 'Estudar'
  },
  en: {
    caminhos: [['estudar', 'pronex_study/', 'Study', 'Pick a subject and the app takes you to the right exercise.', 'Start'], ['trabalhos', 'pronex_link/#trabalhos', 'Jobs', 'Ask for help with a project or work on someone else’s.', 'See requests'], ['comunidade', 'pronex_link/#inicio', 'Community', 'Posts, your class, questions and chats.', 'Join'], ['servicos', 'services.html', 'Your website', 'Websites and brands made from scratch, from €150.', 'See formats']],
    materias: { mat: ['Maths', 'Elections, finance and statistics'], portugues: ['Portuguese', 'Reading, grammar and writing'], ingles: ['English', 'From B1 to B2, topic by topic'], filosofia: ['Philosophy', 'Logic, ethics and knowledge'], psicologia: ['Psychology', 'From year 12 to a degree'], hca: ['Art history', 'From Antiquity to digital art'], desenho: ['Drawing', 'Light, colour and the figure'], modelacao3d: ['3D modelling', 'From the first cube to a game'], python: ['Python', 'Code that runs in the app'], teologia: ['Religious studies', 'Bible, ethics and society'] },
    ver: 'Watch the video', estudar: 'Study'
  }
};
const capa = (r, id, tam) => `<img src="${r}comum/capas/${id}-p.webp" srcset="${r}comum/capas/${id}-p.webp 512w, ${r}comum/capas/${id}.webp 1280w" sizes="${tam}" width="1280" height="720" alt="" loading="lazy" decoding="async">`;
const capaT = (r, id, tam) => `<picture><source media="(max-width: 639px)" srcset="${r}comum/capas/${id}-s.webp" width="640" height="580">${capa(r, id, tam)}</picture>`;   // no telemóvel o cartão é estreito: só a peça principal
const seta = pxIco('seta', 15) || '';
const F = {
  caminhos: (t, r) => `<div class="pxks quatro">${t.caminhos.map(([id, h, n, d, b], i) => `<a class="pxk pxk--g reveal" style="--d:.0${i * 6}s" href="${/^pronex_/.test(h) ? r + h : h}"><span class="pxk-m">${capaT(r, id, '(max-width: 1099px) 46vw, 420px')}</span><span class="pxk-c"><b>${n}</b><small>${d}</small><span class="pxk-f">${b}${seta}</span></span></a>`).join('')}</div>`,
  materias: (t, r) => `<div class="pxks fila" role="list">${Object.entries(t.materias).map(([id, [n, d]]) => `<div role="listitem"><a class="pxk" style="--c:${COR[id]}" href="${r}pronex_study/#disciplina/${id}" data-pxvideo="materia-${id}" data-dois data-titulo="${n}" data-ir="${t.estudar} ${n}"><span class="pxk-m">${capa(r, id, '(max-width: 639px) 74vw, 300px')}<i class="pxk-v">${pxIco('tocar', 20, true)}</i></span><span class="pxk-c"><b>${n}</b><small>${d}</small><span class="sr-only"> — ${t.ver}</span></span></a></div>`).join('')}</div>`
};
let n = 0;
for (const [dir, lg, r] of [[SRC, 'pt', ''], [path.join(SRC, 'en'), 'en', '../']]) for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html'))) {
  const p = path.join(dir, f), a = fs.readFileSync(p, 'utf8'); let h = a;
  for (const k in F) h = h.replace(new RegExp(`(<!-- cartoes:${k} -->)[\\s\\S]*?(<!-- /cartoes:${k} -->)`, 'g'), (_, i, z) => i + F[k](L[lg], r) + z);
  if (h !== a) { fs.writeFileSync(p, h); n++; }
}
console.log('cartões escritos em', n, 'páginas');
