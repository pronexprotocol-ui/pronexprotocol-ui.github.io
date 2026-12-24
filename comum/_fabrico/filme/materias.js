/* O que muda de matéria para matéria: cores, sinais, peças e texto. O texto só diz o que a app tem mesmo. */
const N = (a, b, c, d, e) => [a, b, c, d, e];
window.MATERIAS = {
  mat: { nome: 'Matemática', cor: '#7C5CFF', ceu: ['#070A24', '#1B1A66', '#4B3BC4'], chao: N('#0B0C36', '#23208A', '#4C46D8', '#A79BFF', '#1E5BFF'), cristal: N('#250C80', '#5B34EA', '#9B7CFF', '#E3D8FF', '#22C8FF'), sinais: ['π', '%', '+', '=', '√', 'x', '÷', '7', '3'], heroi: ['matematica', 'cai'], outras: ['barras', 'moeda', 'urna'],
    gancho: 'Muda o método e muda quem é eleito.', ideias: [['urna', 'Eleições: Borda, Hondt e Sainte-Laguë'], ['moeda', 'Salário, IRS e juros, passo a passo'], ['barras', 'Estatística que se lê num gráfico']], fim: 'Módulo P1 e estatística', tom: 0, est: 'pluck' },
  filosofia: { nome: 'Filosofia', cor: '#9FA8FF', ceu: ['#0A0B22', '#2A2C62', '#7E86D8'], chao: N('#13153C', '#343A86', '#6C76CC', '#C3CEF2', '#7B6BE0'), cristal: N('#3C4A86', '#8494CF', '#C3CEF2', '#F4F7FF', '#7B6BE0'), sinais: ['?', '∴', '¬', '→', '∀', '«', '»'], heroi: ['filosofia', 'cai'], outras: ['balanca', 'lupa', 'cartoes'],
    gancho: 'E se nunca tiveste escolha?', ideias: [['balanca', 'Livre-arbítrio, Kant e Mill'], ['filosofia', 'Argumentos que se aguentam de pé'], ['lupa', 'Descartes, Hume e a ciência']], fim: '75 conceitos, do 10.º ao 12.º ano', tom: -3, est: 'pad' },
  portugues: { nome: 'Português', cor: '#FF7A3D', ceu: ['#160A1E', '#5A1C3E', '#E0643A'], chao: N('#2A0F2A', '#7A2440', '#C8503A', '#FFB27A', '#8A2BE2'), cristal: N('#8E1500', '#F0480C', '#FF8A2E', '#FFD79A', '#E8246E'), sinais: ['a', 'e', 'ç', 'ã', 'ó', '«', 'que', 'nem', 'mar'], heroi: ['portugues', 'cai'], outras: ['caravela', 'texto', 'ficha'],
    gancho: 'Um texto diz mais do que parece.', ideias: [['caravela', 'De Camões a Pessoa e Saramago'], ['texto', 'Gramática, da palavra à frase'], ['ficha', 'Treino para o exame 639']], fim: '117 conceitos, do 10.º ao 12.º ano', tom: 2, est: 'guit' },
  ingles: { nome: 'Inglês', cor: '#FF6673', ceu: ['#0B0C2A', '#3A1B5E', '#D8567A'], chao: N('#1A1040', '#4A2380', '#A03C86', '#FFB0B8', '#2B6BFF'), cristal: N('#6A0718', '#D92338', '#FF6673', '#FFD0D2', '#8A2BE2'), sinais: ['the', 'if', 'who', 'yet', 'so', 'why', 'hello'], heroi: ['ingles', 'cai'], outras: ['comunidade', 'som', 'aviao'],
    gancho: 'How far can your English go?', ideias: [['aviao', 'Do B1 ao B2, tema a tema'], ['som', 'Ler, ouvir e escrever'], ['ficha', 'Treino para o exame 550']], fim: '68 conceitos, do 10.º ao 12.º ano', tom: 4, est: 'pluck' },
  desenho: { nome: 'Desenho A', cor: '#E879C0', ceu: ['#140A2A', '#4A1D6E', '#D45FB4'], chao: N('#220D3E', '#5E2288', '#B43FA0', '#FFB4E2', '#5A7BFF'), cristal: N('#6B0E52', '#DB3A95', '#FF82C6', '#FFD8EE', '#7B2CFF'), sinais: null, tam: .94, alto: .44, heroi: ['desenho', 'cai'], outras: ['design', 'perfil', 'texto'],
    gancho: 'Ver é o primeiro traço.', ideias: [['desenho', 'Luz, volume e espaço'], ['perfil', 'Cor, perspetiva e figura humana'], ['design', 'Desenhas no ecrã ou no papel']], fim: '50 conceitos, do 10.º ao 12.º ano', tom: 5, est: 'pad' },
  teologia: { nome: 'EMR (evangélica)', cor: '#5FD6E8', ceu: ['#06132A', '#0F4A66', '#4FB8C6'], chao: N('#08203A', '#0E5470', '#2E97A8', '#B6F2EE', '#5A7BFF'), cristal: N('#0C5A66', '#3AAEB8', '#93E6E6', '#E6FFFF', '#5A7BFF'), sinais: null, tam: .90, alto: .42, heroi: ['teologia', 'cai'], outras: ['candeia', 'comunidade', 'quimica'],
    gancho: 'De onde vem o sentido da vida?', ideias: [['teologia', 'Antigo e Novo Testamento'], ['candeia', 'Fé, ética e sociedade'], ['quimica', 'Fé, razão e ciência']], fim: '47 conceitos, do 10.º ao 12.º ano', tom: -5, est: 'pad' },
  modelacao3d: { nome: 'Modelação 3D', cor: '#2DD4A0', ceu: ['#041A20', '#0A4A4A', '#22B08C'], chao: N('#062A30', '#0B5E58', '#1FA886', '#B6FFE4', '#1F7BFF'), cristal: N('#04483C', '#0DA67B', '#38E4B2', '#CBFFEB', '#1F7BFF'), sinais: ['x', 'y', 'z', '+'], tam: .90, alto: .46, heroi: ['modelacao3d', 'gira'], outras: ['inicio', 'comando', 'foguetao'],
    gancho: 'Tudo começa num cubo.', ideias: [['foguetao', 'Modelar, iluminar e animar'], ['inicio', 'Tarefas práticas no Blender'], ['comando', 'Do Blender ao motor de jogo']], fim: '71 conceitos, do 10.º ao 12.º ano', tom: 3, est: 'synth' },
  python: { nome: 'Python', cor: '#4F8CFF', ceu: ['#050B24', '#0E2A7A', '#2E7BE0'], chao: N('#081042', '#0F3AA8', '#2A86EA', '#A6E2FF', '#8A3FFC'), cristal: N('#06137A', '#1450DC', '#22A6F7', '#A6F2FF', '#8A3FFC'), sinais: ['if', '()', '[]', 'for', '==', 'def', ':', '{}'], tam: .82, alto: .36, heroi: ['python', 'cai'], outras: ['robo', 'foguetao', 'comando'],
    gancho: 'Escreve, executa e vê acontecer.', ideias: [['robo', 'Decisões, ciclos e funções'], ['python', 'O código corre no teu aparelho'], ['ficha', 'Ficheiros, dados e um projeto teu']], fim: '73 conceitos, do 10.º ao 12.º ano', tom: 0, est: 'synth' },
  psicologia: { nome: 'Psicologia', cor: '#FF8FB1', ceu: ['#120A2C', '#44206E', '#C85FA8'], chao: N('#1E0E40', '#552684', '#A04AA8', '#FFC0DC', '#22C8FF'), cristal: N('#250C80', '#5B34EA', '#9B7CFF', '#E3D8FF', '#FF6FA8'), sinais: null, tam: .92, alto: .42, heroi: ['psicologia', 'cai'], outras: ['neuronio', 'perfil', 'estudar'],
    gancho: 'Porque é que fazes o que fazes?', ideias: [['neuronio', 'Cérebro, emoção e memória'], ['perfil', 'Como aprendes e como cresces'], ['estudar', 'E as cadeiras da licenciatura']], fim: 'O 12.º ano e a licenciatura', tom: -2, est: 'pad' },
  hca: { nome: 'História da Cultura e das Artes', curto: 'História da Cultura e das Artes', cor: '#F2B45A', ceu: ['#170D1C', '#5A2A2E', '#E09A48'], chao: N('#2A1520', '#74402C', '#C07E3A', '#FFE0A0', '#7A2C9C'), cristal: N('#7A3A00', '#E08C0A', '#FFC63A', '#FFF0B0', '#D2480E'), sinais: null, heroi: ['hca', 'cai'], outras: ['templo', 'foto', 'design'],
    gancho: 'Cada época deixou uma pista.', ideias: [['templo', 'Antiguidade clássica e Idade Média'], ['hca', 'Idade Moderna e século XIX'], ['video', 'Dos séculos XX e XXI à arte digital']], fim: '20 conceitos, do 10.º ao 12.º ano', tom: -4, est: 'guit' }
};
/* capa: a peça da matéria à direita, as outras em volta, o mesmo enquadramento em todas */
window.capa = function (Q, M, t, o) { o = o || {}; const { poe, E, ac } = CENA, larga = Q.W / Q.H > 1.3, hx = o.hx == null ? (larga ? 1.75 : 0) : o.hx, e = o.heroi == null ? 1 : o.heroi, b = Math.sin(t * 1.1) * .05;
  const cam = o.cam || { de: [Math.sin(t * .18) * .5, larga ? -10.6 : -12.0, larga ? 2.5 : 3.0], para: [0, 0, larga ? .62 : -.30], fov: larga ? .40 : .465 };
  Q.ceu(t, cam); const L = [], S = []; const H = M.heroi[0];
  L.push(poe(H, hx, 0, (M.alto || .52) + b, 1.62 * (M.tam || 1) * e, -24 + Math.sin(t * .5) * 9, 3)); S.push([hx, .2, -1.0, 2.0, .62 * e]);
  const pos = larga ? [[-2.5, 1.7, -.08, .80], [3.95, 2.5, .02, .82], [-.75, 2.9, .02, .84]] : [[-2.05, 2.0, .05, .80], [2.10, 2.4, .10, .80], [.25, 5.4, .85, .95]];
  M.outras.forEach((k, i) => { const p = pos[i], f = o.outras == null ? 1 : E.mola((o.outras - i * .12) / .8); L.push(poe(k, p[0] * (o.abre || 1) + (o.dx || 0), p[1], p[2] + Math.sin(t * 1.0 + i * 2) * .05, p[3] * f, -20 + Math.sin(t * .4 + i) * 14, 4)); S.push([p[0], p[1] + .2, -1.0, .95 * f, .5 * f]); });
  if (o.extra) o.extra(L, S); Q.tres(t, cam, L, S); Q.sinais(t + 40, M.sinais, 18); };

