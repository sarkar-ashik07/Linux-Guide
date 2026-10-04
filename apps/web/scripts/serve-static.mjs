import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '..', 'out');
const port = Number(process.argv[2] ?? 3100);
const mime = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.mjs': 'text/javascript',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.wasm': 'application/wasm',
  '.xml': 'application/xml',
  '.zip': 'application/zip',
};

createServer((request, response) => {
  let path;
  try {
    path = resolve(root, `.${decodeURIComponent(new URL(request.url, 'http://localhost').pathname)}`);
  } catch {
    response.writeHead(400).end();
    return;
  }

  if (path !== root && !path.startsWith(root + sep)) {
    response.writeHead(403).end();
    return;
  }

  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
  const found = existsSync(path) && statSync(path).isFile();
  const file = found ? path : join(root, '404.html');
  response.writeHead(found ? 200 : 404, {
    'Content-Type': `${mime[extname(file)] ?? 'application/octet-stream'}; charset=utf-8`,
  });
  createReadStream(file).pipe(response);
}).listen(port, () => console.log(`Static site: http://localhost:${port}`));
