// as duas imagens da app que aparecem no site (Início, claro e escuro): node comum/_fabrico/ecras-site.mjs   (precisa do servidor local na porta 8000)
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; const R = fileURLToPath(new URL('../../', import.meta.url)), require = createRequire(R + '.github/pronex/app/'), { chromium } = require('playwright-core');
import { execFileSync } from 'node:child_process';
const b = await chromium.launch({ executablePath: process.env.PW_EXE || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const t of ['claro', 'escuro']) {
  const c = await b.newContext({ viewport: { width: 390, height: 750 }, deviceScaleFactor: 2, reducedMotion: 'reduce', serviceWorkers: 'block' }); await c.route('**/config.js', r => r.fulfill({ body: '', contentType: 'text/javascript' })); await c.route(/google|gstatic/, r => r.abort());
  await c.addInitScript(t => { localStorage.setItem('pronex-tema-comum', t); localStorage.setItem('x30-foco', 'filosofia'); localStorage.setItem('x8-hi', '1'); localStorage.setItem('x8-inst', '1'); localStorage.setItem('x80-objetivos', JSON.stringify({ quer: ['exames'] })); localStorage.setItem('x25-estudo', JSON.stringify({ ano: 11, disc: ['filosofia'] })); }, t);
  const p = await c.newPage(); await p.goto('http://localhost:8000/pronex_study/'); await p.waitForTimeout(1500);
  await p.evaluate(async () => { document.querySelectorAll('#x8onb,.x8g').forEach(e => e.remove()); ME.nick = 'Rita'; hasProfile = true; st.onb = true; saveMeLocal(); const L = await XD.itensDe('filosofia', AULAS.todos(await AULAS.indice('filosofia'))[0].n.id); L.concat(await XD.itensDe('filosofia', AULAS.todos(await AULAS.indice('filosofia'))[1].n.id)).slice(0, 4).forEach(i => XD.registar('filosofia', i, true, i.certa)); save(); refresh(); }); await p.waitForTimeout(1500); await p.evaluate(() => { document.querySelectorAll('.x11sh,.x11sh-bg,.x8sheet,.x8sheet-bg,.toast').forEach(e => e.remove()); [...document.body.children].forEach(e => { e.inert = false; }); refresh(); }); await p.waitForTimeout(900);
  const png = '/tmp/app-' + t + '.png'; await p.screenshot({ path: png }); execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=82,method=6)', png, R + 'fonte/imagens/app-' + t + '.webp']); await c.close();
}
await b.close();
