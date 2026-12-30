// The sound of the habitat: a quiet jungle that loops for ever. Off until the visitor asks for it, silent while a film plays.
(() => {
  const button = document.querySelector('.sound'), Audio = window.AudioContext || window.webkitAudioContext;
  if (!button || !Audio) return;
  // The file is a little longer than LOOP and ends with its own start, so any LOOP seconds of it join without a gap.
  const LOOP = 64, START = 0.25, LEVEL = 0.72;
  const store = {
    get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* storage blocked: the choice lasts for this page */ } },
  };
  let ctx, out, loading, began = 0, from = 0;
  let want = false; // what the visitor chose
  let on = false; // what can be heard: a browser may block the sound until the next tap
  const films = new Set(); // films playing right now

  const fade = (secs, to = on && !films.size ? LEVEL : 0) => {
    if (!out) return;
    const g = out.gain, t = ctx.currentTime, v = g.value;
    g.cancelScheduledValues(t); g.setValueAtTime(v, t);
    g.linearRampToValueAtTime(to, t + secs);
  };
  const show = () => {
    button.setAttribute('aria-pressed', on);
    button.setAttribute('aria-label', on ? 'Sound on' : 'Sound off');
    button.title = on ? 'Turn the sound off' : 'Turn the sound on';
  };
  // The jungle goes on where it stopped, on the last page or in this one
  let tape, buffer;
  const roll = () => {
    if (tape) tape.stop();
    tape = ctx.createBufferSource();
    Object.assign(tape, { buffer, loop: true, loopStart: START, loopEnd: START + LOOP });
    tape.connect(out);
    from = (+store.get('soundAt') || 0) % LOOP; began = ctx.currentTime;
    tape.start(0, START + from);
  };
  const load = async () => {
    const data = await (await fetch(button.dataset.src)).arrayBuffer();
    buffer = await new Promise((ok, no) => { ctx.decodeAudioData(data, ok, no); });
    roll();
  };
  const apply = async () => {
    if (want) {
      if (!ctx) { ctx = new Audio(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); }
      await Promise.race([ctx.resume(), new Promise((r) => { setTimeout(r, 500); })]);
      try { if (ctx.state === 'running') await (loading ||= load()); } catch { loading = null; want = false; }
    }
    const now = want && ctx.state === 'running';
    if (now !== on) { on = now; show(); fade(on ? 1 : 0.3); }
  };

  button.addEventListener('click', () => { want = !on; store.set('sound', want ? 'on' : 'off'); apply(); });
  // Chosen on an earlier page: try at once, or else with the first tap anywhere
  if (store.get('sound') === 'on') {
    want = true; apply();
    const tap = (e) => { if (on || !want) removeEventListener('click', tap, true); else if (!button.contains(e.target)) apply(); };
    addEventListener('click', tap, true);
  }
  document.addEventListener('leaving', () => { if (on) { on = false; fade(0.5); } });
  addEventListener('pagehide', () => { if (tape) store.set('soundAt', ((from + ctx.currentTime - began) % LOOP).toFixed(2)); });
  // Back to a page the browser had kept: it may have been left with another choice, or at another place in the loop
  addEventListener('pageshow', async (e) => {
    if (!e.persisted) return;
    on = false; show(); want = store.get('sound') === 'on';
    if (want && buffer) roll();
    await apply(); if (!on) fade(0);
  });
  // Another browser tab: the sound fades, waits, and goes on from the same place
  let rest;
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    clearTimeout(rest);
    if (document.hidden) { fade(0.4, 0); rest = setTimeout(() => ctx.suspend(), 450); } else if (want) ctx.resume().then(() => fade(0.8));
  });

  /* ---------- Films: the jungle steps back, and returns on pause or at the end ---------- */
  const film = (who, playing) => { const had = films.size; films[playing ? 'add' : 'delete'](who); if (!had !== !films.size) fade(films.size ? 0.3 : 1); };
  for (const kind of ['play', 'pause', 'ended', 'volumechange']) {
    document.addEventListener(kind, (e) => { const v = e.target; if (v.tagName === 'VIDEO') film(v, !v.paused && !v.ended && !v.muted && v.volume > 0); }, true);
  }
  // YouTube and Vimeo tell their page what they do, once asked
  const ask = (f, message) => f.contentWindow.postMessage(JSON.stringify(message), new URL(f.src).origin);
  const listen = (f) => {
    if (f.src.includes('youtube')) ask(f, { event: 'listening', id: 'film' });
    else for (const value of ['play', 'pause', 'ended']) ask(f, { method: 'addEventListener', value });
  };
  document.addEventListener('film', (e) => { // from app.js: a film has just been opened, and starts by itself
    const f = e.detail; film(f, true); f.addEventListener('load', () => listen(f));
  });
  addEventListener('message', (e) => {
    const f = [...document.querySelectorAll('.media.live iframe')].find((x) => x.contentWindow === e.source);
    if (!f || new URL(f.src).origin !== e.origin) return;
    let d = e.data; try { if (typeof d === 'string') d = JSON.parse(d); } catch { return; }
    if (d.event === 'ready') listen(f);
    const state = d.event === 'onStateChange' ? d.info : d.info && d.info.playerState; // YouTube: 0 ended, 1 playing, 2 paused, 3 loading
    if (state === 1 || state === 3 || d.event === 'play') film(f, true);
    else if (state === 0 || state === 2 || d.event === 'pause' || d.event === 'ended') film(f, false);
  });

  /* ---------- Each new colour of the chameleon plays one kalimba note and a drop ---------- */
  let last = 0;
  document.addEventListener('newcolour', () => {
    if (!on || films.size || ctx.currentTime - last < 0.12) return;
    const t = last = ctx.currentTime, hz = [440, 493.9, 587.3, 659.3, 740, 880][Math.floor(Math.random() * 6)];
    const tone = (f, at, level, fall, rise = f) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(f, at); if (rise !== f) o.frequency.exponentialRampToValueAtTime(rise, at + 0.08);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, at + fall);
      o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + fall);
    };
    tone(hz, t, 0.07, 1.4); tone(hz * 2, t, 0.016, 0.8); tone(hz * 5.42, t, 0.008, 0.2); tone(hz, t + 0.16, 0.018, 0.16, hz * 2.3);
  });

  /* ---------- The button never covers the tabs of the rooms: it moves up over them ---------- */
  const tabs = [...document.querySelectorAll('.tabs')];
  const lift = () => {
    const bottom = innerHeight - parseFloat(getComputedStyle(button).bottom), top = bottom - button.offsetHeight; let up = 0;
    for (const t of tabs) { const r = [...t.children].at(-1).getBoundingClientRect(); if (r.width && r.top < bottom + 8 && r.bottom > top - 8) up = Math.max(up, bottom - r.top + 12); }
    button.style.translate = up ? `0 ${-Math.round(up)}px` : '';
  };
  if (tabs.length) { let due; const soon = () => { due ||= requestAnimationFrame(() => { due = 0; lift(); }); }; addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); soon(); }

  /* ---------- The hint on Home, after the chameleon's: an invitation, then a reward line ---------- */
  const hint = [...document.querySelectorAll('.sound-hint')];
  if (hint.length) {
    let timer, over = false;
    const off = () => { clearTimeout(timer); hint.forEach((h) => h.classList.remove('on')); };
    document.addEventListener('hintback', off); // the chameleon is speaking
    document.addEventListener('hintover', () => { if (!want && !over) { clearTimeout(timer); timer = setTimeout(() => hint.forEach((h) => h.classList.add('on')), 700); } });
    addEventListener('scroll', () => { if (!over && scrollY > innerHeight * 0.15) { over = true; off(); } }, { passive: true });
    button.addEventListener('click', () => {
      off(); over = true;
      if (!want || scrollY > innerHeight * 0.5) return;
      document.querySelectorAll('.hero .hint:not(.sound-hint)').forEach((h) => h.classList.remove('on'));
      hint.forEach((h) => h.classList.add('on', 'done')); timer = setTimeout(off, 3400);
    });
  }

  show(); button.hidden = false;
})();