/* capas das outras partes da app e das páginas da marca, com o mesmo cenário */
Object.assign(MATERIAS, {
  _trabalhos: { nome: 'Trabalhos', cor: '#22A6F7', ceu: ['#06102C', '#0F3A86', '#1E9BE0'], cristal: N('#054A86', '#0C94D6', '#35D9FF', '#D4FAFF', '#6F4FF2'), sinais: null, tam: .92, alto: .42, heroi: ['trabalhos'], outras: ['design', 'video', 'foto'] },
  _comunidade: { nome: 'Comunidade', cor: '#8E6BFF', ceu: ['#0B0A2C', '#34208A', '#7C5CFF'], cristal: N('#250C80', '#5B34EA', '#9B7CFF', '#E3D8FF', '#22C8FF'), sinais: null, tam: .95, alto: .5, heroi: ['comunidade'], outras: ['perfil', 'sino', 'liga_ouro'] },
  _estudar: { nome: 'Estudar', cor: '#6F8CFF', ceu: ['#080A26', '#22309A', '#5B7BFF'], cristal: N('#06137A', '#1450DC', '#22A6F7', '#A6F2FF', '#8A3FFC'), sinais: null, tam: .95, heroi: ['estudar'], outras: ['cartoes', 'alvo', 'trofeu'] },
  _servicos: { nome: 'Serviços', cor: '#7C5CFF', ceu: ['#090826', '#2A1E8C', '#6A4DF0'], cristal: N('#06137A', '#1450DC', '#22A6F7', '#A6F2FF', '#8A3FFC'), sinais: null, tam: .95, heroi: ['site_pro'], outras: ['marca_site', 'cartao_digital', 'pagina_unica'] },
  _perfil: { nome: 'Perfil', cor: '#4FB8FF', ceu: ['#081030', '#1C3C9A', '#3E8CF0'], cristal: N('#054A86', '#0C94D6', '#35D9FF', '#D4FAFF', '#6F4FF2'), sinais: null, tam: .9, alto: .42, heroi: ['perfil'], outras: ['trofeu', 'liga_diamante', 'xp'] }
});
/* páginas do site */
Object.assign(MATERIAS, {
  _portfolio: { nome: 'Portfólio', cor: '#FF82C6', ceu: ['#100A2C', '#3E1F86', '#A050D8'], cristal: N('#6B0E52', '#DB3A95', '#FF82C6', '#FFD8EE', '#7B2CFF'), sinais: null, tam: .94, alto: .44, heroi: ['design'], outras: ['video', 'site_pro', 'foto'] },
  _guias: { nome: 'Guias', cor: '#4FB8FF', ceu: ['#071030', '#16408C', '#2F9BE0'], cristal: N('#054A86', '#0C94D6', '#35D9FF', '#D4FAFF', '#6F4FF2'), sinais: null, tam: .92, alto: .46, heroi: ['lupa'], outras: ['ficha', 'cartoes', 'texto'] },
  _orcamento: { nome: 'Orçamento', cor: '#FFC63A', ceu: ['#0D0B26', '#3A2468', '#B8782E'], cristal: N('#7A3A00', '#E08C0A', '#FFC63A', '#FFF0B0', '#D2480E'), sinais: null, tam: .86, alto: .40, heroi: ['moeda'], outras: ['ficha', 'calendario', 'cartao_digital'] },
  _contacto: { nome: 'Contacto', cor: '#7FDDFF', ceu: ['#061030', '#12489A', '#3FA8E8'], cristal: N('#06137A', '#1450DC', '#22A6F7', '#A6F2FF', '#8A3FFC'), sinais: null, tam: .92, alto: .62, heroi: ['aviao'], outras: ['comunidade', 'sino', 'calendario'] },
  _sobre: { nome: 'Sobre', cor: '#9B7CFF', ceu: ['#090826', '#2C1C8A', '#7A50F0'], cristal: N('#250C80', '#5B34EA', '#9B7CFF', '#E3D8FF', '#22C8FF'), sinais: null, tam: .94, alto: .46, heroi: ['marca_site'], outras: ['foguetao', 'design', 'modelacao3d'] },
  _seguranca: { nome: 'Segurança', cor: '#5B7BFF', ceu: ['#070A24', '#1C2A86', '#4A66E8'], cristal: N('#06137A', '#1450DC', '#22A6F7', '#A6F2FF', '#8A3FFC'), sinais: null, tam: .90, alto: .40, heroi: ['cadeado'], outras: ['ficha', 'liga_safira', 'cartao_digital'] }
});

