// The chat, bottom left. The answers come from /api/chat (see api/chat/index.js).
(() => {
  const chat = document.querySelector('.chat');
  if (!chat) return;
  // Google's free tier may not serve visitors in the EEA, Switzerland or the UK, so they do not get the chat.
  // With a paid Gemini key, delete this check: https://ai.google.dev/gemini-api/terms
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  if (/^(Europe\/|Arctic\/|Atlantic\/(Azores|Canary|Faeroe|Faroe|Madeira|Reykjavik)|Asia\/(Nicosia|Famagusta))/.test(zone)) return;

  const $ = (s) => chat.querySelector(s);
  const open = $('.chat-open'), box = $('.chat-box'), log = $('.chat-log'), form = $('form'), input = $('input'), send = $('.chat-send'), ideas = $('.chat-ideas');
  const keep = (() => { try { sessionStorage.setItem('chat-test', '1'); sessionStorage.removeItem('chat-test'); return sessionStorage; } catch { return null; } })(); // blocked in some browsers
  const id = keep?.getItem('chat-id') || crypto.randomUUID();
  let past = [];
  try { past = JSON.parse(keep?.getItem('chat-log')) || []; } catch { /* start again */ }

  const show = ({ who, text, projects = [] }) => {
    const p = document.createElement('p');
    p.className = who;
    p.textContent = text;
    projects.forEach(({ href, title }) => p.append(Object.assign(document.createElement('a'), { href: `/${href}`, textContent: title })));
    log.append(p);
    log.scrollTop = who === 'bot' ? p.offsetTop - 12 : log.scrollHeight;
    return p;
  };
  const add = (m) => { past.push(m); keep?.setItem('chat-id', id); keep?.setItem('chat-log', JSON.stringify(past.slice(-30))); return show(m); };

  const setOpen = (on) => {
    box.hidden = !on;
    open.setAttribute('aria-expanded', on);
    chat.classList.toggle('on', on);
    if (on) { log.scrollTop = past.length ? log.scrollHeight : 0; input.focus({ preventScroll: true }); } else open.focus({ preventScroll: true });
  };
  open.addEventListener('click', () => setOpen(true));
  $('.chat-close').addEventListener('click', () => setOpen(false));
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } });

  const ask = async (question) => {
    if (send.disabled) return;
    ideas.hidden = true;
    add({ who: 'me', text: question });
    send.disabled = true;
    const wait = show({ who: 'bot wait', text: 'Thinking' });
    log.scrollTop = log.scrollHeight;
    let out = {};
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question, session: id, page: location.pathname }) });
      out = await res.json();
    } catch { /* offline, or no answer: the line below says so */ }
    wait.remove();
    send.disabled = false;
    add({ who: 'bot', text: out.answer || `I can't answer right now. Please email An: ${chat.dataset.email}`, projects: out.projects });
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); const q = input.value.trim(); if (q && !send.disabled) { input.value = ''; ask(q); } });
  ideas.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { ask(b.textContent.replace(/\u00a0/g, ' ')); input.focus({ preventScroll: true }); } });

  past.forEach(show);
  ideas.hidden = past.length > 0;
  chat.hidden = false;
})();
