// Os ensaios com contas falam com o Firebase simulado, em 127.0.0.1. A página publicada não autoriza esse endereço (9.14):
// quem a serve aos ensaios junta-o só aqui, na cópia que sai do servidor de teste.
import { readFile } from 'node:fs/promises';
export async function ficheiro(f) {
  if (!f.endsWith('.html')) return readFile(f);
  const h = await readFile(f, 'utf8'), n = h.replace(/(connect-src|frame-src) 'self'/g, "$1 'self' http://localhost:* http://127.0.0.1:*");
  return n;
}
