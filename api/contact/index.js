// POST /api/contact: { name, email, message, page } -> { ok }
// Settings, in Azure under Environment variables: RESEND_API_KEY and DATABASE_URL (see README.md).
const store = require('./store.js');
const { reply, visitorCode } = require('../http.js');
const { email: AN } = require('../chat/knowledge.json'); // written by `npm run build` from src/content.mjs

const MAX = { name: 100, email: 200, message: 3000 }; // the same as maxlength in build.mjs
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

const send = async ({ name, email, message, page }) => {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    // Resend's own address may only write to the owner of the Resend account, which is all this form needs.
    body: JSON.stringify({ from: 'Portfolio <onboarding@resend.dev>', to: [AN], reply_to: email, subject: `Portfolio message from ${name}`, text: `${message}\n\n--\n${name}\n${email}\nSent from ${page || '/'}\nReply to this email to answer ${name}.` }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
};

module.exports = async (context, req) => {
  const body = req.body || {};
  const text = (k) => (typeof body[k] === 'string' ? body[k].trim() : '');
  const row = { name: text('name').replace(/\s+/g, ' '), email: text('email'), message: text('message'), page: text('page').slice(0, 100) };
  if (Object.keys(MAX).some((k) => !row[k] || row[k].length > MAX[k]) || !EMAIL.test(row.email)) { context.res = reply(400, { error: 'bad_request' }); return; }
  if (!process.env.RESEND_API_KEY || !process.env.DATABASE_URL) {
    context.log.error('RESEND_API_KEY or DATABASE_URL is missing');
    context.res = reply(503, { error: 'down' }); return;
  }

  let id;
  try {
    // Saved before it is sent, so a message is kept even when the email fails.
    const saved = await store.open({ ...row, visitor: visitorCode(req) });
    id = saved.id;
    // People never see the field "extra"; only robots fill it in. They hear that all went well, and the message stays in the table.
    if (text('extra')) { await store.close(id, 'robot'); context.res = reply(200, { ok: true }); return; }
    if (saved.limited) { await store.close(id, 'limited'); context.res = reply(429, { error: 'limited' }); return; }
    await send(row);
  } catch (e) {
    context.log.error('Contact failed:', e.message);
    if (id) await store.close(id, 'failed', e.message).catch(() => {});
    context.res = reply(503, { error: 'down' }); return;
  }
  await store.close(id, 'sent').catch((e) => context.log.error('The status was not saved:', e.message));
  context.res = reply(200, { ok: true });
};
