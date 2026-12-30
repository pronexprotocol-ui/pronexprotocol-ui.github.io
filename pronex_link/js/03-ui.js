/* Pronex_Link · 03-ui.js
   Peças comuns aos ecrãs: texto seguro, ícones, facetas de cristal, avatar, estrelas, datas, aviso e folha. */
'use strict';
const $ = (s, el) => (el || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 5.0: os ícones vêm da biblioteca comum (comum/icones.js, Phosphor). Aqui só ficam os nomes que nesta secção são outros.
const ICO = { sino: 'avisos', pedidos: 'documento', pessoas: 'comunidade', editar: 'lapis' };
const ico = n => pxIco(ICO[n] || n);
const ESTRELA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="FILL" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M12 3.200l2.700 5.600 6.100.800-4.500 4.300 1.100 6.100L12 17.100 6.600 20l1.100-6.100L3.200 9.600l6.100-.800z"/></svg>';
function estrelas(n) {
  n = Math.round(n);
  let h = '<span class="estrelas" role="img" aria-label="' + n + ' de 5 estrelas">';
  for (let i = 1; i <= 5; i++) h += ESTRELA.replace('FILL', i <= n ? 'currentColor' : 'none');
  return h + '</span>';
}

/* Facetas de cristal, na linguagem do logótipo PRONEX. O mesmo texto (semente) dá sempre o mesmo desenho. */
const Facetas = (function () {
  const cache = new Map();
  function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = hash(seed) || 1; return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return ((a >>> 0) % 100000) / 100000; }; }
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  function svg(seed, cor, cols, rows) {
    const k = seed + '|' + cor + '|' + cols + '|' + rows;
    if (cache.has(k)) return cache.get(k);
    const r = rng(seed), W = 400, H = 250, P = [];
    for (let j = 0; j <= rows; j++) { P.push([]); for (let i = 0; i <= cols; i++) P[j].push([i * W / cols + (i > 0 && i < cols ? (r() - .5) * W / cols * .7 : 0), j * H / rows + (j > 0 && j < rows ? (r() - .5) * H / rows * .7 : 0)]); }
    let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice">';
    const tri = (a, b, c) => { const cy = (a[1] + b[1] + c[1]) / 3, cx = (a[0] + b[0] + c[0]) / 3; const l = (.5 - cy / H) * .5 + (.4 - cx / W) * .25 + (r() - .5) * .32; const f = l >= 0 ? mix(cor, '#ffffff', Math.min(.55, l)) : mix(cor, '#0B0D1A', Math.min(.6, -l)); s += '<path fill="' + f + '" stroke="' + f + '" stroke-width=".6" d="M' + a.map(v => v.toFixed(1)).join(' ') + 'L' + b.map(v => v.toFixed(1)).join(' ') + 'L' + c.map(v => v.toFixed(1)).join(' ') + 'Z"/>'; };
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i + 1], d = P[j + 1][i]; if (r() > .5) { tri(a, b, c); tri(a, c, d); } else { tri(a, b, d); tri(b, c, d); } }
    s += '</svg>';
    const u = 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) + '")';
    cache.set(k, u); return u;
  }
  return { svg };
})();
// Imagem de uma peça do portefólio: a fotografia, se houver; se não, facetas na cor da área.
// Só entram imagens criadas pela própria app (data:image) e as fotografias prontas de comum/avatares (as pessoas de exemplo usam-nas). Qualquer outro valor é ignorado.
const imgSegura = v => (typeof v === 'string' && (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) || /^\.\.\/comum\/avatares\/foto-[a-z]+\.webp$/.test(v))) ? v : '';
const capaDe = peca => imgSegura(peca.img) ? 'url(' + imgSegura(peca.img) + ')' : Facetas.svg(peca.id + peca.titulo, AREA(peca.area).cor, 5, 4);

