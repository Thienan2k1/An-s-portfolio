// Local preview of dist/ at http://localhost:4173. The chat and the contact form work too once `npm install --prefix api` has run and their settings are in the environment.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg' };
const api = async (name, req, res) => {
  let body = '';
  for await (const part of req) body += part;
  const context = { log: { error: console.error } };
  try {
    const { default: run } = await import(`../api/${name}/index.js`);
    await run(context, { headers: req.headers, body: JSON.parse(body) });
  } catch (e) { console.error(e.message); context.res = { status: 503, headers: {}, body: '{}' }; }
  res.writeHead(context.res.status, context.res.headers).end(context.res.body);
};
createServer(async (req, res) => {
  const fn = req.method === 'POST' && req.url.match(/^\/api\/(chat|contact)$/);
  if (fn) { await api(fn[1], req, res); return; }
  let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  if (p.startsWith('/an-bui-portfolio')) p = '/index.html'; // as in staticwebapp.config.json
  if (p.endsWith('/')) p += 'index.html';
  if (!extname(p)) p += '.html';
  try {
    const f = await readFile(join('dist', p)), type = { 'content-type': TYPES[extname(p)] || 'application/octet-stream', 'accept-ranges': 'bytes' };
    const part = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''); // films jump to a second by asking for a part of the file
    if (part && +part[1] < f.length) {
      const from = +part[1], to = Math.min(part[2] ? +part[2] : Infinity, f.length - 1);
      res.writeHead(206, { ...type, 'content-range': `bytes ${from}-${to}/${f.length}` }).end(f.subarray(from, to + 1));
    } else res.writeHead(200, type).end(f);
  }
  catch { res.writeHead(404, { 'content-type': TYPES['.html'] }).end(await readFile('dist/404.html')); }
}).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173'));
