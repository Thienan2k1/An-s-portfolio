(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const curtain = $('.curtain');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const moves = !calm && window.gsap && window.ScrollTrigger;
  const G = window.gsap, ST = window.ScrollTrigger;
  let lenis;

  const topOf = (el) => el.getBoundingClientRect().top + scrollY;

  /* ---------- Menu ---------- */
  const menu = $('.menu'), burger = $('.burger');
  const items = $$('.menu-list a'), own = items.find((a) => a.hasAttribute('aria-current')), ownKind = own && own.getAttribute('aria-current');
  const showArt = (a) => $$('.menu-art>div').forEach((d) => d.classList.toggle('on', d.dataset.i === (a ? a.dataset.i : '0')));
  // The menu marks where you are: this page's item, or Contact once the footer fills most of the screen.
  const markHere = () => {
    const low = $('#contact').getBoundingClientRect().top < innerHeight * 0.4;
    const here = low ? items.find((a) => a.getAttribute('href') === '#contact') : own;
    items.forEach((a) => (a === here ? a.setAttribute('aria-current', low ? 'location' : ownKind) : a.removeAttribute('aria-current')));
    showArt(here);
  };
  const setMenu = (open) => {
    if (open) markHere();
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    menu.inert = !open;
    $('main').inert = $('footer').inert = open;
    if (lenis) lenis[open ? 'stop' : 'start']();
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
  items.forEach((a) => ['pointerenter', 'focus'].forEach((ev) => a.addEventListener(ev, () => showArt(a))));
  $('.menu-list ul').addEventListener('pointerleave', () => showArt(items.find((a) => a.hasAttribute('aria-current'))));

  /* ---------- Curtain between pages ---------- */
  const lift = () => {
    invite();
    if (!moves) { curtain.style.display = 'none'; return; }
    G.to(curtain, { yPercent: -100, duration: 0.8, ease: 'power4.inOut', onComplete: () => { curtain.style.visibility = 'hidden'; } });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
    const url = new URL(a.href);
    if (url.origin !== location.origin || !/^https?:|^file:/.test(url.protocol)) return;
    if (url.pathname === location.pathname) {
      const goal = url.hash ? document.getElementById(url.hash.slice(1)) : document.body;
      if (!goal) return;
      e.preventDefault(); setMenu(false);
      if (url.hash) history.pushState(null, '', url.hash);
      const y = topOf(goal);
      if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
      return;
    }
    if (!moves) return;
    e.preventDefault();
    document.dispatchEvent(new CustomEvent('leaving')); // sound.js fades out behind the curtain
    curtain.style.animation = 'none'; curtain.style.visibility = 'visible';
    G.fromTo(curtain, { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: 'power4.inOut', onComplete: () => { location.href = a.href; } });
  });
  addEventListener('pageshow', (e) => { if (e.persisted) { setMenu(false); lift(); } });

  /* ---------- Videos and books load only when opened ---------- */
  $$('[data-embed]').forEach((el) => el.addEventListener('click', (e) => {
    if (el.classList.contains('live')) return;
    e.preventDefault();
    const url = new URL(el.dataset.embed);
    const film = !url.host.includes('fliphtml5');
    if (film) url.searchParams.set('autoplay', '1');
    if (url.host.includes('youtube')) { url.searchParams.set('enablejsapi', '1'); url.searchParams.set('origin', location.origin); }
    const box = document.createElement('div');
    box.className = el.className + ' live';
    const f = Object.assign(document.createElement('iframe'), { src: url.href, title: el.dataset.title, allowFullscreen: true });
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    box.append(f); el.replaceWith(box); f.focus({ preventScroll: true });
    if (film) document.dispatchEvent(new CustomEvent('film', { detail: f })); // sound.js turns the jungle down
  }));

  // The button in a project's hero scrolls to the first video or book and opens it too
  $$('.project-cta[href="#watch"]').forEach((a) => a.addEventListener('click', () => {
    const m = $('#watch .media:not(.live)'), v = $('#watch video');
    if (m) m.click(); else if (v) v.play().catch(() => { /* the person can press play */ });
  }));
  if (innerWidth <= 820) $$('video[data-phone]').forEach((v) => { v.src = v.dataset.phone; v.poster = v.dataset.phonePoster; });

  /* ---------- Other sites in a window: a tap lets them scroll, leaving gives the scroll back to this page ---------- */
  $$('[data-site]').forEach((el) => {
    const go = $('.site-go', el), view = $('iframe, .site-page', el);
    const set = (on) => { el.classList.toggle('on', on); view.tabIndex = on ? 0 : -1; };
    go.addEventListener('click', () => { set(true); el.classList.add('opened'); view.focus({ preventScroll: true }); });
    // Not pointerleave: that also fires when the pointer moves into another site's frame
    document.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && !el.contains(e.target)) set(false); });
    new IntersectionObserver(([x]) => {
      if (!x.isIntersecting) set(false);
      const v = $('[data-loop]', el);
      if (v && !calm) { if (x.isIntersecting) v.play().catch(() => {}); else v.pause(); }
    }).observe(el);
  });

  /* ---------- The folder on Home: a tab swaps what is inside, and the page stays where it is ---------- */
  const folderTabs = $$('.rooms .tab'), rooms = $$('.room');
  let room = -1, settle = () => {};
  // Like the chameleon: the new colour spreads out of the pressed tab, and what is inside follows a little from that side
  const spread = (from, to) => {
    settle();
    const el = rooms[to], old = rooms[from], tab = folderTabs[to].getBoundingClientRect(), box = el.getBoundingClientRect();
    const x = tab.left + tab.width / 2 - box.left, far = Math.hypot(Math.max(x, box.width - x), box.height);
    const side = Math.sign(to - from) * (innerWidth > 820 ? 40 : 24);
    old.classList.add('leaving');
    const runs = [el.animate({ clipPath: [`circle(0px at ${x}px 0px)`, `circle(${far}px at ${x}px 0px)`] }, { duration: 600, easing: 'cubic-bezier(.3,.3,.2,1)' })];
    [$('.room-head', el), $('.room-cards', el)].forEach((c, i) => runs.push(c.animate({ translate: [`${side}px 0`, '0 0'] }, { duration: 540, delay: i * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })));
    settle = () => { settle = () => {}; old.classList.remove('leaving'); runs.forEach((a) => a.cancel()); };
    const mine = settle;
    Promise.all(runs.map((a) => a.finished)).then(() => { if (settle === mine) mine(); }, () => {});
  };
  const openRoom = (n) => {
    const from = room;
    if (n === from) return;
    room = n;
    rooms.forEach((r, i) => r.classList.toggle('open', i === n));
    folderTabs.forEach((t, i) => {
      t.classList.toggle('open', i === n); t.classList.toggle('shut', i !== n);
      t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1;
    });
    if (from >= 0 && !calm) spread(from, n);
  };
  if (rooms.length) {
    $('.rooms .tabs').setAttribute('role', 'tablist');
    folderTabs.forEach((t, i) => {
      t.id = `tab-${i + 1}`; t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', rooms[i].id);
      rooms[i].setAttribute('role', 'tabpanel'); rooms[i].setAttribute('aria-labelledby', t.id);
      // The address remembers the room, so Back from a project returns to it
      t.addEventListener('click', (e) => { e.preventDefault(); openRoom(i); history.replaceState(null, '', t.hash); });
      t.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (e.key === ' ') { e.preventDefault(); openRoom(i); }
        if (!step) return;
        const n = (i + step + rooms.length) % rooms.length;
        e.preventDefault(); openRoom(n); folderTabs[n].focus();
      });
    });
    openRoom(Math.max(0, rooms.findIndex((r) => `#${r.id}` === location.hash)));
  }

  /* ---------- Drag to scroll ---------- */
  $$('[data-drag]').forEach((el) => {
    let from = null, start = 0, moved = false;
    el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && !e.button) { from = e.clientX; start = el.scrollLeft; moved = false; } });
    addEventListener('pointermove', (e) => {
      if (from === null) return;
      if (Math.abs(e.clientX - from) > 6) { moved = true; el.classList.add('dragging'); }
      if (moved) el.scrollLeft = start - (e.clientX - from);
    });
    addEventListener('pointerup', () => { from = null; el.classList.remove('dragging'); });
    el.addEventListener('dragstart', (e) => e.preventDefault());
    el.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });

  /* ---------- The coloured lines melt away around the words ---------- */
  // Every text of a section becomes a box; the lines are gone on every box and come back slowly with the distance to it.
  const LOUD = ':is(.skin-violet,.skin-cobalt,.skin-ink)';
  const bands = $$(`:is(.hero,.field-hero,.project-hero,.fill,.why,.abilities,.works,.story,.more,.others,.footer)${LOUD}`);
  const WORDS = '.title .line,.title .label,.lede,.hint,.award,.intro,.byline,.project-kind,.project-desc,.copytext,.facts,figcaption,.row-name,.row-count,.work-text,.footer-grid ul,.copy,.btn,.cham';
  const place = (el, box) => { // where it rests in the section, whatever the entrance animations are doing
    if (el.matches('.cham')) {
      const c = el.getBoundingClientRect(), s = box.getBoundingClientRect(), w = el.clientWidth, h = el.clientHeight;
      return [(c.left + c.right) / 2 - s.left - w / 2, (c.top + c.bottom) / 2 - s.top - h / 2, w, h];
    }
    let x = 0, y = 0;
    for (let e = el; e && e !== box; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    const r = document.createRange(); r.selectNodeContents(el);
    const w = Math.min(el.offsetWidth, r.getBoundingClientRect().width + 4), free = el.offsetWidth - w; // the words, not the empty end of the row
    return [x + (getComputedStyle(el).textAlign === 'center' ? free / 2 : 0), y, w, el.offsetHeight];
  };
  const melt = () => {
    bands.forEach((box) => {
      const W = box.offsetWidth, H = box.offsetHeight, home = box.matches('.home .hero'), reach = Math.max(90, Math.min(360, W * 0.21)), clear = reach * (home ? 0.3 : 0.08);
      const boxes = $$(WORDS, box).filter((e) => e.closest('[class*="skin-"]') === box && (e.offsetWidth || e.clientWidth)).map((e) => place(e, box));
      if (innerWidth < 1024 && box.offsetTop < 40 && box === $('[data-skin]')) boxes.push([$('.nav-logo').offsetLeft, 16, 60, 60]); // the logo on top of the first section
      const step = 8, w = Math.ceil(W / step), h = Math.ceil(H / step); // a small picture is enough, it is all blur
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d'), pic = ctx.createImageData(w, h);
      for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
        let left = 1;
        const px = (x + 0.5) * step, py = (y + 0.5) * step;
        for (const [bx, by, bw, bh] of boxes) {
          const t = (Math.hypot(Math.max(0, bx - px, px - bx - bw), Math.max(0, by - py, py - by - bh)) - clear) / reach;
          if (t <= 0) { left = 0; break; }
          if (t < 1) left *= t * t * (3 - 2 * t);
        }
        pic.data[i] = 255 * left;
      }
      ctx.putImageData(pic, 0, 0);
      box.style.setProperty('--calm', `url(${c.toDataURL()})`);
    });
    root.classList.add('melted');
  };
  let meltTimer;
  const meltSoon = () => { clearTimeout(meltTimer); meltTimer = setTimeout(melt, 150); };
  melt(); document.fonts.ready.then(melt);
  if (window.ResizeObserver) { const watch = new ResizeObserver(meltSoon); bands.forEach((b) => watch.observe(b)); } else addEventListener('resize', meltSoon);

  /* ---------- The logo takes the colours of whatever it sits on ---------- */
  const nav = $('.nav'), skins = $$('[data-skin]');
  const wide = matchMedia('(min-width: 1024px)'), links = $$('.links a'), ownLink = links.find((a) => a.hasAttribute('aria-current')), ownLinkKind = ownLink && ownLink.getAttribute('aria-current');
  wide.addEventListener('change', () => { setMenu(false); camouflage(); });
  const markLinks = () => {
    const low = $('#contact').getBoundingClientRect().top < innerHeight * 0.4, here = low ? links.at(-1) : ownLink;
    links.forEach((a) => { if (a !== here) a.removeAttribute('aria-current'); else if (!a.hasAttribute('aria-current')) a.setAttribute('aria-current', low ? 'location' : ownLinkKind); });
  };
  const camouflage = () => {
    const under = skins.filter((s) => { const r = s.getBoundingClientRect(); return r.top <= 44 && r.bottom > 44; }), at = under[0];
    nav.classList.toggle('band', scrollY > 24);
    if (!at) return;
    const cs = getComputedStyle(at);
    nav.style.setProperty('--loud', cs.getPropertyValue('--loud')); // the logo, on the left
    nav.style.setProperty('--navbg', cs.getPropertyValue('--bg'));
    const right = getComputedStyle(under.at(-1)); // differs only where two moods stand side by side
    nav.style.setProperty('--navbg2', right.getPropertyValue('--bg')); 
    nav.classList.toggle('soft', +right.getPropertyValue('--loud') < 0.5); // the menu label or the links, on the right
    for (const v of ['--fg', '--lb', '--lf']) nav.style.setProperty(v, right.getPropertyValue(v));
    if (wide.matches) markLinks();
  };
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; camouflage(); }); } };
  let lastY = scrollY;
  addEventListener('scroll', () => {
    queue();
    if (Math.abs(scrollY - lastY) > 8) { nav.classList.toggle('away', scrollY > lastY && scrollY > 200); lastY = scrollY; }
  }, { passive: true }); addEventListener('resize', queue); camouflage();
  if (location.hash) nav.classList.add('away'); // a direct link to a room: the bar must not cover its tabs

  // Every chameleon changes colour each time the pointer or a finger lands on it, or its button is pressed.
  // Turning the hues keeps the 3D finish and the brightness. The steps skip hues too close to the background, and olive and muddy greens on soft ones.
  // The hint fades in on every page load, about a second after the opening curtain has gone. The first change turns it into its reward line.
  // Some phones claim to have a mouse, so phones and tablets are also recognised by name and always read "Tap me".
  const ua = navigator.userAgent;
  if (navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) root.classList.add('handheld');
  const hints = $$('.hint:not(.sound-hint)');
  let used = false, hintTimer;
  const pass = () => { hints.forEach((h) => h.classList.remove('on')); document.dispatchEvent(new CustomEvent('hintover')); };
  const invite = (wait = moves ? 1800 : 1000) => {
    used = false; clearTimeout(hintTimer);
    hints.forEach((h) => h.classList.remove('on', 'done'));
    hintTimer = setTimeout(() => {
      hints.forEach((h) => h.classList.add('on'));
      if ($('.sound-hint') && !root.classList.contains('singing')) hintTimer = setTimeout(pass, 5500); // on Home the sound's hint comes next: one line at a time
    }, wait);
  };
  document.addEventListener('hintagain', () => invite(500)); // the sound has just been turned on: the chameleon plays now
  const learned = () => {
    if (used) return;
    used = true; clearTimeout(hintTimer);
    document.dispatchEvent(new CustomEvent('hintback'));
    hints.forEach((h) => h.classList.add('on', 'done'));
    hintTimer = setTimeout(pass, 3400);
  };
  $$('.cham').forEach((c) => {
    let i = 0;
    const next = () => {
      const steps = +getComputedStyle(c).getPropertyValue('--loud') > 0.5 ? [0, 80, 160, 320] : [0, 280, 320];
      i++; c.style.setProperty('--hue', `${Math.floor(i / steps.length) * 360 + steps[i % steps.length]}deg`);
      if (!c.closest('.curtain')) { learned(); document.dispatchEvent(new CustomEvent('newcolour')); }
    };
    const button = c.closest('button');
    c.addEventListener('pointerenter', (e) => { if (!button || e.pointerType === 'mouse') next(); });
    if (button) button.addEventListener('click', next);
  });

  if (!moves) { lift(); return; }

  /* ---------- Motion ---------- */
  G.registerPlugin(ST);
  if (window.Lenis && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    lenis = new Lenis({ lerp: 0.11 });
    lenis.on('scroll', ST.update);
    G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0);
  }

  // Letters, for the rising titles
  const split = (el) => {
    const text = el.textContent;
    el.setAttribute('aria-label', text); el.setAttribute('role', 'text');
    el.innerHTML = '';
    text.split(' ').forEach((w, i) => {
      if (i) el.append(' ');
      const wd = document.createElement('span'); wd.className = 'wd'; wd.ariaHidden = 'true';
      for (const c of w) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; wd.append(s); }
      el.append(wd);
    });
    return $$('.ch', el);
  };
  const riseTitle = (t, opts) => {
    const tl = G.timeline(opts);
    $$('.line, .label', t).forEach((part, i) => {
      if (part.classList.contains('label')) {
        tl.fromTo(part, { clipPath: 'polygon(0 -10%,0 -10%,0 110%,0 110%)' }, { clipPath: 'polygon(0 -10%,100% -10%,100% 110%,0 110%)', duration: 0.8, ease: 'power4.inOut', clearProps: 'clipPath' }, i * 0.16);
      } else {
        tl.from(split(part), { yPercent: 70, rotate: 9, opacity: 0, duration: 0.7, stagger: 0.022, ease: 'back.out(1.6)' }, i * 0.16);
      }
    });
    return tl;
  };

  const heroTitle = $('main>section:first-child .title');
  const intro = heroTitle && riseTitle(heroTitle, { paused: true });
  $$('.title').filter((t) => t !== heroTitle).forEach((t) => {
    G.from(t, { y: 36, opacity: 0, duration: 0.8, ease: 'power2.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: t, start: 'top 88%' } });
  });

  if ($('.hero-cham')) intro.from('.hero-cham', { scale: 0.7, opacity: 0, duration: 0.9, ease: 'power2.out', clearProps: 'transform,opacity' }, 0);
  $$('.project-art, .field-art, .about-art').forEach((a) => {
    intro.from(a.firstElementChild, { yPercent: 40, rotate: 14, opacity: 0, duration: 1.1, ease: 'expo.out' }, 0.15);
    if (innerWidth > 820) G.to(a, { yPercent: -14, scale: 1.08, ease: 'none', scrollTrigger: { trigger: a.parentElement, start: 'top top', end: 'bottom top', scrub: true } });
  });

  // The chameleon looks at the pointer
  const eyes = $$('[data-eye] .cham-eye').map((eye) => ({ eye, x: G.quickTo(eye, 'x', { duration: 0.4 }), y: G.quickTo(eye, 'y', { duration: 0.4 }) }));
  addEventListener('pointermove', (e) => eyes.forEach(({ eye, x, y }) => {
    const r = eye.ownerSVGElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || !r.width) return;
    const a = Math.atan2(e.clientY - (r.top + r.height * 0.3), e.clientX - (r.left + r.width * 0.375));
    x(Math.cos(a) * 14); y(Math.sin(a) * 14);
  }), { passive: true });

  // Text that fills in word by word
  $$('[data-fill]').forEach((p) => G.fromTo($$('.w', p), { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 55%', scrub: true } }));

  // Marquees slide with the scroll
  $$('[data-marquee] p').forEach((p) => G.fromTo(p, { x: () => innerWidth * 0.35 }, { x: () => -p.scrollWidth * 0.5, ease: 'none', scrollTrigger: { trigger: p.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.5, invalidateOnRefresh: true } }));

  // Pictures and cards settle in
  $$('.work .card, .shot, .media, .film, .site, .facts>div, .parts figure, .teaser-art, .footer-cham').forEach((el) =>
    G.from(el, { y: 36, opacity: 0, duration: 0.8, ease: 'power2.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 92%' } }));
  $$('.more-track').forEach((t) => G.from($$('.card', t), { x: 80, stagger: 0.05, duration: 0.8, ease: 'power2.out', clearProps: 'transform', scrollTrigger: { trigger: t, start: 'top 85%' } }));

  // Every image has a width and height, so nothing shifts when it loads and the pin never needs re-measuring.

  // Show the page once the fonts are in, after a short look at the chameleon
  let first = true;
  try { first = !sessionStorage.seen; sessionStorage.seen = 1; } catch { /* storage blocked */ }
  const wait = new Promise((r) => setTimeout(r, first ? 1100 : 250));
  Promise.race([Promise.all([document.fonts.ready, wait]), new Promise((r) => setTimeout(r, 3500))]).then(() => {
    ST.refresh();
    if (location.hash) { const g = document.getElementById(location.hash.slice(1)); if (g) scrollTo(0, topOf(g.closest('.rooms') || g)); }
    lift(); if (intro) intro.play(0.001).delay(0.35);
  });
})();
