// The sound of the habitat: it loops for ever. Off until the visitor asks for it, silent while a film plays.
// On touch screens the page with the music stays open and shows the next pages in a frame over itself (the stage, below).
// Phone browsers silence every newly loaded page until it is touched, so the music would stop at each link.
(() => {
  const button = document.querySelector('.sound'), Audio = window.AudioContext || window.webkitAudioContext;
  const inside = (() => { try { return window.parent !== window && window.parent.habitat; } catch { return null; } })(); // this page is on the stage of another one
  if (inside) inside.arrived(!button); // a page without the button stays silent
  if (!button || !Audio) return;
  // The file is a little longer than LOOP and ends with its own start, so any LOOP seconds of it join without a gap.
  const LOOP = 96, START = 0.25, LEVEL = 0.67;
  if (!inside) (() => {
    const store = {
      get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
      set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* storage blocked: the choice lasts for this page */ } },
    };
    // On or off is remembered for the next visit as well
    const choice = {
      get: () => { try { return localStorage.getItem('sound') || store.get('sound'); } catch { return store.get('sound'); } },
      set: (v) => { store.set('sound', v); try { localStorage.setItem('sound', v); } catch { /* storage blocked */ } },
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
    let hush = false; // a page on the stage that wants silence
    const films = new Map(); // films playing right now, and the window each one is in
    const watchers = new Map(); // the buttons that show the state, one for each window

    const fade = (secs, to = on && !films.size && !hush ? LEVEL : 0) => {
      if (!out) return;
      const g = out.gain, t = ctx.currentTime, v = g.value;
      g.cancelScheduledValues(t); g.setValueAtTime(v, t);
      g.linearRampToValueAtTime(to, t + secs);
    };
    const show = () => watchers.forEach((f) => f());
    // Turned on, and the music is still on its way: the button already shows it, and another press calls it off
    const coming = () => want && !buffer && !!ctx && ctx.state === 'running';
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
      get(src.stones).then((x) => { stones = x; }).catch(() => { /* the chameleon stays quiet */ });
      buffer = await get(src.music);
      roll();
    };
    const src = { music: new URL(button.dataset.src, location).href, stones: new URL(button.dataset.stones, location).href };
    let rise = 0.4; // quick on a new page, so the music seems to go on. Slower when the visitor turns it on
    const apply = async () => {
      if (want) {
        if (!ctx) { ctx = new Audio(); ctx.addEventListener('statechange', () => { if (ctx.state === 'running' && want && !on && !document.hidden) apply(); }); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); }
        await Promise.race([ctx.resume(), new Promise((r) => { setTimeout(r, 500); })]);
        show();
        try { if (ctx.state === 'running') await (loading ||= load()); } catch { loading = null; want = false; }
        show();
      }
      const now = want && ctx.state === 'running';
      if (now !== on) { on = now; show(); fade(on ? rise : 0.3); }
    };

    const film = (who, playing, win) => { const had = films.size; if (playing) films.set(who, win); else films.delete(who); if (!had !== !films.size) fade(films.size ? 0.3 : 1); };
    let last = 0, slab = 0;
    const strike = () => {
      if (!on || films.size || hush || !stones || ctx.currentTime - last < 0.12) return;
      last = ctx.currentTime; slab = (slab + 1 + Math.floor(Math.random() * 5)) % 6; // never the same one twice in a row
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = stones; g.gain.value = 0.42; s.connect(g).connect(ctx.destination);
      s.start(0, slab * 2 + 0.045, 1.9); // one slab every two seconds in the file
    };
    // A message has been sent: two of the slabs, A then D, answer softly
    const thank = () => {
      if (!on || films.size || hush || !stones) return;
      [3, 5].forEach((which, i) => {
        const t = ctx.currentTime + 0.02 + i * 0.14, s = ctx.createBufferSource(), g = ctx.createGain();
        s.buffer = stones; s.connect(g).connect(ctx.destination);
        g.gain.setValueAtTime(0.3, t + 0.5); g.gain.linearRampToValueAtTime(0, t + 1.2);
        s.start(t, which * 2 + 0.045, 1.2);
      });
    };
    // Chosen earlier: try at once, or else with the first touch anywhere. A slow phone may need longer than apply() waits: 'statechange' then starts the sound.
    if (choice.get() === 'on') { want = true; apply(); }

    /* ---------- The stage: the next pages open over this one, so the music never stops ---------- */
    const root = document.documentElement, plain = (url) => url.pathname.replace(/\/(index(\.html)?|an-bui-portfolio\/?)$/, '/').replace(/\.html$/, ''), home = plain(location);
    let stage, sync;
    const tell = (name) => document.dispatchEvent(new CustomEvent(name));
    const open = (href) => {
      // Films on this page would go on playing under the stage
      document.querySelectorAll('video').forEach((v) => v.pause());
      document.querySelectorAll('.media.live iframe').forEach((f) => {
        f.contentWindow.postMessage(JSON.stringify(f.src.includes('youtube') ? { event: 'command', func: 'pauseVideo', args: [] } : { method: 'pause' }), new URL(f.src).origin);
        film(f, false);
      });
      stage = Object.assign(document.createElement('iframe'), { className: 'stage', title: 'An Bui', allow: 'autoplay; fullscreen; encrypted-media; picture-in-picture', allowFullscreen: true, src: href });
      document.body.append(stage);
      // The address, the title and the Back button follow the page on the stage
      sync = setInterval(() => {
        try {
          const at = stage.contentWindow.location.href;
          if (!history.state?.stage || !at.startsWith(location.origin)) return;
          if (at !== location.href) history.replaceState(history.state, '', at);
          document.title = stage.contentDocument.title;
        } catch { /* the page is still on its way */ }
      }, 250);
    };
    const title = document.title;
    const close = () => {
      clearInterval(sync); stage.remove(); stage = null; document.title = title;
      [...films].forEach(([who, win]) => { if (win !== window) film(who, false); });
      [...watchers.keys()].forEach((win) => { if (win !== window) watchers.delete(win); });
      root.classList.remove('shelved'); hush = false; fade(0.4); tell('unshelved');
    };
    addEventListener('popstate', (e) => {
      const here = plain(location) === home;
      if (stage && !e.state?.stage) { e.stopImmediatePropagation(); if (here) close(); else location.reload(); } else if (stage) e.stopImmediatePropagation(); else if (!here) { e.stopImmediatePropagation(); if (want && e.state?.stage) open(location.href); else location.reload(); }
    }, true);

    window.habitat = {
      get stays() { return !stage && want && matchMedia('(pointer: coarse)').matches; }, // the next page opens on the stage
      get want() { return want; }, get on() { return on; }, get lit() { return on || coming(); }, film, strike, thank, watchers, show,
      toggle: () => { want = !(on || coming()); rise = 1; place.keep(); choice.set(want ? 'on' : 'off'); apply(); show(); },
      wake: () => { if (want && !on) apply(); },
      // Follows a link with the music on. False: the page may open in the usual way.
      go: (href) => {
        if (!window.habitat.stays) return false;
        history.replaceState({ ...history.state, stage: 0 }, ''); history.pushState({ stage: 1 }, '', href);
        open(href); return true;
      },
      arrived: (silent) => { if (hush !== silent) { hush = silent; fade(silent ? 0.3 : 0.6); } setTimeout(() => { if (stage) { root.classList.add('shelved'); tell('shelved'); } }, 300); },
      left: (win) => { [...films].forEach(([who, w]) => { if (w === win) film(who, false); }); watchers.delete(win); },
    };
    document.addEventListener('leaving', () => { place.keep(); if (on) { on = false; fade(0.5); } });
    // Some browsers open the next page before this one has closed: its place is written down all the time, not only at the end
    setInterval(() => { if (on) place.keep(); }, 500);
    addEventListener('pagehide', place.keep);
    // Back to a page the browser had kept: it may have been left with another choice, or at another place in the loop
    addEventListener('pageshow', async (e) => {
      if (!e.persisted) return;
      on = false; show(); want = choice.get() === 'on';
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
  })();
  const habitat = inside || window.habitat;

  /* ---------- The button of this page ---------- */
  const show = () => {
    const { on, lit } = habitat;
    document.documentElement.classList.toggle('singing', on);
    button.setAttribute('aria-pressed', lit);
    button.title = lit ? 'Turn the sound off' : 'Turn the sound on';
  };
  habitat.watchers.set(window, show);
  if (inside) addEventListener('pagehide', () => inside.left(window));
  button.addEventListener('click', habitat.toggle);
  // The browser may have silenced the music until a touch: any touch counts, not only one on a button
  for (const kind of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(kind, (e) => { if (!button.contains(e.target)) habitat.wake(); }, { capture: true, passive: true });

  /* ---------- Films: the jungle steps back, and returns on pause or at the end ---------- */
  const film = (who, playing) => habitat.film(who, playing, window);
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
  document.addEventListener('newcolour', habitat.strike);
  document.addEventListener('sent', habitat.thank);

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
    document.addEventListener('hintover', () => { if (!habitat.want && !over) { clearTimeout(timer); timer = setTimeout(() => hint.forEach((h) => h.classList.add('on')), 700); } });
    addEventListener('scroll', () => { if (!over && scrollY > innerHeight * 0.15) { over = true; off(); } }, { passive: true });
    button.addEventListener('click', () => {
      off(); over = true;
      if (!habitat.want || scrollY > innerHeight * 0.5) return;
      document.querySelectorAll('.hero .hint:not(.sound-hint)').forEach((h) => h.classList.remove('on'));
      hint.forEach((h) => h.classList.add('on', 'done')); timer = setTimeout(() => { off(); document.dispatchEvent(new CustomEvent('hintagain')); }, 2600);
    });
  }

  show(); button.hidden = false;
})();
