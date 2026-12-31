// The sound of the habitat: a quiet jungle that loops for ever. Off until the visitor asks for it, silent while a film plays.
(() => {
  const button = document.querySelector('.sound'), Audio = window.AudioContext || window.webkitAudioContext;
  if (!button || !Audio) return;
  // The file is a little longer than LOOP and ends with its own start, so any LOOP seconds of it join without a gap.
  const LOOP = 96, START = 0.25, LEVEL = 0.67;
  const store = {
    get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* storage blocked: the choice lasts for this page */ } },
  };
  // The place in the loop, kept for the next page. A new browser tab has a memory of its own, so it takes the place the last tab left, for an hour.
  const place = {
    get: () => {
      let at = store.get('soundAt');
      if (at === null) { try { const [p, when] = JSON.parse(localStorage.getItem('soundAt')); if (Date.now() - when < 36e5) at = p; } catch { /* nothing kept */ } }
      return (+at || 0) % LOOP;
    },
    keep: () => {
      if (!tape || ctx.state !== 'running') return;
      const at = +((from + ctx.currentTime - began) % LOOP).toFixed(2); store.set('soundAt', at);
      try { localStorage.setItem('soundAt', JSON.stringify([at, Date.now()])); } catch { /* storage blocked */ }
    },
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
    document.documentElement.classList.toggle('singing', on);
    button.setAttribute('aria-pressed', on);
    button.title = on ? 'Turn the sound off' : 'Turn the sound on';
  };
  // The jungle goes on where it stopped, on the last page or in this one
  let tape, buffer, stones;
  const get = async (src) => {
    const data = await (await fetch(src)).arrayBuffer();
    return new Promise((ok, no) => { ctx.decodeAudioData(data, ok, no); });
  };
  const roll = () => {
    if (tape) tape.stop();
    tape = ctx.createBufferSource();
    Object.assign(tape, { buffer, loop: true, loopStart: START, loopEnd: START + LOOP });
    tape.connect(out);
    from = place.get(); began = ctx.currentTime;
    tape.start(0, START + from);
  };
  const load = async () => {
    get(button.dataset.stones).then((x) => { stones = x; }).catch(() => { /* the chameleon stays quiet */ });
    buffer = await get(button.dataset.src);
    roll();
  };
  let rise = 0.4; // quick on a new page, so the music seems to go on. Slower when the visitor turns it on
  const apply = async () => {
    if (want) {
      if (!ctx) { ctx = new Audio(); ctx.addEventListener('statechange', () => { if (ctx.state === 'running' && want && !on && !document.hidden) apply(); }); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); }
      await Promise.race([ctx.resume(), new Promise((r) => { setTimeout(r, 500); })]);
      try { if (ctx.state === 'running') await (loading ||= load()); } catch { loading = null; want = false; }
    }
    const now = want && ctx.state === 'running';
    if (now !== on) { on = now; show(); fade(on ? rise : 0.3); }
  };

  button.addEventListener('click', () => { want = !on; rise = 1; place.keep(); store.set('sound', want ? 'on' : 'off'); apply(); });
  // Chosen on an earlier page: try at once, or else with the first tap anywhere
  if (store.get('sound') === 'on') {
    want = true; apply();
    // A slow phone may need longer than apply() waits: 'statechange' above then starts the sound. Any touch counts, not only a click on something.
    const taps = ['pointerup', 'touchend', 'click', 'keydown'];
    const tap = (e) => { if (on || !want) taps.forEach((t) => removeEventListener(t, tap, true)); else if (!button.contains(e.target)) apply(); };
    taps.forEach((t) => addEventListener(t, tap, { capture: true, passive: true }));
  }
  document.addEventListener('leaving', () => { place.keep(); if (on) { on = false; fade(0.5); } });
  // Some browsers open the next page before this one has closed: its place is written down all the time, not only at the end
  setInterval(() => { if (on) place.keep(); }, 500);
  addEventListener('pagehide', place.keep);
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

  /* ---------- Each new colour of the chameleon strikes one of the six slabs of a dan da, the Vietnamese stone chimes ---------- */
  let last = 0, slab = 0;
  document.addEventListener('newcolour', () => {
    if (!on || films.size || !stones || ctx.currentTime - last < 0.12) return;
    last = ctx.currentTime; slab = (slab + 1 + Math.floor(Math.random() * 5)) % 6; // never the same one twice in a row
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = stones; g.gain.value = 0.42; s.connect(g).connect(ctx.destination);
    s.start(0, slab * 2 + 0.045, 1.9); // one slab every two seconds in the file
  });

  /* ---------- The button never covers the tabs of the rooms: it moves up over them ---------- */
  const tabs = [...document.querySelectorAll('.tabs')];
  const lift = () => {
    const bottom = innerHeight - parseFloat(getComputedStyle(button).bottom), top = bottom - button.offsetHeight; let up = 0;
    for (const t of tabs) { const r = [...t.children].at(-1).getBoundingClientRect(); if (r.width && r.top < bottom + 8 && r.bottom > top - 8) up = Math.max(up, bottom - r.top + 12); }
    button.style.translate = up ? `0 ${-Math.round(up)}px` : '';
  };
  if (tabs.length) { let due; const soon = () => { due ||= requestAnimationFrame(() => { due = 0; lift(); }); }; addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); soon(); }

  /* ---------- The hint on Home, after the chameleon's: an invitation, then a reward line. Then the chameleon says what it plays ---------- */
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
      hint.forEach((h) => h.classList.add('on', 'done')); timer = setTimeout(() => { off(); document.dispatchEvent(new CustomEvent('hintagain')); }, 2600);
    });
  }

  show(); button.hidden = false;
})();
