// The message form in the footer. It sends to /api/contact (see api/contact/index.js).
(() => {
  const form = document.querySelector('.note');
  if (!form) return;
  const send = form.querySelector('button'), said = form.querySelector('.note-said');
  const label = send.textContent;
  const words = form.message, first = form.dataset.first && JSON.parse(form.dataset.first);
  // The visitor's need becomes an editable first line. Words someone typed are never touched.
  const prepared = () => first && Object.values(first).some((x) => x.trim() === words.value.trim());
  const offer = () => { if (first && (!words.value.trim() || prepared())) words.value = first[document.documentElement.dataset.need] || ''; };
  document.addEventListener('need', offer); addEventListener('pageshow', offer);
  words.addEventListener('input', () => words.setCustomValidity(''));
  form.hidden = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (send.disabled) return;
    const blank = [...form.querySelectorAll('[required]')].find((f) => !f.value.trim());
    if (blank) { blank.value = ''; blank.reportValidity(); return; }
    if (prepared()) { words.setCustomValidity(form.dataset.unfinished); words.reportValidity(); return; }
    send.disabled = true; send.textContent = 'Sending'; said.textContent = '';
    let status = 0;
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), page: location.pathname }) });
      status = res.status;
    } catch { /* offline: the line below says so */ }
    send.disabled = false; send.textContent = label;
    said.textContent = form.dataset[status === 200 ? 'sent' : status === 429 ? 'busy' : status === 400 ? 'wrong' : 'failed'];
    if (status === 200) { form.reset(); document.dispatchEvent(new CustomEvent('sent')); } // the chameleon and two stones say thank you; after a failure the words stay, ready for another try
  });
})();
