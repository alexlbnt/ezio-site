// Servidor local que imita a hospedagem: endereços sem .html, página 404 e os cabeçalhos de vercel.json.
// Uso: node ferramentas/servir.mjs   (http://localhost:4173)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../', import.meta.url)), publico = join(raiz, 'public');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const cabecalhos = Object.fromEntries(JSON.parse(await readFile(join(raiz, 'vercel.json'), 'utf8')).headers[0].headers.map(h => [h.key, h.value]));

createServer(async (pedido, resposta) => {
  let codigo = 200, caminho, corpo;
  try {
    const rota = decodeURIComponent(new URL(pedido.url, 'http://local').pathname);
    caminho = normalize(join(publico, rota === '/' ? 'index.html' : extname(rota) ? rota : rota + '.html'));
    if (!caminho.startsWith(publico + sep)) throw new Error('fora da pasta');
    corpo = await readFile(caminho);
  } catch {
    codigo = 404;
    caminho = '404.html';
    corpo = await readFile(join(publico, caminho));
  }
  resposta.writeHead(codigo, { ...cabecalhos, 'Content-Type': TIPOS[extname(caminho)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
  resposta.end(corpo);
}).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173'));
