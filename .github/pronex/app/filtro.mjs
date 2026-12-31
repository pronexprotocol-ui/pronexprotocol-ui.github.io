// Ensaio do filtro de insultos (pxInsulto, em comum/pronex.js): o que tem de travar e o que nunca pode travar.
// Corre sem navegador: node filtro.mjs
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const codigo = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../comum/pronex.js'), 'utf8');
const i = codigo.indexOf('  var PALAVROES ='), g = { window: {} };
new Function('window', codigo.slice(i, codigo.lastIndexOf('})();')))(g.window);
const mau = g.window.pxInsulto;
const TRAVA = ['és um cabrão', 'CABRÃO!', 'filho da puta', 'filha da p u t a', 'p.u.t.a', 'p_u_t_a', 'puuuutaaa', 'put4', 'pu.ta', 'foda-se', 'fodasse', 'f0da-se', 'fod@-se', 'vai-te foder', 'vai te foder pá', 'c@r4lh0', 'c*ralho', 'p*ta', 'f*da-se', 'atrasado mental', 'és mesmo burro', 'és burra', 'Tu és um idiota', 'és tão estúpida', 'seu imbecil', 'preto de merda', 'mata-te', 'devias matar-te', 'vai-te matar', 'paneleiro', 'fdp', 'kys', 'kill yourself', 'you are a bitch', 'f u c k', 'és um inútil', 'que put@!'];
const PASSA = ['A disputa entre Atenas e Esparta', 'a reputação do autor', 'O computador do deputado', 'movimento uniformemente retardado', 'Os votos foram 920 340 150, como aplico Hondt? 0,912345678 dá certo?', 'O Velho, o Rapaz e o Burro', 'o moleiro e o seu burro', 'a cabra montês', 'o pica-pau', 'F = m*a', 'n*p*(1-p)', '2*pi*r', 'print(a*b)', 'caminho*2', 'P U T são os vértices', 'A, B, C e D', 'quadrilátero C O N A', 'é inútil repetir a experiência', 'O herói mata o dragão e vai morrer', 'Este exercício é estúpido?', 'É um corno de rinoceronte', 'o estúpido plano de Napoleão', 'deficiência mental em Psicologia', 'quero matar-me', 'o puto do 10.º ano', 'mata atlântica', 'tese de mérito', 'Kant diz que és livre', 'x = 5 e y = 7', 'pus o cone na mesa', 'conhecimento', 'a Constituição', 'és muito bom nisto', 'sua majestade', 'estás gordo de saber', '1984, de Orwell', 'fui ao putting green', 'és parte do grupo', 'és parecido com ele', 'és burocrata', 'f(x)=a·b^c', ''];
const falhas = TRAVA.filter(t => !mau(t)).map(t => 'devia travar: ' + t).concat(PASSA.filter(t => mau(t)).map(t => 'não devia travar: ' + t));
falhas.forEach(f => console.log('✗ ' + f));
const t0 = Date.now(); for (let k = 0; k < 200; k++) mau('Uma mensagem normal, com mil letras. '.repeat(28)); const ms = (Date.now() - t0) / 200;
if (ms > 8) falhas.push('lento'), console.log('✗ demora ' + ms.toFixed(1) + ' ms numa mensagem de mil letras');
console.log(falhas.length ? falhas.length + ' falhas' : 'Filtro: ' + TRAVA.length + ' travadas, ' + PASSA.length + ' que passam, ' + ms.toFixed(2) + ' ms por mensagem longa.');
process.exit(falhas.length ? 1 : 0);
