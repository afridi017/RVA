'use strict';

/**
 * Minimal local/production server for the restored captured site.
 *
 * - Serves the captured production output in
 *   resources/ekawahyu-portofolio.vercel.app/ as the document root
 *   (files are read as-is; the capture is never modified).
 * - Routes POST /api/comment to api/comment.js.
 * - SPA fallback: extensionless routes (e.g. /project/:slug, /login,
 *   /dashboard/*, unknown paths) serve index.html so the captured
 *   React router and its lazy chunks take over client-side.
 *
 * Run:  node server.js        (PORT env var, default 3000)
 * No dependencies beyond the Node.js standard library.
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const SITE_ROOT = path.join(__dirname, 'resources', 'ekawahyu-portofolio.vercel.app');
const commentHandler = require('./api/comment');

// Minimal .env / .env.local loader for local runs (existing process env wins).
// On Vercel the platform injects environment variables directly.
function loadEnvFile(file) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch {
    return;
  }
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}
loadEnvFile(path.join(__dirname, '.env.local'));
loadEnvFile(path.join(__dirname, '.env'));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function sendFile(res, filePath, isIndex = false) {
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Cache-Control': isIndex
      ? 'no-cache'
      : filePath.includes(`${path.sep}assets${path.sep}`)
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=3600',
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }

  if (pathname === '/api/comment') {
    commentHandler(req, res);
    return;
  }
  if (pathname.startsWith('/api/')) {
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ data: null, error: 'Not found.' }));
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method not allowed');
    return;
  }

  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = path.resolve(SITE_ROOT, relative);

  if (filePath !== SITE_ROOT && !filePath.startsWith(SITE_ROOT + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  let stat = null;
  try {
    stat = fs.statSync(filePath);
  } catch {
    stat = null;
  }

  if (stat && stat.isFile()) {
    if (req.method === 'HEAD') {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end();
      return;
    }
    sendFile(res, filePath, path.basename(filePath) === 'index.html');
    return;
  }

  // SPA fallback for extensionless client-side routes only.
  if (!path.extname(relative)) {
    sendFile(res, path.join(SITE_ROOT, 'index.html'), true);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

const port = Number(process.env.PORT || 3000);
server.listen(port, '0.0.0.0', () => {
  console.log(`Restored site serving on http://0.0.0.0:${port}`);
  console.log(`Document root: ${SITE_ROOT}`);
});
