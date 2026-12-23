/* PRONEX · comum/pronex.js
   O que é UM SÓ em toda a app, usado pelo Study (pronex_study/) e pelo Freelancer (pronex_link/). Um só ficheiro para as duas partes.
   Corre depois de comum/icones.js e antes de js/marca.js. Tem:
     1. os sinais das matérias (pxSinal) e os ícones das outras coisas (pxPeca): um sinal por matéria, uma cor por matéria;
     2. o cabeçalho do perfil (pxCabecalho): o mesmo nas duas partes, com os números do estudo e dos trabalhos lado a lado;
     3. as pontes (pxPonte): linhas que levam de uma parte à outra, já no sítio certo;
     4. a pesquisa cruzada (pxDestinos): qualquer pesquisa encontra também os ecrãs e as disciplinas;
     5. as passagens entre partes: uma pergunta escrita no Study chega preenchida às Dúvidas (pxPerguntar / pxPerguntaLer);
     6. as linhas e os cartões (pxCartao, pxTopo); 7. o retrato (pxNex); 8. os sons (pxSom); 9. o movimento; 10. o leitor de vídeo (pxVideo);
     11. os objetivos e as sugestões do dia (pxObjetivos, pxSugestoes).
   Nada aqui guarda registos das pessoas: só lê o resumo do dia (pronex-resumo) e passa texto por sessionStorage. */
