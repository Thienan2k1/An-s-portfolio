// Local preview of dist/ at http://localhost:4173. The chat works too once `npm install --prefix api` has run and its two settings are in the environment.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg' };
const chat = async (req, res) => {
  let body = '';
  for await (const part of req) body += part;
  const context = { log: { error: console.error } };
  try {
    const { default: run } = await import('../api/chat/index.js');
    await run(context, { headers: req.headers, body: JSON.parse(body) });
  } catch (e) { console.error(e.message); context.res = { status: 503, headers: {}, body: '{}' }; }
  res.writeHead(context.res.status, context.res.headers).end(context.res.body);
};
createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/chat') { await chat(req, res); return; }
  let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  if (p.endsWith('/')) p += 'index.html';
  if (!extname(p)) p += '.html';
  try { const f = await readFile(join('dist', p)); res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }).end(f); }
  catch { res.writeHead(404, { 'content-type': TYPES['.html'] }).end(await readFile('dist/404.html')); }
}).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173'));
