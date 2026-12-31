// POST /api/chat: { question, session, page } -> { answer, projects }
// Settings, in Azure under Environment variables: GEMINI_API_KEY and DATABASE_URL (see README.md).
const store = require('./store.js');
const gemini = require('./gemini.js');
const { reply, visitorCode } = require('../http.js');
const { REFUSE, SAY } = require('./replies.js');
const about = require('./knowledge.json'); // written by `npm run build` from src/content.mjs

const MAX = 500; // characters in one question, the same as maxlength in build.mjs
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VIETNAMESE = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

// The lecturers' addresses come from REFEREES in Azure. Until one is set, the chat says to ask An for it.
const REFEREE = /\{(hellmut|soumik)\}/gi;
const referee = (name) => (process.env.REFEREES || '').split(/[\s,;]+/).find((x) => x.toLowerCase().startsWith(name.toLowerCase()) && x.includes('@'));

module.exports = async (context, req) => {
  const { question: q, session, page } = req.body || {};
  const question = typeof q === 'string' ? q.trim() : '';
  if (!question || question.length > MAX || !UUID.test(session)) { context.res = reply(400, { error: 'bad_request' }); return; }
  const say = SAY[VIETNAMESE.test(question) ? 'vi' : 'en'];

  if (!process.env.GEMINI_API_KEY || !process.env.DATABASE_URL) {
    context.log.error('GEMINI_API_KEY or DATABASE_URL is missing');
    context.res = reply(503, { answer: say.down }); return;
  }

  let id;
  try {
    // The question is saved before Gemini is asked, so it is kept even when no answer comes.
    const saved = await store.open({ session, visitor: visitorCode(req), page: String(page || '').slice(0, 100), question });
    id = saved.id;
    if (saved.limited) {
      await store.close(id, { status: 'limited', answer: say.busy });
      context.res = reply(429, { answer: say.busy }); return;
    }
    const out = await gemini.ask({ about: about.text.replace(REFEREE, (all, name) => (referee(name) ? all : 'ask An at {email}')), history: saved.history, question });
    const lang = out.language === 'vi' ? 'vi' : 'en';
    // Off topic: the visitor gets our own words, never the model's.
    const answer = out.on_topic ? out.answer.replace(/\{email\}/gi, about.email).replace(/\{phone\}/gi, about.phone).replace(REFEREE, (_, name) => referee(name) || about.email) : REFUSE[lang];
    const projects = out.on_topic ? [...new Set(out.projects || [])].filter((s) => Object.hasOwn(about.projects, s)).slice(0, 2).map((s) => ({ href: `${s}.html`, title: about.projects[s] })) : [];
    try { await store.close(id, { status: out.on_topic ? 'answered' : 'refused', answer, error: out.failed }); } catch (e) { context.log.error('The answer was not saved:', e.message); }
    context.res = reply(200, { answer, projects });
  } catch (e) {
    context.log.error('Chat failed:', e.message);
    const busy = e.status === 429;
    if (id) await store.close(id, { status: busy ? 'limited' : 'failed', answer: null, error: e.message }).catch(() => {});
    context.res = reply(busy ? 429 : 503, { answer: busy ? say.busy : say.down });
  }
};
