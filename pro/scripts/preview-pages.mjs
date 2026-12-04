import { createReadStream, existsSync, statSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..', 'dist');
const base = (process.env.VITE_BASE_PATH || '/dev-paradise/').replace(/\/$/, '');
const port = Number(process.env.PORT || 4173);

const MIME = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.ico', 'image/x-icon'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.map', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.webp', 'image/webp'],
  ['.glb', 'model/gltf-binary'],
  ['.gltf', 'model/gltf+json'],
  ['.bin', 'application/octet-stream'],
  ['.hdr', 'application/octet-stream'],
]);

const send = (request, response, file, status = 200) => {
  const type = MIME.get(path.extname(file).toLowerCase()) ?? 'application/octet-stream';
  response.writeHead(status, { 'Content-Type': type });
  createReadStream(file).pipe(response);
};

const server = http.createServer((request, response) => {
  const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);
  let pathname = decodeURIComponent(url.pathname);

  if (base && (pathname === base || pathname.startsWith(`${base}/`))) {
    pathname = pathname.slice(base.length) || '/';
  }

  const requested = path.normalize(path.join(root, pathname === '/' ? 'index.html' : pathname));
  if (requested.startsWith(root) && existsSync(requested) && statSync(requested).isFile()) {
    send(request, response, requested);
    return;
  }

  const fallback = path.join(root, '404.html');
  if (existsSync(fallback)) {
    send(request, response, fallback, 404);
    return;
  }

  response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end('Not found');
});

server.listen(port, () => {
  console.log(`[preview-pages] serving ${root} at http://localhost:${port}${base}/`);
});
