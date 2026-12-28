// Um servidor pequeno para os ensaios: dá os ficheiros do repositório, sem o config.js (nada fala com a internet).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.vtt': 'text/vtt' };
export function servir(raiz, porta = 0) {
  return new Promise(ok => {
    const s = createServer(async (req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
      if (p.endsWith('/config.js')) { res.writeHead(200, { 'content-type': T['.js'] }); res.end(''); return; }
      const f = path.join(raiz, p); if (!f.startsWith(raiz) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); res.end(await readFile(f));
    });
    s.listen(porta, '127.0.0.1', () => ok({ url: 'http://127.0.0.1:' + s.address().port, fechar: () => s.close() }));
  });
}