(function () {
  'use strict';
  var secao = document.documentElement.getAttribute('data-secao') || 'study';
  // de onde se chega à raiz: «../» no Study, no Freelancer e nas páginas em inglês; nada nas páginas do site; «/» na página 404
  var BASE = ((document.currentScript || {}).getAttribute ? document.currentScript.getAttribute('src') || '' : '../comum/pronex.js').replace(/comum\/pronex\.js.*$/, '');
  var STUDY = BASE + 'pronex_study/', LINK = BASE + 'pronex_link/';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };

  /* ---------- 1. Sinais e ícones ----------
     Cada matéria tem um sinal, tirado dela própria (Σ, φ, ã, th, A, αω, 3D, >>, ψ, XV), e uma só cor. Os contornos vêm da Source Serif 4 (OFL);
     fazem-se com comum/_fabrico/sinais.py. Tudo o resto usa os ícones de comum/icones.js, sem cor própria. */
  var SINAL = {"mat": "M31.1 77V75.1L49.2 50.6L48.4 53L31.2 24.7V23H66.7L67.7 37.5H66.2L60.7 24L63.8 25.1H52.2H40.7V25.9L40.3 23.9L54.6 47.2L45.6 59.4L36.6 71.6L37.2 68.9V69.9H65.2L62 72.4L67.4 59.2H68.9L67.8 77Z", "filosofia": "M46 79.3 46.8 64 48.3 20H51.7L53.1 64L53.7 78.6L46.8 80ZM49.4 66.1Q45 66.1 41.1 65.1Q37.3 64 34.4 62Q31.5 59.9 29.9 56.7Q28.3 53.4 28.3 49Q28.3 44.7 29.9 41.4Q31.5 38.1 34.4 35.8Q37.3 33.5 41.1 32.3Q45 31.1 49.5 31.1V32.7Q45.3 32.7 42.2 34.5Q39.1 36.4 37.4 39.8Q35.7 43.3 35.7 48.5Q35.7 53.2 37.2 56.9Q38.8 60.5 41.8 62.5Q44.8 64.5 49.4 64.5ZM50.5 66.1V64.5Q54.7 64.5 57.8 62.7Q60.9 60.9 62.6 57.3Q64.3 53.8 64.3 48.7Q64.3 43.9 62.8 40.3Q61.2 36.8 58.2 34.7Q55.1 32.7 50.5 32.7V31.1Q55 31.1 58.9 32.1Q62.7 33.1 65.6 35.3Q68.5 37.4 70.1 40.6Q71.7 43.8 71.7 48.1Q71.7 52.5 70.1 55.8Q68.5 59.1 65.6 61.4Q62.7 63.7 58.9 64.9Q55 66.1 50.5 66.1Z", "portugues": "M42.3 78Q38.2 78 35.5 75.6Q32.8 73.3 32.8 68.9Q32.8 66.4 33.9 64.2Q35 62.1 37.7 60.2Q40.5 58.3 45.6 56.7Q46.9 56.3 48.7 55.8Q50.5 55.2 52.7 54.7Q54.9 54.1 57.4 53.5V55Q53.7 56 51.2 56.8Q48.8 57.6 47.6 58.1Q44.8 59.4 43.3 60.7Q41.8 62.1 41.2 63.7Q40.5 65.2 40.5 67Q40.5 70.4 42.1 71.8Q43.7 73.3 46.1 73.3Q47.7 73.3 49 73Q50.3 72.6 51.8 71.6Q53.3 70.5 55.3 68.5L56 71.7H53.6Q51.9 73.9 50.1 75.4Q48.3 76.8 46.4 77.4Q44.5 78 42.3 78ZM60.1 77.8Q56.7 77.8 54.9 76.1Q53.2 74.3 53 71.3V71.1V51.8Q53 47.9 52.3 45.6Q51.6 43.3 50.2 42.4Q48.7 41.4 46.2 41.4Q44.9 41.4 43.6 41.8Q42.2 42.1 40.9 42.6L43.2 40.8L42.2 46.9Q41.9 49.6 40.7 50.7Q39.4 51.8 37.8 51.8Q36.2 51.8 35.3 51Q34.5 50.1 34.1 48.5Q34.8 44.4 38.9 41.8Q42.9 39.2 48.9 39.2Q53.1 39.2 55.7 40.6Q58.4 42.1 59.6 45Q60.9 48 60.9 52.7V70.6Q60.9 72.6 61.5 73.3Q62.1 74.1 63 74.1Q64 74.1 64.6 73.6Q65.3 73.2 66.3 72.1L67.2 72.9Q66.3 75.1 64.6 76.4Q62.8 77.8 60.1 77.8ZM35.6 32Q36.3 27.2 38.2 24.6Q40 22 43 22Q44.9 22 46.2 22.7Q47.5 23.4 49 24.8Q50.4 26 51.6 27Q52.8 28 54.2 28Q56.2 28 57.3 26.4Q58.5 24.9 59.4 22.3L60.9 22.8Q60.2 27.5 58.3 30.2Q56.5 32.8 53.5 32.8Q51.6 32.8 50.3 32Q48.9 31.3 47.4 29.9Q46.1 28.7 44.8 27.8Q43.6 26.8 42.3 26.8Q40.3 26.8 39.2 28.3Q38 29.9 37.1 32.5Z", "ingles": "M30 45.6V43.8H40.7V45.6ZM34 75Q30.5 75 28.4 73.1Q26.4 71.3 26.4 67.5Q26.4 65.5 26.3 63.9Q26.3 62.3 26.4 59.9L26.5 45.6H21.9V44.4L28.6 43.2L26.3 44.6L31 33.7H33.2L33 44.6V45.1V67.2Q33 69.7 34 70.7Q35 71.8 36.6 71.8Q37.9 71.8 39 71.2Q40 70.7 40.9 69.7L41.7 70.4Q41 71.8 40 72.9Q39 73.9 37.5 74.4Q36.1 75 34 75ZM44.3 74.1V72.9L50.3 72H53.3L59.2 72.9V74.1ZM48.3 74.1Q48.5 72.5 48.5 70Q48.5 67.5 48.6 64.9Q48.6 62.3 48.6 60.1V29.9L44 28.8V27.7L54.7 25L55.4 25.6L55.1 39V49.8V49.9V60.1Q55.1 62.3 55.2 64.9Q55.2 67.5 55.3 70Q55.3 72.5 55.4 74.1ZM63.3 74.1V72.9L69.2 72H72.1L78.1 72.9V74.1ZM67.2 74.1Q67.3 72.5 67.4 70Q67.4 67.5 67.5 64.9Q67.5 62.3 67.5 60.1V53.5Q67.5 49.7 66.4 48.4Q65.3 47.1 62.8 47.1Q61.3 47.1 59.9 47.6Q58.4 48.1 57 49.2Q55.6 50.2 54.1 51.7L53.7 50.4H54.2Q55.7 48.2 57.5 46.6Q59.3 44.9 61.5 43.9Q63.6 43 66 43Q69.8 43 71.9 45.4Q74 47.8 74 53.4V60.1Q74 62.3 74.1 64.9Q74.1 67.5 74.2 70Q74.2 72.5 74.3 74.1Z", "desenho": "M26.1 77V75.5L32 74.7H33.6L40.7 75.5V77ZM30.6 77 47.9 23H51.9L69.4 77H60.3L46.2 30.7H47.6L47.3 31.7L33.2 77ZM38 58.5V56.5H59.2V58.5ZM53.1 77V75.5L62 74.4H67.1L73.9 75.5V77Z", "teologia": "M27.2 63.3Q24.3 63.3 22.3 61.8Q20.2 60.3 19.1 57.6Q18 54.8 18 51.1Q18 46.5 19.3 43.3Q20.6 40.1 22.9 38.4Q25.3 36.7 28.3 36.7Q30.4 36.7 31.8 37.5Q33.3 38.3 34.4 39.6Q35.4 40.9 36.1 42.6H36.8L36.3 44.3Q35.4 42.7 34.5 41.7Q33.6 40.6 32.6 40Q31.5 39.5 30.1 39.5Q28 39.5 26.5 40.8Q25.1 42.1 24.4 44.5Q23.7 46.9 23.7 50Q23.7 53.5 24.3 55.9Q24.9 58.2 26.1 59.3Q27.3 60.5 29.2 60.5Q30.6 60.5 31.9 59.6Q33.2 58.8 34 57.1Q34.9 55.4 35 52.8L35.4 42.3L35.6 38L41 36.7L41.6 37.2Q41.2 39.7 40.9 42.3Q40.6 45 40.3 47.5Q40.1 49.9 40 52.1Q39.9 54.2 39.9 55.6Q39.9 58.1 40.5 58.9Q41.2 59.7 42.4 59.7Q43.1 59.7 43.8 59.3Q44.4 59 45 58.5L45.6 59.1Q44.9 60.9 43.5 62.1Q42 63.3 40.1 63.3Q38.5 63.3 37.4 62.6Q36.2 61.9 35.7 60.1Q35.1 58.4 35.1 55.3L35.7 55Q35.2 58.1 33.9 59.9Q32.5 61.7 30.8 62.5Q29.1 63.3 27.2 63.3ZM57 63.3Q54.2 63.3 51.9 61.9Q49.7 60.6 48.4 58Q47 55.4 47 51.7Q47 47.5 48.5 44.6Q50 41.7 52.5 39.8Q55 37.9 57.9 36.7L58.4 37.4Q56.6 38.9 55.3 40.9Q54 42.9 53.3 45.5Q52.6 48 52.6 51.3Q52.6 54.1 53.2 56.2Q53.9 58.2 55 59.3Q56.2 60.3 57.7 60.3Q59 60.3 60 59.7Q61 59 61.6 57.4Q62.2 55.9 62.2 53.2Q62.2 52.4 62.2 51.3Q62.1 50.2 62 48.8Q61.9 47.3 61.7 45.3L66.6 44.1L67.2 44.6Q67.1 46.3 67 48Q66.9 49.6 66.8 50.9Q66.8 52.3 66.8 53.2Q66.8 55.9 67.4 57.4Q68 59 69.1 59.7Q70.1 60.3 71.3 60.3Q72.9 60.3 74 59.3Q75.2 58.2 75.8 56.2Q76.5 54.1 76.5 51.3Q76.5 48 75.8 45.5Q75.1 42.9 73.8 40.9Q72.5 38.9 70.6 37.4L71.1 36.7Q73.3 37.6 75.3 38.9Q77.2 40.2 78.7 42Q80.3 43.7 81.1 46.1Q82 48.5 82 51.7Q82 54.5 81.2 56.6Q80.5 58.8 79.1 60.3Q77.8 61.7 76 62.5Q74.1 63.3 72 63.3Q69.9 63.3 68.2 62.4Q66.5 61.5 65.5 59.8Q64.5 58.1 64.4 55.5H64.6Q64.5 58.1 63.5 59.8Q62.4 61.5 60.8 62.4Q59.1 63.3 57 63.3Z", "modelacao3d": "M29.2 70.7Q24.5 70.7 21.5 68.5Q18.6 66.4 18 62.2Q18.4 61.1 19.1 60.6Q19.9 60.2 20.7 60.2Q22 60.2 22.8 61.1Q23.6 62 24.1 64.3L25.2 69.7L22.9 68Q24.3 68.8 25.7 69Q27 69.3 28.3 69.3Q31.1 69.3 33 67.9Q35 66.5 35.9 64.3Q36.9 62.1 36.9 59.7Q36.9 57.3 36 55.2Q35.1 53.1 33.1 51.8Q31.2 50.5 27.9 50.5H25.6V48.9H27.5Q30.5 48.9 32.4 47.6Q34.3 46.2 35.1 44.1Q35.9 42 35.9 39.6Q35.9 37.4 35.2 35.6Q34.4 33.7 32.9 32.6Q31.4 31.4 29.1 31.4Q27.9 31.4 26.6 31.7Q25.3 32 23.9 32.7L26.3 31.1L25 36.5Q24.6 38.5 23.8 39.4Q23.1 40.3 21.7 40.3Q20.9 40.3 20.2 39.8Q19.6 39.4 19.2 38.3Q19.6 35.6 21.1 33.7Q22.6 31.9 25.1 30.9Q27.5 30 30.4 30Q34.3 30 36.9 31.3Q39.5 32.6 40.7 34.6Q42 36.7 42 39.3Q42 42.2 40.7 44.4Q39.3 46.6 36.8 48Q34.3 49.4 30.7 49.7V49.4Q34.8 49.6 37.6 50.9Q40.4 52.1 41.8 54.3Q43.2 56.5 43.2 59.4Q43.2 62.5 41.6 65.1Q40 67.7 36.9 69.2Q33.8 70.7 29.2 70.7ZM47.7 69.9V68.7L54 67.9H55.5V69.9ZM52.1 69.9Q52.2 67.5 52.3 64.2Q52.4 61 52.4 57.4Q52.4 53.9 52.4 50.7V48.1Q52.4 44.9 52.4 41.5Q52.4 38.1 52.3 34.9Q52.3 31.7 52.1 29.3H59Q58.8 31.7 58.8 34.9Q58.7 38.1 58.7 41.5Q58.7 44.9 58.7 48.1V50.7Q58.7 53.9 58.7 57.4Q58.7 61 58.8 64.2Q58.8 67.5 59 69.9ZM56.3 69.9V68.3H62.1Q66.4 68.3 69.3 66Q72.2 63.7 73.7 59.5Q75.2 55.3 75.2 49.6Q75.2 40.2 71.9 35.5Q68.6 30.8 62.4 30.8H56.3V29.3H62.9Q68.9 29.3 73.1 31.7Q77.4 34.1 79.7 38.6Q82 43.1 82 49.5Q82 56 79.5 60.5Q77 65.1 72.7 67.5Q68.4 69.9 62.7 69.9ZM47.7 30.4V29.3H55.5V31.3H54Z", "python": "M49.4 49.3V51.1L19.4 68.8L18 66.1L46.9 49.3V51.1L18 33.9L19.4 31.2ZM82 49.3V51.1L51.9 68.8L50.6 66.1L79.5 49.3V51.1L50.6 33.9L51.9 31.2Z", "psicologia": "M50.7 80 50 79.3 50.7 64 52.2 20H55.6L57 64L57.6 78.6ZM53.3 65.8Q49.3 65.8 45.7 65.2Q42.1 64.5 39.3 63Q36.6 61.4 35 58.6Q33.4 55.9 33.4 51.7Q33.4 49.8 33.6 47.5Q33.8 45.2 33.9 43Q34.1 40.8 34.1 39.4Q34.1 37.7 33.5 36.9Q33 36.1 31.7 36.1Q31 36.1 30.4 36.3Q29.8 36.5 29.2 36.8L28.5 35.8Q29.5 34.1 31.3 32.8Q33.1 31.4 35.6 31.4Q37.5 31.4 38.7 32.3Q39.9 33.1 40.5 34.5Q41 36 41 37.9Q41 40.2 40.9 42.5Q40.7 44.8 40.5 47Q40.3 49.1 40.3 51Q40.3 55.6 42.1 58Q43.8 60.3 46.9 61.1Q50 62 54 62ZM53.6 65.8 54.5 62Q59.4 62 62.6 60.4Q65.7 58.8 67.3 55.6Q68.9 52.4 68.9 47.8Q68.9 46.6 69 45.3Q69 44 69 42.7H70.1L69.3 45.9Q67.8 42.9 66.6 40.8Q65.4 38.8 64.9 37.4Q64.3 35.9 64.3 34.9Q64.3 33.2 65.2 32.3Q66.2 31.4 67.6 31.4Q68.4 31.4 69.1 31.7Q69.8 32 70.3 32.5Q71.1 35 71.3 38.1Q71.5 41.1 71.5 44.5Q71.5 48.4 70.8 51.7Q70.2 55 68.8 57.6Q67.4 60.2 65.3 62.1Q63.2 63.9 60.2 64.9Q57.3 65.8 53.6 65.8Z", "hca": "M18 67.8V66.8L22.2 66.3H23.8L28.2 66.8V67.8ZM21.1 67.8 32.4 49.2 34.3 50.4H33.3L32.8 51.1L22.9 67.8ZM35.9 67.8V66.8L41.9 66.1H45L50 66.8V67.8ZM35.5 49 33.8 47.7H34.7L35.1 47L44 31.9H45.8ZM41 67.8 21.1 31.9H27.4L47.3 67.8ZM18.5 32.9V31.9H32.6V32.9L26.6 33.6H23.6ZM38.7 32.9V31.9H48.9V32.9L44.7 33.4H43.1ZM64.8 68.1 53.1 31.9H59.2L68.5 62.5H67.8L68 62L77.3 31.9H79L67.5 68.1ZM50.2 32.9V31.9H64.1V32.9L58.1 33.6H54.7ZM72.2 32.9V31.9H82V32.9L78 33.4H77Z"};
  window.PXCOR = {"mat": "#1E59CD", "filosofia": "#6941A1", "portugues": "#A12433", "ingles": "#006D42", "desenho": "#933E00", "teologia": "#715703", "modelacao3d": "#096868", "python": "#03628D", "psicologia": "#94296F", "hca": "#78512A"};
  // pxSinal(matéria, tamanho): quadrado com a cor da matéria; com «so», só o desenho, sem fundo e encostado à margem
  window.pxSinal = function (id, px, so) {
    var d = SINAL[id]; if (!d) return '';
    return '<span class="' + (so ? 'pxs1' : 'pxs0') + '" style="--q:' + px + 'px;--c:' + PXCOR[id] + '" aria-hidden="true"><svg viewBox="' + (so ? '18 16 64 68' : '0 0 100 100') + '"' + (so ? ' preserveAspectRatio="xMinYMid meet"' : '') + '><path d="' + d + '"/></svg></span>';
  };
  // nome de coisa → matéria (tem sinal) ou ícone. São os nomes que as duas partes já usavam para as peças.
  var MAT = { matematica: 'mat', filosofia: 'filosofia', portugues: 'portugues', ingles: 'ingles', desenho: 'desenho', teologia: 'teologia', modelacao3d: 'modelacao3d', python: 'python', psicologia: 'psicologia', hca: 'hca' };
  var ICONE = { alvo: 'alvo', ampulheta: 'relogio', aula: 'livro', codigo: 'codigo', cubo: 'cubo', pincel: 'pincel', barras: 'barras', bau: 'moeda', cadeado: 'cadeado', caixa_vazia: 'documento', calendario: 'calendario', cartao_digital: 'telemovel', cartoes: 'cartoes', comunidade: 'comunidade', cuidado: 'alerta', degraus: 'lista', design: 'paleta',
    estudar: 'livro', feito: 'certoc', ficha: 'prova', foguetao: 'subida', foto: 'camara', ideia: 'ideia', inicio: 'inicio', juntos: 'comunidade', lupa: 'procurar', mapa: 'mapa', marca_site: 'globo', marcador: 'marcador', moeda: 'carteira', neuronio: 'cerebro', ofensiva: 'chama', outra: 'mais3', pagina_unica: 'documento',
    perfil: 'perfil', pergunta: 'ajuda', pista: 'ideia', quimica: 'frasco', renovar: 'repetir', sino: 'avisos', site_pro: 'portatil', som: 'som', texto: 'texto', trabalhos: 'trabalhos', trofeu: 'trofeu', video: 'video', xp: 'raio', misto: 'misto', cronometro: 'cronometro', liga_bronze: 'escudo', liga_prata: 'escudo', liga_ouro: 'escudo', liga_safira: 'escudo', liga_diamante: 'escudo' };
  window.pxPeca = function (nome, px, classe) {
    if (MAT[nome]) return pxSinal(MAT[nome], Math.min(px, 64));
    var g = Math.round(Math.max(20, Math.min(40, px * .5)));
    return '<span class="pxq' + (classe ? ' ' + classe : '') + (/^liga_/.test(nome) ? ' ' + nome : '') + '" style="--q:' + g + 'px" aria-hidden="true">' + (window.pxIco ? pxIco(ICONE[nome] || 'documento', g) : '') + '</span>';
  };
  // disciplina do Study → peça, nome curto e a área das Dúvidas onde se pergunta sobre ela
  window.PXD = {
    mat: ['matematica', 'Matemática', 'mat'], filosofia: ['filosofia', 'Filosofia', 'outra'], portugues: ['portugues', 'Português', 'pt'], ingles: ['ingles', 'Inglês', 'ing'],
    desenho: ['desenho', 'Desenho A', 'desenho'], teologia: ['teologia', 'Teologia', 'outra'], modelacao3d: ['modelacao3d', 'Modelação 3D', '3d'], python: ['python', 'Python', 'sites'],
    psicologia: ['psicologia', 'Psicologia', 'outra'], hca: ['hca', 'História da Cultura e das Artes', 'outra']
  };
  // área dos Trabalhos → peça; e, quando há, a disciplina do Study que ajuda nessa área
  window.PXA = {
    design: ['design'], sites: ['codigo', 'python'], video: ['video'], foto: ['foto'], '3d': ['cubo', 'modelacao3d'], som: ['som'], desenho: ['pincel', 'desenho'], texto: ['texto', 'portugues'],
    mat: ['matematica', 'mat'], pt: ['portugues', 'portugues'], ing: ['ingles', 'ingles'], fq: ['quimica'], exames: ['ficha'], outra: ['outra']
  };
  window.PXL = { Bronze: 'liga_bronze', Prata: 'liga_prata', Ouro: 'liga_ouro', Safira: 'liga_safira', Diamante: 'liga_diamante' };
  window.pxDisciplina = function (id) { return STUDY + '#disciplina/' + id; };

  /* ---------- 2. Cabeçalho do perfil ----------
     o = { avatar, nome, etiqueta, linha, fichas (html), cor, capa (imagem já validada), bio, acoes (html), nums: [[valor, legenda, peça, endereço]] } */
  window.pxCabecalho = function (o) {
    return '<section class="pxc">' + (o.capa ? '<div class="pxc-capa"><img src="' + o.capa + '" alt=""></div>' : '')
      + '<div class="pxc-q">' + o.avatar + '<div class="pxc-t"><h1>' + esc(o.nome) + '</h1>' + (o.linha ? '<p>' + o.linha + '</p>' : '') + (o.etiqueta ? '<p class="pxc-e">' + esc(o.etiqueta) + '</p>' : '') + (o.bio ? '<p class="pxc-b">' + esc(o.bio) + '</p>' : '') + (o.fichas ? '<div class="pxc-f">' + o.fichas + '</div>' : '') + '</div>'
      + (o.acoes ? '<div class="pxc-a">' + o.acoes + '</div>' : '') + '</div>'
      + '<div class="pxc-n">' + o.nums.map(function (n) { var d = '<b>' + esc(n[0]) + '</b><small>' + esc(n[1]) + '</small>'; return n[3] ? '<a href="' + esc(n[3]) + '">' + d + '</a>' : '<div>' + d + '</div>'; }).join('') + '</div>' + (o.extra || '') + '</section>';
  };
  window.pxNum = function (n) { return (Number(n) || 0).toLocaleString('pt-PT'); };
  window.pxResumoDe = function (s) { try { return (JSON.parse(localStorage.getItem('pronex-resumo')) || {})[s] || null; } catch (e) { return null; } };

  /* ---------- 3. Pontes entre as partes ---------- */
  window.pxPonte = function (o) {
    return '<a class="pxp" href="' + esc(o.href) + '"' + (o.disc ? ' data-pxperg="' + esc(o.disc) + '"' : '') + '>' + pxPeca(o.peca, 48) + '<span><b>' + esc(o.titulo) + '</b><small>' + esc(o.texto) + '</small></span>' + pxIco('seguinte', 18) + '</a>';
  };
  // o que há por fazer na outra parte (só quando há mesmo alguma coisa)
  window.pxPonteTrabalhos = function () {
    var r = pxResumoDe('freelancer'); if (!r) return '';
    var msg = (r.pontos && r.pontos.conversas) || 0, conv = (r.pontos && r.pontos.trabalhos) || 0;
    if (conv) return pxPonte({ peca: 'trabalhos', titulo: conv === 1 ? 'Tens 1 convite para um trabalho' : 'Tens ' + conv + ' convites para trabalhos', texto: 'Aceita ou recusa em Trabalhos', href: LINK + '#trabalhos' });
    if (r.aTratar) return pxPonte({ peca: 'trabalhos', titulo: r.aTratar === 1 ? '1 trabalho à tua espera' : r.aTratar + ' trabalhos à tua espera', texto: 'Vê o passo seguinte em Trabalhos', href: LINK + '#trabalhos' });
    if (msg) return pxPonte({ peca: 'comunidade', titulo: msg === 1 ? '1 conversa por ler' : msg + ' conversas por ler', texto: 'Abre as Conversas', href: LINK + '#conversas' });
    return '';
  };
  window.pxPonteEstudo = function () {
    var r = pxResumoDe('study'), d = new Date(), hoje = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (!r) return '';
    var feitos = r.dia === hoje ? r.hoje || 0 : 0, falta = Math.max(0, (r.meta || 15) - feitos);
    if (!falta) return pxPonte({ peca: 'feito', titulo: 'Objetivo de estudo cumprido', texto: r.seq ? r.seq + (r.seq === 1 ? ' dia seguido' : ' dias seguidos') : 'Volta amanhã para continuar', href: STUDY });
    return pxPonte({ peca: 'estudar', titulo: falta === 1 ? 'Falta 1 exercício hoje' : 'Faltam ' + falta + ' exercícios hoje', texto: r.seq > 1 ? 'Já vais em ' + r.seq + ' dias seguidos' : 'Continua onde ficaste', href: STUDY });
  };

  /* ---------- 4. Pesquisa cruzada: ecrãs e disciplinas ----------
     Devolve [{ tipo, nome, texto, href, peca }] para juntar aos resultados de cada parte. */
  window.pxDestinos = function (q) {
    var v = norm(q).trim(), out = []; if (v.length < 2) return out;
    Object.keys(PXD).forEach(function (id) { if (norm(PXD[id][1]).indexOf(v) >= 0) out.push({ tipo: 'Disciplina', nome: PXD[id][1], texto: 'Abrir o trilho', href: pxDisciplina(id), peca: PXD[id][0] }); });
    (window.pxMenu ? pxMenu.menu : []).forEach(function (t) { t.subs.forEach(function (s) { if (norm(s[0] + ' ' + t.nome).indexOf(v) >= 0) out.push({ tipo: 'Ecrã', nome: s[0], texto: t.nome, href: (s[1] === 'study' ? STUDY : LINK) + s[3], peca: t.id }); }); });
    return out.slice(0, 6);
  };
  window.pxDestinosHTML = function (q) {
    var l = pxDestinos(q), v = String(q || '').trim(); if (v.length < 2) return '';
    var outra = secao === 'study' ? { href: LINK + '#procurar', t: 'Procurar «' + v + '» em pedidos, pessoas e dúvidas', p: 'comunidade' } : { href: STUDY + '#procurar', t: 'Procurar «' + v + '» na matéria', p: 'estudar' };
    return '<div class="pxr">' + l.map(function (x) { return '<a href="' + esc(x.href) + '">' + pxPeca(x.peca, 34) + '<span><b>' + esc(x.nome) + '</b><small>' + esc(x.tipo + ' · ' + x.texto) + '</small></span></a>'; }).join('')
      + '<a href="' + outra.href + '" data-pxq="' + esc(v) + '">' + pxPeca(outra.p, 34) + '<span><b>' + esc(outra.t) + '</b></span></a></div>';
  };

  /* ---------- 5. Passagens: o texto vai por sessionStorage, para não ficar em endereços nem no histórico ---------- */
  var passar = function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abre na mesma, sem o texto */ } };
  var tirar = function (k) { try { var v = JSON.parse(sessionStorage.getItem(k)); sessionStorage.removeItem(k); return v; } catch (e) { return null; } };
  // abre «Fazer uma pergunta» nas Dúvidas, já com a disciplina e o texto
  window.pxPerguntar = function (disc, titulo, texto) { passar('pronex-pergunta', { area: (PXD[disc] || [])[2] || '', titulo: String(titulo || '').slice(0, 140), texto: String(texto || '').slice(0, 1200) }); location.href = LINK + '#perguntar'; };
  window.pxPerguntaLer = function () { return tirar('pronex-pergunta'); };
  window.pxProcuraLer = function () { return tirar('pronex-procura'); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-pxq]'); if (a) { passar('pronex-procura', a.getAttribute('data-pxq')); return; }
    var p = e.target.closest && e.target.closest('[data-pxperg]'); if (p) { e.preventDefault(); pxPerguntar(p.getAttribute('data-pxperg'), p.getAttribute('data-pxt') || '', ''); }
  });
  /* ---------- 6. Linhas e cartões ----------
     pxCartao é a linha única da app: sinal ou ícone, título, uma frase e, à direita, o número ou a seta. Só há imagem quando é de uma pessoa (o.img). */
  // o topo de uma matéria: voltar, sinal, nome e progresso
  window.pxTopo = function (o) {
    return '<header class="mt" style="--xd:' + esc(o.cor) + '"><button type="button" class="volta" ' + o.voltar + '>' + pxIco('voltar', 18) + esc(o.volta) + '</button><div class="mt-q">' + pxSinal(o.id, 64) + '<div><h1>' + esc(o.nome) + '</h1><div class="prog" role="img" aria-label="' + o.feitos + ' de ' + o.total + ' feitos"><i style="--p:' + (o.total ? o.feitos / o.total : 0).toFixed(3) + '"></i></div><p>' + o.feitos + ' de ' + o.total + ' tópicos feitos</p></div></div>'
      + (o.foco ? '<button type="button" class="btn" data-foco6="' + esc(o.id) + '">Estudar esta matéria agora</button>' : '') + '</header>';
  };
  window.pxCartao = function (o) {
    var t = o.href ? 'a' : 'button', m = o.img ? '<span class="pxk-i"><img src="' + esc(o.img) + '" alt="' + esc(o.alt || '') + '" loading="lazy" decoding="async">' + (o.selo ? '<em>' + o.selo + '</em>' : '') + '</span>' : o.capa && SINAL[o.capa] ? pxSinal(o.capa, 48) : o.peca ? pxPeca(o.peca, 48) : '';
    return '<' + t + ' class="pxk' + (o.img ? ' com-img' : '') + (o.classe ? ' ' + o.classe : '') + '"' + (o.href ? ' href="' + esc(o.href) + '"' : ' type="button"') + (o.attr ? ' ' + o.attr : '') + (o.cor ? ' style="--c:' + esc(o.cor) + '"' : '') + '>' + m
      + '<span class="pxk-c"><b>' + esc(o.titulo) + '</b>' + (o.texto ? '<small>' + esc(o.texto) + '</small>' : '') + (o.barra != null ? '<span class="prog" role="img" aria-label="' + o.barra + '% feito"><i style="--p:' + (o.barra / 100) + '"></i></span>' : '') + (o.fim ? '<small class="pxk-f">' + o.fim + '</small>' : '') + '</span>' + (o.selo && !o.img ? '<em class="pxk-s">' + o.selo + '</em>' : '') + (o.img ? '' : pxIco('seguinte', 18)) + '</' + t + '>';
  };

  /* ---------- 7. O retrato ----------
     8.0: a app deixou de ter mascote (pedido do Kaizer de 23-12-2026). Quem vai aparecer é o próprio Kaizer, em 2D. Quando houver desenhos, põem-se em
     comum/retrato/<pose>.webp e escreve-se aqui a lista das poses que existem (por exemplo ['ola', 'pensar', 'festejar', 'triste']). Até lá não aparece nada:
     nas conversas, o Nex (a ajuda) é só um ícone. */
  var RETRATO = [];
  window.pxNex = function (pose, px) {
    if (RETRATO.length && px > 40) { var p = RETRATO.indexOf(pose) >= 0 ? pose : RETRATO[0]; return '<img class="retrato" src="' + BASE + 'comum/retrato/' + p + '.webp" width="' + px + '" height="' + px + '" alt="">'; }
    return px <= 64 ? '<span class="pxaj" style="--q:' + px + 'px" aria-hidden="true">' + pxIco('conversas', Math.round(px * .55)) + '</span>' : '';
  };
  window.pxNexVivo = function () { return Promise.resolve(null); };
  var guioes = {}; window.pxGuiao = function (f) { return guioes[f] || (guioes[f] = new Promise(function (ok, mal) { var e = document.createElement('script'); e.src = BASE + 'comum/' + f; e.onload = ok; e.onerror = function () { delete guioes[f]; mal(); }; document.head.appendChild(e); })); };

  /* ---------- 8. Sons ----------
     8.0: a app só faz som quando ele quer dizer alguma coisa: resposta certa, errada, fim de uma sessão e aviso. Tocar em botões não faz som.
     Feitos no aparelho, sem ficheiros. Ligam-se e desligam-se nas Definições (pronex-som). */
  var AC = null, saida = null, ultSom = 0;
  window.pxSomLigado = function () { try { return localStorage.getItem('pronex-som') !== '0'; } catch (e) { return true; } };
  window.pxSomMudar = function (v) { try { localStorage.setItem('pronex-som', v ? '1' : '0'); } catch (e) { /* só até fechar */ } if (v) pxSom('certo'); };
  function mesa() { if (AC) return true; var A = window.AudioContext || window.webkitAudioContext; if (!A) return false; AC = new A(); saida = AC.createGain(); saida.gain.value = .55; var c = AC.createDynamicsCompressor(); saida.connect(c); c.connect(AC.destination);
    var d = AC.createDelay(.4), f = AC.createGain(), w = AC.createGain(), lp = AC.createBiquadFilter(); d.delayTime.value = .11; f.gain.value = .28; w.gain.value = .22; lp.type = 'lowpass'; lp.frequency.value = 3200; saida.connect(d); d.connect(lp); lp.connect(f); f.connect(d); lp.connect(w); w.connect(c); return true; }
  function sino(f, t, v, dur, br) { [[1, 1], [2.76, .34 * (br || 1)], [5.4, .12 * (br || 1)]].forEach(function (p, i) { var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f * p[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * p[1], t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur / (1 + i * .9)); o.connect(g); g.connect(saida); o.start(t); o.stop(t + dur + .02); }); }
  function sopro(t, dur, v, de, ate) { var n = Math.floor(AC.sampleRate * dur), b = AC.createBuffer(1, n, AC.sampleRate), x = b.getChannelData(0); for (var i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(ate, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .35); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(f); f.connect(g); g.connect(saida); s.start(t); }
  function bate(f, t, v) { var o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.8, t); o.frequency.exponentialRampToValueAtTime(f, t + .05); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .12); o.connect(g); g.connect(saida); o.start(t); o.stop(t + .14); }
  var SONS = {
    certo: function (t) { [784, 987.8, 1318.5].forEach(function (f, i) { sino(f, t + i * .07, .11, .5); }); }, errado: function (t) { bate(196, t, .16); bate(155, t + .11, .16); sino(392, t, .04, .25, .3); }, moeda: function (t) { sino(1568, t, .09, .2); sino(2093, t + .07, .10, .5); },
    vitoria: function (t) { [523.3, 659.3, 784, 1046.5, 1318.5].forEach(function (f, i) { sino(f, t + i * .085, .11, .8); }); sopro(t + .3, .7, .05, 900, 5200); [1568, 2093].forEach(function (f) { sino(f, t + .5, .07, 1.1); }); },
    aviso: function (t) { sino(1174.7, t, .08, .4); sino(880, t + .12, .07, .5); } };
  window.pxSom = function (n) { try { if (!SONS[n] || !pxSomLigado() || document.hidden) return; var a = performance.now(); if (a - ultSom < 40) return; ultSom = a; if (!mesa()) return; if (AC.state === 'suspended') AC.resume(); SONS[n](AC.currentTime + .005); } catch (e) { /* sem som */ } };

  /* ---------- 9. Movimento ----------
     Só mexe o que mudou: uma folha que abre, uma resposta que se corrige, um número que sobe. Nada mexe com «Reduzir movimento». */
  window.pxCalmo = function () { return !!(window.RM || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)); };
  window.pxConta = function (el, ate, ms) { if (pxCalmo() || !ate) { el.textContent = pxNum(ate); return; } var t0 = 0, f = function (n) { if (!t0) t0 = n; var k = Math.min(1, (n - t0) / (ms || 900)); el.textContent = pxNum(Math.round(ate * (1 - Math.pow(1 - k, 3)))); if (k < 1 && el.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  window.pxEstilhacos = window.pxEstilhacosDe = function () { /* 8.0: sem confetes nem estilhaços */ };

  /* ---------- 10. Vídeo ----------
     Um só leitor para toda a app: ecrã inteiro, com capa, barra, som e saída sempre à vista. o = { nome (pasta comum/videos/), titulo, dois: há versão ao alto e ao largo, saltar: texto do botão, fim: função } */
  var TXT = (document.documentElement.lang || '').slice(0, 2) === 'en' ? { fechar: 'Close', ligar: 'Turn sound on', tirar: 'Mute', tocar: 'Play', pausar: 'Pause', pos: 'Position in the video', video: 'Video', net: 'This video needs an internet connection.' }
    : { fechar: 'Fechar', ligar: 'Ligar o som', tirar: 'Tirar o som', tocar: 'Tocar', pausar: 'Pausar', pos: 'Posição no vídeo', video: 'Vídeo', net: 'O vídeo precisa de internet. Podes vê-lo mais tarde em Perfil, Definições.' };
  window.pxVideo = function (o) {
    if (!window.pxIco) { pxGuiao('icones.js').then(function () { pxVideo(o); }); return { fechar: function () { } }; }
    var alto = o.dois && innerHeight > innerWidth, src = BASE + 'comum/videos/' + o.nome + (alto ? '-v' : ''), antes = document.activeElement, acabou = false, d = document.createElement('div'); d.className = 'pxt' + (alto ? ' alto' : ''); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', o.titulo);
    d.innerHTML = '<div class="pxt-q"><video playsinline preload="auto" poster="' + src + '.webp" src="' + src + '.mp4"></video><button type="button" class="pxt-g" aria-label="' + TXT.tocar + '" data-som="">' + pxIco('tocar', 34, true) + '</button></div><div class="pxt-b"><button type="button" data-t="p" aria-label="' + TXT.pausar + '" data-som="">' + pxIco('pausa', 22, true) + '</button><input type="range" min="0" max="1000" value="0" aria-label="' + TXT.pos + '"><button type="button" data-t="s" aria-label="' + TXT.tirar + '" data-som="">' + pxIco('som', 22) + '</button><button type="button" class="pxt-f" data-t="x" data-som="fechar">' + esc(o.saltar || TXT.fechar) + '</button>' + (o.ir ? '<a class="pxt-x" href="' + esc(o.ir) + '">' + esc(o.irTxt) + '</a>' : '') + '</div>';
    document.body.appendChild(d); var v = d.querySelector('video'), g = d.querySelector('.pxt-g'), p = d.querySelector('[data-t=p]'), s = d.querySelector('[data-t=s]'), x = d.querySelector('[data-t=x]'), r = d.querySelector('input'), mexe = false;
    var fechar = function () { if (acabou) return; acabou = true; document.removeEventListener('keydown', tecla, true); v.pause(); d.classList.add('fora'); setTimeout(function () { d.remove(); }, 260); if (antes && antes.focus && antes.isConnected) antes.focus({ preventScroll: true }); if (o.fim) o.fim(); };
    var tocar = function () { var q = v.play(); if (q) q.catch(function () { v.muted = true; pinta(); v.play().catch(function () { d.classList.add('parado'); }); }); };
    var pinta = function () { d.classList.toggle('parado', v.paused); p.innerHTML = pxIco(v.paused ? 'tocar' : 'pausa', 22, true); p.setAttribute('aria-label', v.paused ? TXT.tocar : TXT.pausar); s.innerHTML = pxIco(v.muted ? 'semsom' : 'som', 22) + (v.muted ? '<span>' + TXT.ligar + '</span>' : ''); s.setAttribute('aria-label', v.muted ? TXT.ligar : TXT.tirar); };
    var tecla = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechar(); } else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); v.paused ? tocar() : v.pause(); } else if (e.key === 'Tab') { var f = [p, r, s, x].concat([].slice.call(d.querySelectorAll('a.pxt-x'))), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); } };
    document.addEventListener('keydown', tecla, true); g.onclick = p.onclick = function () { v.paused ? tocar() : v.pause(); }; v.onclick = function () { v.paused ? tocar() : v.pause(); }; s.onclick = function () { v.muted = !v.muted; pinta(); }; x.onclick = fechar;
    r.oninput = function () { mexe = true; if (v.duration) v.currentTime = r.value / 1000 * v.duration; r.style.setProperty('--p', r.value / 10 + '%'); }; r.onchange = function () { mexe = false; };
    v.ontimeupdate = function () { if (!mexe && v.duration) { r.value = v.currentTime / v.duration * 1000; r.style.setProperty('--p', r.value / 10 + '%'); } }; v.onplay = v.onpause = v.onvolumechange = pinta; v.onended = function () { d.classList.add('fim'); if (o.ir) { d.classList.add('parado'); d.querySelector('a.pxt-x').focus(); } else if (o.sozinho !== false) setTimeout(fechar, 500); }; v.onerror = function () { d.querySelector('.pxt-q').insertAdjacentHTML('beforeend', '<p>' + TXT.net + '</p>'); };
    if (!pxSomLigado()) v.muted = true; pinta(); tocar(); x.focus({ preventScroll: true }); return { fechar: fechar };
  };
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pxvideo]'); if (!b) return; e.preventDefault(); e.stopPropagation(); pxVideo({ nome: b.getAttribute('data-pxvideo'), titulo: b.getAttribute('data-titulo') || TXT.video, dois: b.hasAttribute('data-dois'), ir: b.hasAttribute('data-ir') ? b.getAttribute('href') : '', irTxt: b.getAttribute('data-ir') }); }, true);
})();
