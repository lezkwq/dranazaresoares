import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const port = Number(process.env.PORT ?? 4173);
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
};

const server = createServer(async (request, response) => {
  response.setHeader('X-Robots-Tag', 'noindex, nofollow');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  try {
    const { pathname, search } = new URL(request.url ?? '/', 'http://localhost');
    if (pathname !== '/' && pathname.endsWith('/')) {
      response.writeHead(308, { Location: `${pathname.slice(0, -1)}${search}` }).end();
      return;
    }

    const decoded = decodeURIComponent(pathname);
    if (decoded.includes('\\') || decoded.startsWith('//')) throw new Error('Invalid path');
    const route = decoded === '/' ? 'index.html' : decoded.slice(1);
    const file = resolve(root, extname(route) ? route : `${route}.html`);
    const pathFromRoot = relative(root, file);
    if (pathFromRoot === '..' || pathFromRoot.startsWith(`..${sep}`) || resolve(root, pathFromRoot) !== file) {
      throw new Error('Invalid path');
    }

    const details = await stat(file);
    if (!details.isFile()) throw new Error('Not a file');
    response.writeHead(200, {
      'Content-Type': contentTypes[extname(file)] ?? 'application/octet-stream',
      'Content-Length': details.size,
    });
    if (request.method === 'HEAD') response.end();
    else createReadStream(file).on('error', () => response.destroy()).pipe(response);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Página não encontrada.');
  }
});

server.listen(port, '127.0.0.1', () => console.log(`Prévia estática em http://127.0.0.1:${port}`));
