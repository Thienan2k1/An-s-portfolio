// The message form's sending, limits and failures, without Resend or a database. Run with `npm test`.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { beforeEach, test } from 'node:test';

const require = createRequire(import.meta.url);
const store = require('../api/contact/store.js');
const contact = require('../api/contact/index.js');

let opened, closed, sent, resend;
beforeEach(() => {
  Object.assign(process.env, { RESEND_API_KEY: 'key', DATABASE_URL: 'postgresql://u:p@db.example/x' });
  opened = { id: 3, limited: false }; closed = []; sent = [];
  resend = () => Response.json({ id: 'x' });
  store.open = async (row) => { opened.row = row; return opened; };
  store.close = async (...args) => { closed.push(args); };
  globalThis.fetch = async (url, init) => { sent.push(JSON.parse(init.body)); return resend(); };
});
const post = async (change = {}) => {
  const context = { log: { error() {} } };
  await contact(context, { headers: { 'x-forwarded-for': '203.0.113.9:5123' }, body: { name: 'Lan\r\nTran', email: 'lan@example.com', message: 'Chào An!', page: '/about', extra: '', ...change } });
  return context.res.status;
};

test('emails An, and a reply goes to the visitor', async () => {
  assert.equal(await post(), 200);
  assert.deepEqual([sent[0].to, sent[0].reply_to, sent[0].subject], [['thienan.buivu@gmail.com'], 'lan@example.com', 'Portfolio message from Lan Tran']);
  assert.match(sent[0].text, /^Chào An!/);
  assert.ok(!opened.row.visitor.includes('203.0.113.9'));
  assert.deepEqual(closed, [[3, 'sent']]);
});

test('a visitor over the limit and a robot send no email', async () => {
  assert.equal(await post({ extra: 'https://spam.example' }), 200);
  opened.limited = true;
  assert.equal(await post(), 429);
  assert.deepEqual([closed, sent], [[[3, 'robot'], [3, 'limited']], []]);
});

test('says so when the email fails, and keeps the message with the reason', async () => {
  resend = () => new Response('wrong address', { status: 403 });
  assert.equal(await post(), 503);
  assert.deepEqual(closed, [[3, 'failed', 'Resend 403: wrong address']]);
  delete process.env.RESEND_API_KEY;
  assert.equal(await post(), 503);
});

test('rejects missing, very long and unusable fields', async () => {
  for (const change of [{ name: ' ' }, { email: 'lan' }, { email: 'a@b.co, c@d.co' }, { message: 'x'.repeat(3001) }, { message: { a: 1 } }]) assert.equal(await post(change), 400);
  assert.equal(sent.length, 0);
});
