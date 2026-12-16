// Minimal static server for Sixgun Showdown on Railway (no build step, no dependencies).
// Serves index.html, favicon.svg and hashed files in assets/ from this folder.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const assetsDir = resolve(root, 'assets');
const port = Number(process.env.PORT) || 3000;

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json; charset=utf-8',
};

function send(res, status, body, headers = {}, headOnly = false) {
  res.writeHead(status, { 'Content-Length': Buffer.byteLength(body), ...headers });
  res.end(headOnly ? undefined : body);
}

async function sendFile(res, filePath, cacheControl, headOnly) {
  try {
    const body = await readFile(filePath);
    send(
      res,
      200,
      body,
      {
        'Content-Type': types[extname(filePath).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': cacheControl,
        'X-Content-Type-Options': 'nosniff',
      },
      headOnly,
    );
  } catch (error) {
    if (error && (error.code === 'ENOENT' || error.code === 'EISDIR')) {
      send(res, 404, 'Not found', { 'Content-Type': 'text/plain; charset=utf-8' }, headOnly);
      return;
    }
    send(res, 500, 'Server error', { 'Content-Type': 'text/plain; charset=utf-8' }, headOnly);
  }
}

const server = createServer(async (req, res) => {
  const headOnly = req.method === 'HEAD';
  if (req.method !== 'GET' && !headOnly) {
    send(res, 405, 'Method not allowed', { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
  } catch {
    send(res, 400, 'Bad request', { 'Content-Type': 'text/plain; charset=utf-8' }, headOnly);
    return;
  }

  if (pathname === '/healthz') {
    send(res, 200, '{"ok":true}', { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, headOnly);
    return;
  }

  if (pathname === '/' || pathname === '/index.html') {
    await sendFile(res, resolve(root, 'index.html'), 'no-cache', headOnly);
    return;
  }

  if (pathname === '/favicon.svg') {
    await sendFile(res, resolve(root, 'favicon.svg'), 'public, max-age=3600', headOnly);
    return;
  }

  if (pathname.startsWith('/assets/')) {
    const filePath = resolve(assetsDir, '.' + pathname.slice('/assets'.length));
    if (filePath !== assetsDir && !filePath.startsWith(assetsDir + sep)) {
      send(res, 404, 'Not found', { 'Content-Type': 'text/plain; charset=utf-8' }, headOnly);
      return;
    }
    await sendFile(res, filePath, 'public, max-age=31536000, immutable', headOnly);
    return;
  }

  send(res, 404, 'Not found', { 'Content-Type': 'text/plain; charset=utf-8' }, headOnly);
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Sixgun Showdown static server on 0.0.0.0:${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
