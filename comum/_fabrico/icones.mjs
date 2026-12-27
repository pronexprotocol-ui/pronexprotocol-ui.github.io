// PRONEX · gera comum/icones.js a partir da biblioteca Phosphor (https://phosphoricons.com, licença MIT).
// Uso: npm pack @phosphor-icons/core && tar xzf phosphor-icons-core-*.tgz && node comum/_fabrico/icones.mjs package/assets
// Para trocar ou juntar um ícone: acrescenta-o em NOMES (nome na app: nome na biblioteca) e volta a correr.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const P = process.argv[2], AQUI = path.dirname(fileURLToPath(import.meta.url));
// com * também leva a versão cheia (para o separador aberto)
const NOMES = {
  '*inicio': 'house', '*estudar': 'graduation-cap', '*trabalhos': 'briefcase', '*comunidade': 'users-three', '*perfil': 'user-circle',
  procurar: 'magnifying-glass', avisos: 'bell', mais: 'plus', voltar: 'caret-left', seguinte: 'caret-right', seta: 'arrow-right', fechar: 'x', certo: 'check', certoc: 'check-circle',
  '*gosto': 'thumbs-up', '*bravo': 'hands-clapping', '*apoio': 'handshake', '*curioso': 'question', repetir: 'repeat', pincel: 'pen-nib', codigo: 'code', video: 'video-camera', camara: 'camera', cubo: 'cube', nota: 'music-notes', lapis: 'pencil-simple', texto: 'text-align-left',
  globo: 'globe', calendario: 'calendar-blank', pino: 'push-pin', '*chama': 'flame', '*raio': 'lightning', mais3: 'dots-three', cadeado: 'lock-simple', marcador: 'bookmark-simple', partilhar: 'export', escudo: 'shield-check',
  ajuda: 'question', info: 'info', imagem: 'image', copiar: 'copy', selo: 'medal', documento: 'file-text', conversas: 'chat-circle-dots', enviar: 'paper-plane-tilt', bandeira: 'flag', lixo: 'trash', sol: 'sun', lua: 'moon', ligacao: 'link',
  livro: 'book-open', calculadora: 'calculator', cerebro: 'brain', colunas: 'bank', trofeu: 'trophy', alvo: 'target', '*estrela': 'star', '*coroa': 'crown', brilho: 'sparkle', floco: 'snowflake', '*ideia': 'lightbulb', descarregar: 'download-simple', coracao: 'heart',
  cartoes: 'cards', alerta: 'warning', olho: 'eye', correio: 'envelope-simple', atualizar: 'arrows-clockwise', sair: 'sign-out', telemovel: 'device-mobile', frasco: 'flask', prova: 'exam', grelha: 'squares-four', relogio: 'clock', aplicar: 'arrow-up-right', filtro: 'sliders-horizontal', local: 'map-pin',
  '*tocar': 'play', '*pausa': 'pause', som: 'speaker-high', semsom: 'speaker-slash', legendas: 'subtitles', baixo: 'caret-down', avancar: 'skip-forward', guardado: 'archive', praticar: 'barbell', filme: 'film-slate', mapa: 'path', ecra: 'arrows-out',
  voto: 'check-square-offset', percentagem: 'percent', lista: 'list-numbers', fatia: 'chart-pie-slice', carteira: 'wallet', recibo: 'receipt', subida: 'trend-up', balanca: 'scales', cartao: 'credit-card', trocar: 'arrows-left-right', portatil: 'laptop',
  arvore: 'tree-structure', auscultadores: 'headphones', letras: 'text-aa', paleta: 'palette', perspetiva: 'perspective', barras: 'chart-bar', cruz: 'cross', pergaminho: 'scroll', trincha: 'paint-brush', ferramenta: 'wrench', reagir: 'smiley', linhas: 'list', telefone: 'phone', bandeirola: 'flag-banner'
};
// o menu usa o traço normal (aparece grande); os outros, o traço forte, para se lerem a 18 px
const MENU = ['*inicio', '*estudar', '*trabalhos', '*comunidade', '*perfil'];
const ler = (estilo, n) => { const f = path.join(P, estilo, n + (estilo === 'regular' ? '' : '-' + estilo) + '.svg'); if (!existsSync(f)) throw new Error('não existe: ' + f); return [...readFileSync(f, 'utf8').matchAll(/<path[^>]*\bd="([^"]+)"/g)].map(m => m[1]).join(''); };
let s = '/* PRONEX · icones.js\n   Os ícones de toda a app (Study, Freelancer e site): biblioteca Phosphor, licença MIT (© Phosphor Icons).\n   Gerado por comum/_fabrico/icones.mjs: não editar à mão. Cada um: [contorno, cheio (só alguns)]. */\nvar PXI = {\n';
s += Object.keys(NOMES).map(k => { const n = k.replace('*', ''); return '  ' + n + ": ['" + ler(MENU.includes(k) ? 'regular' : 'bold', NOMES[k]) + "'" + (k[0] === '*' ? ",\n    '" + ler('fill', NOMES[k]) + "'" : '') + ']'; }).join(',\n') + '\n};\n';
s += `// pxIco(nome, tamanho em px ou nada, cheio): o desenho pronto a pôr no HTML; herda a cor do texto
function pxIco(n, px, cheio) { var i = PXI[n]; return i ? '<svg data-pxi viewBox="0 0 256 256" ' + (px ? 'width="' + px + '" height="' + px + '" ' : '') + 'fill="currentColor" aria-hidden="true"><path d="' + (cheio && i[1] || i[0]) + '"/></svg>' : ''; }
`;
// o nome PRONEX na letra do logótipo não vem da biblioteca: guarda-se tal como está no ficheiro
const SAI = path.join(AQUI, '..', 'icones.js'), antigo = readFileSync(SAI, 'utf8'), nome = antigo.indexOf('/* o nome PRONEX'); if (nome < 0) throw new Error('icones.js perdeu o nome PRONEX: não se escreve por cima'); s += antigo.slice(nome);
writeFileSync(SAI, s); console.log(Object.keys(NOMES).length + ' ícones, ' + (s.length / 1024).toFixed(1) + ' KB');