// as pessoas de exemplo têm uma fotografia, para se ver como fica um perfil acabado (são animais e coisas: não se inventam caras)
const EX_FOTO = { ex_tiago: 'gato', ex_rita: 'cafe', ex_ines: 'foguetao', ex_helena: 'flor' }; Object.keys(EX_FOTO).forEach(k => { EX_FOTO[k] = '../comum/avatares/foto-' + EX_FOTO[k] + '.webp'; });
/* Avatar igual ao da Pronex_Study: redondo, com a cor escolhida (g0 a g11) e as iniciais, ou a fotografia. */
function avatar(p, cls) {
  if (!p) return '<span class="av ' + (cls || '') + ' g5" aria-hidden="true">?</span>';
  const foto = imgSegura(p.foto || EX_FOTO[p.uid]), cor = p.cor >= 0 && p.cor < CORES ? p.cor : Loja.corInicial(p.uid);
  const ini = String(p.nome || '?').replace(/^Prof\.\s*/i, '').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  return '<span class="av ' + (cls || '') + ' g' + cor + (foto ? ' ph' : '') + '" aria-hidden="true">' + (foto ? '<img loading="lazy" decoding="async" src="' + foto + '" alt="">' : esc(ini)) + '</span>';
}
// A peça 3D de uma área (comum/objetos/)
const pecaArea = id => (PXA[id] || PXA.outra)[0];
// a cor de fundo de cada área: a mesma em toda a app
const CORES_AREA = { design: '#FF8CC6', desenho: '#A48BFF', foto: '#35D6A4', video: '#FF7F66', som: '#6DBBFF', sites: '#5CB8FF', '3d': '#4FE0A0', texto: '#FFCC33', fq: '#C0B2FF', exames: '#FF9A52', outra: '#C0B2FF' }, corArea = id => CORES_AREA[id] || pxCorDe(pecaArea(id));
const chipArea = id => { const a = AREA(id); return '<span class="chip area" style="--ac:' + a.cor + '">' + ico(ICO_AREA[a.id]) + esc(a.nome) + '</span>'; };
// Texto sem acentos e em minúsculas, para a pesquisa encontrar «musica» em «música».
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function chipPrazo(p) {
  const d = Loja.prazoInfo(p); if (d == null) return p.estado === 'aberto' && !p.prazo ? '<span class="chip">Sem pressa</span>' : '';
  if (d < 0) return '<span class="chip bad">Prazo ultrapassado</span>';
  if (d === 0) return '<span class="chip warn">Termina hoje</span>';
  if (d <= 3) return '<span class="chip warn">' + (d === 1 ? 'Falta 1 dia' : 'Faltam ' + d + ' dias') + '</span>';
  return '<span class="chip">Até ' + esc(dataPrazo(p.prazo)) + '</span>';
}
const dataLonga = ms => new Date(ms).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
// Copia texto. Se o browser recusar, mostra o texto numa folha para a pessoa copiar à mão.
function copiar(texto, msgOk) {
  const falha = () => folha('Copiar', '<p class="muted">Seleciona o texto e copia.</p><textarea readonly rows="8" style="font-size:14px">' + esc(texto) + '</textarea>', f => { const t = $('textarea', f); t.focus(); t.select(); });
  try { navigator.clipboard.writeText(texto).then(() => toast(msgOk || 'Copiado'), falha); } catch (e) { falha(); }
}
// 9.6: o tamanho do trabalho, dito por quem pede
const TAMANHOS = [['p', 'Pequeno', 'até 2 horas'], ['m', 'Médio', 'uma tarde ou duas'], ['g', 'Grande', 'uma semana ou mais']];
const chipTamanho = p => { const t = TAMANHOS.find(x => x[0] === p.tamanho); return t ? '<span class="chip">' + t[1] + ', ' + t[2] + '</span>' : ''; };
const chipEstado = e => { const s = ESTADOS[e] || ESTADOS.aberto; return '<span class="chip ' + s.chip + '">' + s.nome + '</span>'; };
// O ano e curso só aparecem a quem trabalha (ou trabalhou) com a pessoa, se ela o escondeu.
// 0.21: com conta, o curso privado nem chega aos outros; no modo de demonstração esconde-se aqui
const cursoVisivel = p => !!p && !!p.curso && (!p.cursoPrivado || p.uid === DB.eu || Loja.eAdmin());
const rotuloTipo = p => p ? (p.tipo === 'professor' ? 'Professor' : 'Aluno') + (cursoVisivel(p) ? ', ' + p.curso : '') : '';

