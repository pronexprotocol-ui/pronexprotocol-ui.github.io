/* PRONEX · uma atualização, do princípio ao fim, com um só comando (9.14; o método está em METODO.md)

   Uso, na raiz do repositório:
     node fonte/_nao-publicar/metodo.mjs estado                     em que ponto está: versão, ramo, ensaios no GitHub
     node fonte/_nao-publicar/metodo.mjs comecar 9.15.0 "título"    ramo novo a partir do que está publicado, com o número e a nota por escrever
                                                                     (se houver uma versão à espera do sim, para; --por-cima continua sobre ela)
     node fonte/_nao-publicar/metodo.mjs construir                  estilos do primeiro ecrã, espelho em /pronex/ e site
     node fonte/_nao-publicar/metodo.mjs ensaiar [tudo]             o ensaio rápido; com «tudo», também os outros que correm sem servidor
     node fonte/_nao-publicar/metodo.mjs enviar "o que mudou"       guarda e manda para o ramo de testes (app-5)
     node fonte/_nao-publicar/metodo.mjs estado --esperar           fica à espera dos ensaios do GitHub
     node fonte/_nao-publicar/metodo.mjs publicar 9.15.0 --sim "palavras do Kaizer"

   O que não faz, de propósito:
     · nunca publica sem --sim, com as palavras que o Kaizer escreveu para ESSA versão. Ficam na nota da gravação, para se poder conferir;
     · nunca publica com um ensaio por acabar ou a falhar, nem com a nota da versão por escrever;
     · nunca escreve por cima do que outra pessoa mandou para o main;
     · nunca toca nas regras da base de dados (isso é o pronex-publicar-regras.yml, que só o Kaizer corre). */
