// The message form in the footer. It sends to /api/contact (see api/contact/index.js).
(() => {
  const form = document.querySelector('.note');
  if (!form) return;
  const send = form.querySelector('button'), said = form.querySelector('.note-said');
  const label = send.textContent;
  form.hidden = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (send.disabled) return;
    const blank = [...form.querySelectorAll('[required]')].find((f) => !f.value.trim());
    if (blank) { blank.value = ''; blank.reportValidity(); return; }
    send.disabled = true; send.textContent = 'Sending'; said.textContent = '';
    let status = 0;
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), page: location.pathname }) });
      status = res.status;
    } catch { /* offline: the line below says so */ }
    send.disabled = false; send.textContent = label;
    said.textContent = form.dataset[status === 200 ? 'sent' : status === 429 ? 'busy' : status === 400 ? 'wrong' : 'failed'];
    if (status === 200) form.reset(); // after a failure the words stay, ready for another try
  });
})();