/* capas paradas (8.2). Cada formato tem o seu enquadramento, com as peças separadas umas das outras, assentes no chão e inteiras dentro da imagem.
   c  1280×720  cartões e folhas · h  1440×810  topo das páginas e matéria de hoje no computador (texto à esquerda) · v  840×945  Hoje e escolha de matéria no telemóvel
   q  900×660   topo das páginas do site no telemóvel · l  1440×420  faixa do perfil
   Cada lugar é [x, y, meia altura]. O primeiro é o da peça principal. */
window.FORMATOS = {
  c: { px: [1280, 720], cam: { de: [0, -10.8, 2.5], para: [0, 0, .58], fov: .40 }, lugares: [[.85, 0, 1.48], [-1.72, 1.0, .82], [3.62, 1.9, .82], [-3.62, 2.1, .84]] },
  h: { px: [1440, 810], cam: { de: [0, -10.8, 2.3], para: [0, 0, .36], fov: .525 }, lugares: [[2.78, 0, 1.30], [1.04, 1.5, .62], [5.30, 1.9, .68]] },
  v: { px: [840, 945], cam: { de: [0, -12.2, 3.0], para: [0, 0, -.90], fov: .465 }, lugares: [[0, 0, 1.14], [-1.98, 1.1, .62], [1.98, 1.1, .62]] },
  q: { px: [900, 660], cam: { de: [0, -10.8, 2.5], para: [0, 0, -.10], fov: .46 }, lugares: [[0, 0, 1.36], [-2.42, 1.0, .74], [2.42, 1.0, .74]] },
  s: { px: [640, 580], cam: { de: [0, -10.8, 2.5], para: [0, 0, -.06], fov: .30 }, lugares: [[0, 0, 1.2]] },   // só a peça principal: cartões estreitos do telemóvel
  l: { px: [1440, 420], cam: { de: [0, -10.8, 1.5], para: [0, 0, -.44], fov: .22 }, lugares: [[1.62, 0, .55], [-.72, .3, .53], [.44, .2, .51], [2.80, .3, .52]] }
};
window.VOA = { aviao: .42, nuvem: .55, comunidade: .10, sino: .05 };
window.capaParada = async function (M, f, semente) {
  const { poe, medidas, Quadro, modelos } = CENA, F = FORMATOS[f], P = [M.heroi[0], ...M.outras].slice(0, F.lugares.length); await modelos(P); const L = [], S = [], livre = [];
  P.forEach((k, i) => { const [x, y, h0] = F.lugares[i], q = medidas(k), yaw = i ? (x < (F.lugares[0][0]) ? -14 : -30) : -22, a = Math.abs(yaw) * Math.PI / 180, meia = (Math.cos(a) * (q.b[0] - q.a[0]) + Math.sin(a) * (q.b[1] - q.a[1])) / 2, alto = (q.b[2] - q.a[2]) / 2, e = h0 * (i ? 1 : (M.tam2 || 1)) * Math.min(1.12, 1 / Math.max(alto, meia)), z = -1.02 - q.a[2] * e + (VOA[k] || 0) * e;
    L.push(poe(k, x, y, z, e, yaw, 2)); S.push([x, y + .12, -1.0, Math.max(.5, meia * e * 1.12), i ? .55 : .62]); livre.push([x * 10.8 / (10.8 + y), meia * e]); });
  const [W, H] = F.px, Q = Quadro(W, H, { ...M, semente, livre }); Q.ceu(2.2, F.cam); Q.tres(2.2, F.cam, L, S); Q.vinheta(.34); return Q.cv; };