import { execFileSync, spawnSync } from 'node:child_process'; import { existsSync, readFileSync, writeFileSync, readdirSync, statSync, rmSync, mkdtempSync, cpSync } from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '../..'), APP = path.join(RAIZ, '.github/pronex/app'), REPO = 'pronexprotocol-ui/pronexprotocol-ui.github.io', TESTES = 'app-5';
const [, , passo = 'estado', ...resto] = process.argv, tem = x => resto.includes(x), depoisDe = x => { const i = resto.indexOf(x); return i >= 0 ? resto[i + 1] || '' : ''; };
const ler = f => readFileSync(path.join(RAIZ, f), 'utf8'), escrever = (f, t) => writeFileSync(path.join(RAIZ, f), t);
const git = (...a) => execFileSync('git', a, { cwd: RAIZ, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(), gitOk = (...a) => spawnSync('git', a, { cwd: RAIZ, stdio: 'ignore' }).status === 0;
const parar = t => { console.error('PAREI: ' + t); process.exit(1); };
const correr = (cmd, a, o = {}) => { const r = spawnSync(cmd, a, { cwd: RAIZ, stdio: 'inherit', ...o }); if (r.status !== 0) parar([path.basename(cmd), ...a].join(' ') + ' falhou.'); };
const no = (f, ...a) => correr(process.execPath, [path.join(RAIZ, f), ...a]);
const dorme = s => new Promise(r => setTimeout(r, s * 1000)), hoje = () => new Intl.DateTimeFormat('pt-PT', { timeZone: 'Europe/Lisbon', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date()).replace(/\//g, '-');

const versao = () => (/const NUMERO = '([\d.]+)'/.exec(ler('pronex_study/sw.js')) || [])[1];
const curta = v => v.replace(/\.0$/, '');                                   // 9.15.0 escreve-se «site-v9.15»; 9.15.1 fica inteiro
const nota = () => { const m = /^## site-v([\d.]+) · ([^·\n]+) · (.*)$/m.exec(ler('CHANGELOG.md')); return m && { v: m[1], data: m[2].trim(), titulo: m[3], linha: m[0] }; };
const publicada = () => (/const NUMERO = '([\d.]+)'/.exec(git('show', 'origin/main:pronex_study/sw.js')) || [])[1];
const maior = (a, b) => { const A = a.split('.').map(Number), B = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((A[i] || 0) !== (B[i] || 0)) return (A[i] || 0) > (B[i] || 0); return false; };

// o que o GitHub diz: pelo gh, quando existe, ou pelo endereço público
function api(u) {
  let t = ''; try { t = execFileSync('gh', ['api', u], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { t = execFileSync('curl', ['-sS', '--max-time', '30', 'https://api.github.com/' + u], { encoding: 'utf8' }); }
  return JSON.parse(t);
}
function trabalhos(sha) {
  const T = []; for (const r of api('repos/' + REPO + '/actions/runs?head_sha=' + sha + '&per_page=20').workflow_runs || []) for (const j of api('repos/' + REPO + '/actions/runs/' + r.id + '/jobs?per_page=50').jobs || []) T.push({ ramo: r.head_branch, conjunto: r.name, nome: j.name, estado: j.status === 'completed' ? j.conclusion : 'a correr', id: j.id });
  return T;
}
const mau = e => !['success', 'skipped', 'neutral', 'a correr'].includes(e);

// novidades: as duas apps têm de falar desta versão, com três pontos no máximo
function novidades(v) {
  const P = []; for (const [pasta, nome] of [['pronex_study/js', 'Estudar'], ['pronex_link/js', 'Trabalhos']]) {
    let achei = 0; for (const f of readdirSync(path.join(RAIZ, pasta)).filter(f => f.endsWith('.js'))) { const m = new RegExp("\\{\\s*v:\\s*'" + v.replace(/\./g, '\\.') + "'[^\\]]*\\]").exec(readFileSync(path.join(RAIZ, pasta, f), 'utf8')); if (m) { achei = (m[0].split('[')[1].match(/'(?:[^'\\]|\\.)*'/g) || []).length; break; } }
    if (!achei) P.push('faltam as novidades da ' + v + ' em ' + nome); else if (achei > 3) P.push('as novidades de ' + nome + ' têm ' + achei + ' pontos. No máximo, três');
  }
  if (/\.0$/.test(v) && !readFileSync(path.join(AQUI, 'site/novidades.js'), 'utf8').includes("['" + curta(v) + "'")) P.push('a página «O que há de novo» não fala da ' + curta(v) + ' (site/novidades.js)');
  return P;
}
function navegador() {
  if (process.env.PW_EXE) return process.env.PW_EXE;
  const S = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(existsSync); if (S) return S;
  const pw = path.join(os.homedir(), '.cache/ms-playwright'); if (existsSync(pw)) for (const d of readdirSync(pw)) for (const x of ['chrome-linux/chrome', 'chrome-linux64/chrome']) { const f = path.join(pw, d, x); if (d.startsWith('chromium-') && existsSync(f)) return f; }
  return '';
}
function preparar() {
  if (!existsSync(path.join(APP, 'node_modules/playwright-core'))) correr('npm', ['ci', '--no-audit', '--no-fund'], { cwd: APP });
  if (!existsSync(path.join(AQUI, 'node_modules/terser'))) correr('npm', ['install', '--no-audit', '--no-fund', '--no-save', '--no-package-lock'], { cwd: AQUI });
  let n = navegador(); if (!n) { correr('npx', ['--yes', 'playwright@1.56.1', 'install', 'chromium']); n = navegador(); } if (!n) parar('não há um Chrome para os ensaios.');
  process.env.PW_EXE = n;
}

const PASSOS = {
  estado: async () => {
    git('fetch', '-q', 'origin'); const v = versao(), p = publicada(), n = nota(), sha = git('rev-parse', 'HEAD');
    console.log('Publicada: ' + p + '. Aqui: ' + v + ' (' + git('rev-parse', '--abbrev-ref', 'HEAD') + ', ' + sha.slice(0, 7) + ').' + (n ? ' Nota: site-v' + n.v + ', ' + n.data + '.' : ''));
    const s = git('status', '--short').split('\n').filter(Boolean); if (s.length) console.log(s.length + ' ficheiros por guardar.');
    const f = git('log', '--oneline', 'origin/main..HEAD').split('\n').filter(Boolean); if (f.length) console.log('Por publicar:\n  ' + f.join('\n  '));
    if (v !== p) { const L = novidades(v); if (!n || n.v !== curta(v)) L.push('a nota do CHANGELOG.md não é desta versão'); if (/POR-ESCREVER/.test(ler('CHANGELOG.md'))) L.push('a nota está por escrever'); console.log(L.length ? 'Falta: ' + L.join('; ') + '.' : 'A nota e as novidades estão escritas.'); }
    const fim = Date.now() + 75 * 60e3; let T = trabalhos(sha), antes = '';
    for (;;) {
      const a = T.filter(t => t.estado === 'a correr'), m = T.filter(t => mau(t.estado)), txt = T.map(t => '  ' + t.nome + ': ' + t.estado).join('\n'); if (txt !== antes) console.log(T.length ? 'Ensaios no GitHub:\n' + txt : 'Ainda não há ensaios no GitHub para esta gravação.'); antes = txt;
      if (!tem('--esperar') || (T.length && !a.length) || Date.now() > fim) { if (m.length) { console.log('Falharam: ' + m.map(t => t.nome + ' (' + t.id + ')').join(', ')); process.exitCode = 1; } else if (T.length && !a.length) console.log('Tudo certo.'); break; }
      await dorme(60); T = trabalhos(sha);
    }
  },

  comecar: async () => {
    const [v, titulo] = resto; if (!/^\d+\.\d+\.\d+$/.test(v || '') || !titulo) parar('escreve o número e o título: comecar 9.15.0 "o que traz".');
    if (git('status', '--short')) parar('há ficheiros por guardar.'); git('fetch', '-q', 'origin');
    if (!maior(v, publicada())) parar('a versão publicada já é a ' + publicada() + '.');
    const por = git('log', '--oneline', 'origin/main..origin/' + TESTES).split('\n').filter(Boolean);
    if (por.length && !tem('--por-cima')) parar('há uma versão à espera do sim do Kaizer. Primeiro publica-se essa, ou continua-se por cima dela com --por-cima:\n  ' + por.join('\n  '));
    if (por.length) { console.log('No ramo de testes já há trabalho por publicar. Continua-se por cima dele:\n  ' + por.join('\n  ')); git('checkout', '-q', '-B', TESTES, 'origin/' + TESTES); if (!gitOk('merge-base', '--is-ancestor', 'origin/main', 'HEAD')) parar('o main tem coisas que o ramo de testes não tem. Junta-as primeiro (git merge origin/main).'); }
    else git('checkout', '-q', '-B', TESTES, 'origin/main');
    no('fonte/_nao-publicar/versao.mjs', v); const t = ler('CHANGELOG.md'), i = t.indexOf('## site-v'), n = nota();
    if (n.data === 'POR-PUBLICAR') escrever('CHANGELOG.md', t.replace(n.linha, '## site-v' + curta(v) + ' · POR-PUBLICAR · ' + titulo + ' (Study ' + v + ', Freelancer ' + v + ')')); else escrever('CHANGELOG.md', t.slice(0, i) + '## site-v' + curta(v) + ' · POR-PUBLICAR · ' + titulo + ' (Study ' + v + ', Freelancer ' + v + ')\nPOR-ESCREVER: pontos da lista, o que muda para quem usa e que dados ficam como estavam.\n\n' + t.slice(i));
    console.log('Pronto. Falta: o trabalho, a nota no CHANGELOG.md e as novidades das duas apps (três pontos no máximo).');
  },

  construir: async () => {
    preparar(); const css = spawnSync(process.execPath, [path.join(AQUI, 'primeiro-css.mjs'), '--ver'], { cwd: RAIZ, encoding: 'utf8' });
    if (css.status !== 0) { console.log('Os estilos mudaram: refaço os do primeiro ecrã (cerca de cinco minutos).'); no('fonte/_nao-publicar/primeiro-css.mjs'); }
    no('fonte/_nao-publicar/espelho.mjs'); no('fonte/_nao-publicar/gerar.js');
    const fora = mkdtempSync(path.join(os.tmpdir(), 'pronex-')); no('fonte/_nao-publicar/construir.js', 'fonte', fora); cpSync(fora, RAIZ, { recursive: true }); rmSync(fora, { recursive: true, force: true });
    no('fonte/_nao-publicar/versao.mjs', '--ver');
  },

  ensaiar: async () => {
    preparar(); const L = ['rapido.mjs'].concat(tem('tudo') ? ['menu.mjs', 'montra.mjs', 'filas.mjs', 'toques.mjs', 'defeitos.mjs', 'treino.mjs', 'ensina.mjs', 'comunidade.mjs', 'instrumentos.mjs', 'figuras.mjs', 'zonas.mjs', 'tipos.mjs', 'esquemas.mjs', 'prova.mjs', 'aulas.mjs', 'atualizar.mjs', 'link-demo.mjs', 'movimento.mjs'] : []), M = [];
    for (const f of L) { const t = Date.now(), r = spawnSync(process.execPath, [f], { cwd: APP, encoding: 'utf8', env: process.env, maxBuffer: 1 << 28 }), s = ((r.stdout || '') + (r.stderr || '')).trim().split('\n').filter(l => !/agent-proxy|connect_rejected/.test(l)); console.log((r.status ? 'FALHA ' : 'ok    ') + f + ' (' + Math.round((Date.now() - t) / 1000) + ' s)'); if (r.status) { M.push(f); console.log(s.slice(-14).map(l => '      ' + l).join('\n')); } }
    if (M.length) parar('falharam: ' + M.join(', ')); console.log('Tudo certo.');
  },

  enviar: async () => {
    const [m] = resto; if (!m) parar('diz numa frase o que mudou.'); const r = git('rev-parse', '--abbrev-ref', 'HEAD'); if (r === 'main') parar('no main não se grava à mão.');
    no('fonte/_nao-publicar/versao.mjs', '--ver'); git('fetch', '-q', 'origin'); if (!gitOk('merge-base', '--is-ancestor', 'origin/main', 'HEAD')) parar('o main tem coisas novas. Junta-as primeiro (git merge origin/main).');
    if (git('status', '--short')) { git('add', '-A'); git('-c', 'user.name=Claude', '-c', 'user.email=noreply@anthropic.com', 'commit', '-q', '-m', versao() + ': ' + m, '-m', process.env.PX_ASSINATURA || 'Co-Authored-By: Claude <noreply@anthropic.com>'); }
    if (gitOk('rev-parse', 'origin/' + TESTES) && !gitOk('merge-base', '--is-ancestor', 'origin/' + TESTES, 'HEAD')) parar('o ramo de testes tem gravações que não estão aqui. Não escrevo por cima.');
    correr('git', ['push', '-q', 'origin', 'HEAD:' + TESTES]); console.log('Enviado: ' + git('log', '--oneline', '-1') + '\nOs ensaios completos demoram cerca de 40 minutos: node fonte/_nao-publicar/metodo.mjs estado --esperar');
  },

  publicar: async () => {
    const [v] = resto, sim = depoisDe('--sim').trim(), n = nota(); if (v !== versao()) parar('aqui está a ' + versao() + '.'); if (sim.length < 2) parar('falta o sim do Kaizer para a ' + v + ': --sim "as palavras dele".');
    if (git('status', '--short')) parar('há ficheiros por guardar.'); if (!n || n.v !== curta(v)) parar('a primeira nota do CHANGELOG.md não é da ' + v + '.'); if (n.data !== 'POR-PUBLICAR') parar('esta versão já tem data de publicação (' + n.data + ').'); if (/POR-ESCREVER/.test(ler('CHANGELOG.md'))) parar('a nota da versão está por escrever.');
    const falta = novidades(v); if (falta.length) parar(falta.join('; ') + '.');
    git('fetch', '-q', 'origin'); if (!gitOk('merge-base', '--is-ancestor', 'origin/main', 'HEAD')) parar('o main tem coisas novas. Junta-as e volta a ensaiar.'); const sha = git('rev-parse', 'HEAD'); if (sha !== git('rev-parse', 'origin/' + TESTES)) parar('esta gravação não é a que foi ensaiada. Envia-a primeiro.');
    const T = trabalhos(sha), m = T.filter(t => t.estado !== 'success' && t.estado !== 'skipped'); if (!T.length || m.length) parar(T.length ? 'há ensaios por acabar ou a falhar: ' + m.map(t => t.nome + ' (' + t.estado + ')').join(', ') : 'ainda não há ensaios desta gravação.');
    escrever('CHANGELOG.md', ler('CHANGELOG.md').replace(n.linha, n.linha.replace('POR-PUBLICAR', hoje()))); git('add', 'CHANGELOG.md');
    git('-c', 'user.name=Claude', '-c', 'user.email=noreply@anthropic.com', 'commit', '-q', '-m', 'PRONEX ' + v + ': data de publicação', '-m', 'Autorizada pelo Kaizer a ' + hoje() + ', com estas palavras: «' + sim + '»', '-m', process.env.PX_ASSINATURA || 'Co-Authored-By: Claude <noreply@anthropic.com>');
    correr('git', ['push', '-q', 'origin', 'HEAD:' + TESTES, 'HEAD:main']); const novo = git('rev-parse', 'HEAD'); console.log('Enviado para o main: ' + novo.slice(0, 7) + '. Espero que o GitHub a ponha no ar.');
    for (let i = 0; i < 30; i++) { await dorme(20); const d = (api('repos/' + REPO + '/deployments?environment=github-pages&per_page=5') || []).find(x => x.sha === novo) || (api('repos/' + REPO + '/deployments?environment=github-pages&per_page=1') || [])[0]; if (!d) continue; const e = (api('repos/' + REPO + '/deployments/' + d.id + '/statuses?per_page=1') || [])[0]; if (d.sha === novo && e && /success|inactive/.test(e.state)) { console.log('No ar: ' + v + '.'); return; } if (d.sha === novo && e && /failure|error/.test(e.state)) parar('o GitHub não conseguiu pôr a versão no ar (' + e.state + ').'); }
    console.log('Passaram dez minutos sem confirmação. Ver em Actions, «pages build and deployment».'); process.exitCode = 1;
  }
};
if (!PASSOS[passo]) parar('não conheço «' + passo + '». Há: ' + Object.keys(PASSOS).join(', ') + '.');
if (!statSync(path.join(RAIZ, '.git'), { throwIfNoEntry: false })) parar('isto corre dentro do repositório.');
await PASSOS[passo]();
