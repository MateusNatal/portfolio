// Serve a cena e as texturas e grava o PNG que a página envia no fim do render.
// Uso: node servidor.mjs <pasta_trabalho> [porta]   →   abra http://localhost:8777/cena.html?spp=400
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const work = resolve(process.argv[2]);
const port = Number(process.argv[3] || 8777);
createServer(async (req, res) => {
  const name = basename(new URL(req.url, 'http://x').pathname);
  try {
    if (req.method === 'POST') {
      const parts = [];
      for await (const c of req) parts.push(c);
      await writeFile(join(work, 'render.png'), Buffer.concat(parts));
      res.end('ok');
      return;
    }
    const body = await readFile(join(name === 'cena.html' ? here : work, name));
    res.setHeader('content-type', name.endsWith('.html') ? 'text/html; charset=utf-8' : 'image/png');
    res.setHeader('cache-control', 'no-store');
    res.end(body);
  } catch { res.statusCode = 404; res.end(); }
}).listen(port, '127.0.0.1', () => console.log('pronto', port));