function quando(ms) {
  const d = Date.now() - ms, m = 60000, h = 3600000, dia = 86400000;
  if (d < m) return 'agora';
  if (d < h) return 'há ' + Math.floor(d / m) + ' min';
  if (d < dia) return 'há ' + Math.floor(d / h) + ' h';
  if (d < 2 * dia) return 'ontem';
  if (d < 30 * dia) return 'há ' + Math.floor(d / dia) + ' dias';
  if (d < 60 * dia) return 'há 1 mês';
  if (d < 365 * dia) return 'há ' + Math.floor(d / (30 * dia)) + ' meses';
  return new Date(ms).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' });
}
const hora = ms => new Date(ms).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
function dataPrazo(iso) { if (!iso) return ''; const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' }); }

let _toastT = 0;
// 0.25: `acao` = { t: 'Anular', fn } junta um botão ao aviso, que nesse caso fica 8 s no ecrã.
function toast(msg, acao) {
  const t = $('#toast'); if (!t || !msg) return;
  t.textContent = msg; t.classList.toggle('com-acao', !!acao);
  if (acao) { const b = document.createElement('button'); b.type = 'button'; b.className = 'toast-b'; b.textContent = acao.t; b.addEventListener('click', () => { t.hidden = true; acao.fn(); }); t.appendChild(b); }
  t.hidden = false; clearTimeout(_toastT); _toastT = setTimeout(() => { t.hidden = true; }, acao ? 8000 : 3200);
}

/* Folha: painel que sobe do fundo no telemóvel e fica ao centro no computador. Substitui alert/confirm. */
let _folha = null;
function folha(titulo, corpo, aoAbrir) {
  fecharFolha();
  const antes = document.activeElement;
  const f = document.createElement('div'); f.className = 'fundo';
  f.innerHTML = '<div class="folha" role="dialog" aria-modal="true" aria-label="' + esc(titulo) + '"><div class="fh"><h2>' + esc(titulo) + '</h2><button type="button" class="x" data-a="fechar-folha" aria-label="Fechar">' + ico('fechar') + '</button></div>' + corpo + '</div>';
  f.addEventListener('mousedown', e => { if (e.target === f) fecharFolha(); });
  document.body.appendChild(f); _folha = { el: f, antes };
  const alvo = f.querySelector('input:not([type=checkbox]):not([type=file]),textarea,select') || f.querySelector('.fh .x');
  // Põe o cursor no primeiro campo, mas só se a pessoa ainda não tiver tocado noutro sítio da folha.
  if (alvo) setTimeout(() => { if (document.contains(alvo) && !f.contains(document.activeElement)) alvo.focus(); }, 30);
  if (aoAbrir) aoAbrir(f);
  return f;
}
/* 9.0: um formulário comprido mostra uma pergunta de cada vez.
   P = [[título, [seletores dos campos], () => erro ou ''], …]; o botão de enviar só aparece no último passo. */
function passos(f, P) {
  const fm = $('form', f), G = P.map(p => { const d = document.createElement('div'); d.className = 'passo-c'; d.innerHTML = '<h3>' + p[0] + '</h3>'; p[1].forEach(s => fm.querySelectorAll(s).forEach(e => d.appendChild(e))); return d; });
  const fim = document.createElement('div'), nav = document.createElement('div'), er = document.createElement('p'); fim.className = 'passo-f'; [...fm.children].forEach(e => fim.appendChild(e)); er.className = 'passo-e'; er.setAttribute('role', 'alert'); nav.className = 'passo-n';
  nav.innerHTML = '<button type="button" class="btn" data-p="-1">Voltar</button><button type="button" class="btn pri" data-p="1">Continuar</button>';
  const b = document.createElement('div'); b.className = 'barra'; b.innerHTML = '<i></i>'; fm.append(b, ...G); G[G.length - 1].appendChild(fim); fm.append(er, nav); let i = 0;
  const ver = (n, foca) => { i = Math.max(0, Math.min(G.length - 1, n)); G.forEach((g, k) => { g.hidden = k !== i; }); b.firstChild.style.width = Math.round((i + 1) / G.length * 100) + '%'; b.setAttribute('role', 'img'); b.setAttribute('aria-label', 'Passo ' + (i + 1) + ' de ' + G.length); er.textContent = ''; nav.firstChild.hidden = i === 0; nav.lastChild.hidden = i === G.length - 1; if (foca) { const c = G[i].querySelector('input:not([type=checkbox]):not([type=file]),textarea,select'); if (c && matchMedia('(min-width:761px)').matches) c.focus(); fm.closest('.folha').scrollTop = 0; } };
  const andar = d => { if (d > 0 && P[i][2]) { const m = P[i][2](); if (m) { er.textContent = m; return; } } ver(i + d, true); };
  nav.addEventListener('click', e => { const x = e.target.closest('[data-p]'); if (x) andar(+x.dataset.p); });
  fm.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && i < G.length - 1) { e.preventDefault(); andar(1); } });
  ver(0); return { ver, andar };
}
function fecharFolha() {
  if (!_folha) return;
  _folha.el.remove(); const a = _folha.antes; _folha = null; if (typeof talvezGuia === 'function') talvezGuia();
  if (a && document.contains(a)) a.focus();
}
document.addEventListener('keydown', e => {
  if (!_folha) return;
  if (e.key === 'Escape') { fecharFolha(); return; }
  if (e.key === 'Tab') { // o foco fica dentro da folha
    const f = [..._folha.el.querySelectorAll('button,input,textarea,select,a[href]')].filter(x => !x.disabled && x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});
function confirmar(titulo, texto, rotulo, acao, perigo) {
  folha(titulo, '<p class="muted">' + esc(texto) + '</p><div class="acoes"><button type="button" class="btn" data-a="fechar-folha">Voltar</button><button type="button" class="btn ' + (perigo ? 'perigo' : 'pri') + '" id="cf-ok">' + esc(rotulo) + '</button></div>', f => {
    $('#cf-ok', f).addEventListener('click', () => { fecharFolha(); acao(); });
  });
}

/* Como na Pronex_Study: se um texto parece um contacto (telefone, email, rede social), pergunta antes de publicar.
   Se parece um pedido de ajuda (crise), mostra os contactos de ajuda antes de enviar. Depois chama fazer(). */
function verificarAntes(textos, fazer) {
  const t = textos.filter(Boolean).join(' ');
  const passo2 = () => (pareceContacto(t) ? folha('Isto parece um contacto', '<p class="muted">Um telefone, um email ou uma rede social ficam à vista de quem lê. Tens a certeza de que queres publicar?</p><div class="acoes"><button type="button" class="btn" data-a="fechar-folha">Voltar e rever</button><button type="button" class="btn pri" id="ct-sim">Publicar na mesma</button></div>', f => $('#ct-sim', f).addEventListener('click', () => { fecharFolha(); fazer(); })) : fazer());
  if (CRISE_RE.test(t)) return folha('Não estás sozinho', '<p>Isto é importante e mereces apoio de uma pessoa a sério. Fala com alguém em quem confies: os teus pais, um professor ou o diretor de turma.</p><p class="muted">Podes ligar, de graça:</p><ul class="regras">' + CRISE_AJUDA.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul><div class="acoes"><button type="button" class="btn" data-a="fechar-folha">Voltar</button><button type="button" class="btn pri" id="cr-seguir">Continuar</button></div>', f => $('#cr-seguir', f).addEventListener('click', () => { fecharFolha(); passo2(); }));
  passo2();
}

// Nos grupos de estudo, o servidor só aceita JPEG até 160 000 caracteres: reduz-se até caber.
async function lerImagemPequena(file) {
  const base = await lerImagem(file, 900), im = new Image(); await new Promise((ok, falha) => { im.onload = ok; im.onerror = () => falha(new Error('Não foi possível abrir esta imagem.')); im.src = base; });
  for (let lado = 900, q = .76; lado > 200; q > .5 ? q -= .12 : (lado = Math.round(lado * .78), q = .7)) {
    const k = Math.min(1, lado / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); const s = c.toDataURL('image/jpeg', q); if (s.length <= 158000) return s;
  }
  throw new Error('Esta imagem ficou grande de mais. Experimenta outra.');
}
/* Lê uma imagem escolhida pela pessoa e devolve-a reduzida (JPEG, lado maior até 900 px). */
function lerImagem(file, max) {
  const nuvem = typeof Nuvem !== 'undefined' && Nuvem.ativa();
  max = max || (nuvem ? 720 : 900);
  return new Promise((ok, falha) => {
    if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) return falha(new Error('Escolhe uma imagem JPG, PNG ou WebP.'));
    if (file.size > 12 * 1024 * 1024) return falha(new Error('A imagem é grande de mais (máximo 12 MB).'));
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); const webp = c.toDataURL('image/webp', nuvem ? .72 : .8); ok(webp.startsWith('data:image/webp') ? webp : c.toDataURL('image/jpeg', nuvem ? .72 : .8)); // WebP fica mais leve; se o browser não o fizer, JPEG
    };
    im.onerror = () => { URL.revokeObjectURL(url); falha(new Error('Não foi possível abrir esta imagem.')); };
    im.src = url;
  });
}
