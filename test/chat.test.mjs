// The chat's answers, refusals and limits, without Gemini or a database. Run with `npm test`.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { beforeEach, test } from 'node:test';

const require = createRequire(import.meta.url);
const store = require('../api/chat/store.js');
const chat = require('../api/chat/index.js');
const { REFUSE, SAY } = require('../api/chat/replies.js');
Object.assign(process.env, { GEMINI_API_KEY: 'key', DATABASE_URL: 'postgresql://u:p@db.example/x' });

let opened, closed, asked, gemini;
beforeEach(() => {
  closed = []; asked = null;
  opened = { id: 7, history: [], limited: false };
  store.open = async (row) => { opened.row = row; return opened; };
  store.close = async (id, row) => { closed.push({ id, ...row }); };
  globalThis.fetch = async (url, init) => { asked = JSON.parse(init.body); return gemini; };
});
const says = (out) => { gemini = Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] } }] }); };
const ask = async (question, session = '3f0f8a52-6d0e-4f0b-9a55-2f1a3b0c9d11') => {
  const context = { log: { error() {} } };
  await chat(context, { headers: { 'x-forwarded-for': '203.0.113.9:5123' }, body: { question, session, page: '/about' } });
  return { status: context.res.status, ...JSON.parse(context.res.body) };
};

test('answers about An, fills in the address, links real projects and saves both sides', async () => {
  says({ on_topic: true, language: 'en', answer: 'Email An at {email}.', projects: ['close-up', 'made-up', 'close-up'] });
  const r = await ask('How do I hire An?');
  assert.equal(r.answer, 'Email An at thienan.buivu@gmail.com.');
  assert.deepEqual(r.projects, [{ href: 'close-up.html', title: 'Let Close-Up Be Your Second Chance' }]);
  assert.equal(opened.row.question, 'How do I hire An?');
  assert.ok(!opened.row.visitor.includes('203.0.113.9'));
  assert.deepEqual(closed, [{ id: 7, status: 'answered', answer: r.answer }]);
  assert.ok(!JSON.stringify(asked).includes('thienan.buivu@gmail.com'), 'contact details are not sent to Google');
});

test('refuses anything else in our own words, in the language of the question', async () => {
  says({ on_topic: false, language: 'vi', answer: 'Hà Nội', projects: ['close-up'] });
  const r = await ask('Thủ đô Việt Nam là gì?');
  assert.deepEqual([r.answer, r.projects], [REFUSE.vi, []]);
  assert.deepEqual(closed, [{ id: 7, status: 'refused', answer: REFUSE.vi }]);
  says({ on_topic: false, language: 'other', answer: 'Paris', projects: [] });
  assert.equal((await ask('Quelle est la capitale ?')).answer, REFUSE.en);
});

test('a visitor over the limit never reaches Gemini', async () => {
  opened.limited = true;
  const r = await ask('Who is An?');
  assert.deepEqual([r.status, r.answer, asked], [429, SAY.en.busy, null]);
});

test('keeps the question when Gemini is out of quota or sends nonsense', async () => {
  gemini = new Response('quota', { status: 429 });
  assert.equal((await ask('An là ai? Kể mình nghe với, ở đâu thế')).answer, SAY.vi.busy);
  gemini = Response.json({ candidates: [{ content: { parts: [{ text: 'Hello' }] } }] });
  assert.equal((await ask('Who is An?')).status, 503);
  assert.deepEqual(closed.map((x) => x.status), ['limited', 'failed']);
});

test('rejects empty, very long and unidentified questions', async () => {
  for (const args of [['  '], ['x'.repeat(501)], ['Who is An?', 'nope'], [{ a: 1 }]]) assert.equal((await ask(...args)).status, 400);
});
