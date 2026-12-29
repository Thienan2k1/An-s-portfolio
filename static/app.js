(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const curtain = $('.curtain');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const moves = !calm && window.gsap && window.ScrollTrigger;
  const G = window.gsap, ST = window.ScrollTrigger;
  let lenis;

  /* ---------- Menu ---------- */
  const menu = $('.menu'), burger = $('.burger');
  const setMenu = (open) => {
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
  $$('.menu-list a').forEach((a) => ['pointerenter', 'focus'].forEach((ev) => a.addEventListener(ev, () =>
    $$('.menu-art>div').forEach((d) => d.classList.toggle('on', d.dataset.i === a.dataset.i)))));

  /* ---------- Curtain between pages ---------- */
  const lift = () => {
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
      if (lenis) lenis.scrollTo(goal, { duration: 1.4 }); else goal.scrollIntoView();
      return;
    }
    if (!moves) return;
    e.preventDefault();
    curtain.style.animation = 'none'; curtain.style.visibility = 'visible';
    G.fromTo(curtain, { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: 'power4.inOut', onComplete: () => { location.href = a.href; } });
  });
  addEventListener('pageshow', (e) => { if (e.persisted) { setMenu(false); lift(); } });

  /* ---------- Videos and books load only when opened ---------- */
  $$('[data-embed]').forEach((el) => el.addEventListener('click', (e) => {
    if (el.classList.contains('live')) return;
    e.preventDefault();
    const url = new URL(el.dataset.embed);
    if (!url.host.includes('fliphtml5')) url.searchParams.set('autoplay', '1');
    const box = document.createElement('div');
    box.className = el.className + ' live';
    const f = Object.assign(document.createElement('iframe'), { src: url.href, title: el.dataset.title, allowFullscreen: true });
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    box.append(f); el.replaceWith(box); f.focus({ preventScroll: true });
  }));

  // The button in a project's hero scrolls to the first video or book and opens it too
  $$('.project-cta[href="#watch"]').forEach((a) => a.addEventListener('click', () => { const m = $('#watch .media:not(.live)'); if (m) m.click(); }));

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

  /* ---------- The logo takes the colours of whatever it sits on ---------- */
  const nav = $('.nav'), skins = $$('[data-skin], [data-adapt]');
  const camouflage = () => {
    const at = skins.find((s) => { const r = s.getBoundingClientRect(); return r.top <= 44 && r.bottom > 44; });
    if (!at) return;
    const cs = getComputedStyle(at.matches('[data-adapt]') ? $('.adapt-stage') : at);
    nav.style.setProperty('--l1', cs.getPropertyValue('--l1'));
    nav.style.setProperty('--l2', cs.getPropertyValue('--l2'));
    nav.style.setProperty('--burger', cs.getPropertyValue(at.matches('[data-adapt]') ? '--l1' : '--fg'));
  };
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; camouflage(); }); } };
  let lastY = scrollY;
  addEventListener('scroll', () => {
    queue();
    if (Math.abs(scrollY - lastY) > 8) { nav.classList.toggle('away', scrollY > lastY && scrollY > 200); lastY = scrollY; }
  }, { passive: true }); addEventListener('resize', queue); camouflage();

  if (!moves) { $$('.adapt-text').forEach((p) => { p.style.color = 'var(--cream)'; }); lift(); return; }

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
    if (t.closest('.habitat')) riseTitle(t, { scrollTrigger: { trigger: t.closest('.habitat'), start: 'top 55%' } });
    else riseTitle(t, { scrollTrigger: { trigger: t, start: 'top 82%' } });
  });

  // Hero objects fly in, then drift with the pointer and the scroll
  const floats = $$('.float');
  if (floats.length) {
    intro.from(floats, { yPercent: 130, rotate: (i) => (i % 2 ? 50 : -50), opacity: 0, duration: 1.3, stagger: 0.08, ease: 'expo.out' }, 0.1);
    intro.from('.hero-cham', { scale: 0, rotate: -120, duration: 1.1, ease: 'back.out(1.5)' }, 0);
    floats.forEach((f, i) => {
      const d = +f.dataset.depth;
      G.to(f, { y: () => -innerHeight * 0.55 * d, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      G.to(f.firstElementChild, { y: 14 + 8 * d, rotate: i % 2 ? 4 : -4, duration: 2.4 + i * 0.35, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    });
    $('.hero').addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const x = e.clientX / innerWidth - 0.5;
      floats.forEach((f) => G.to(f, { x: x * -60 * f.dataset.depth, duration: 1, overwrite: 'auto' }));
    });
  }
  $$('.project-art, .field-art, .about-art').forEach((a) => {
    intro.from(a.firstElementChild, { yPercent: 40, rotate: a.matches('.about-art') ? 0 : 14, opacity: 0, duration: 1.1, ease: 'expo.out' }, 0.15);
    if (innerWidth > 820) G.to(a, { yPercent: a.matches('.about-art') ? 0 : -14, scale: 1.08, ease: 'none', scrollTrigger: { trigger: a.parentElement, start: 'top top', end: 'bottom top', scrub: true } });
  });

  // The chameleon looks at the pointer
  const eyes = $$('[data-eye] .cham-eye').map((eye) => ({ eye, x: G.quickTo(eye, 'x', { duration: 0.4 }), y: G.quickTo(eye, 'y', { duration: 0.4 }) }));
  addEventListener('pointermove', (e) => eyes.forEach(({ eye, x, y }) => {
    const r = eye.ownerSVGElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || !r.width) return;
    const a = Math.atan2(e.clientY - (r.top + r.height * 0.3), e.clientX - (r.left + r.width * 0.32));
    x(Math.cos(a) * 26); y(Math.sin(a) * 26);
  }), { passive: true });

  // One scroll, four skins
  const adapt = $('[data-adapt]');
  if (adapt) {
    const stage = $('.adapt-stage'), v = (n) => getComputedStyle(root).getPropertyValue(n).trim();
    const words = $$('.adapt-text .w');
    G.set(words, { opacity: 0.16 });
    const tl = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: adapt, start: 'top top', end: 'bottom bottom', scrub: 0.4, onUpdate: queue } });
    [['.b1', '--wine', '--coral', '--wine'], ['.b2', '--butter', '--coral', '--butter'], ['.b3', '--coral', '--wine', '--wine']].forEach(([bg, l1, l2, say], i) => {
      const at = i * 1.1 + 0.35;
      tl.fromTo(bg, { clipPath: 'circle(0% at 50% 40%)' }, { clipPath: 'circle(125% at 50% 40%)', duration: 0.8, ease: 'power1.in' }, at);
      tl.to(stage, { '--l1': v(l1), '--l2': v(l2), duration: 0.3 }, at + 0.12);
      tl.to(stage, { '--say': v(say), duration: 0.2 }, at + 0.42);
      tl.to('.adapt-cham', { rotate: [-10, 8, 0][i], scale: [1.08, 0.96, 1.05][i], duration: 0.8 }, at);
    });
    tl.to(words, { opacity: 1, duration: 0.3, stagger: 3 / words.length }, 0.1);
  }

  // Text that fills in word by word
  $$('[data-fill]').forEach((p) => G.fromTo($$('.w', p), { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 55%', scrub: true } }));

  // Sideways walk through the habitat
  const mm = G.matchMedia();
  mm.add('(min-width: 821px)', () => {
    const track = $('.habitat-track');
    if (!track) return;
    const dist = () => track.scrollWidth - innerWidth;
    const walk = G.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '[data-habitat]', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true } });
    $$('.card-cut', track).forEach((c) => G.fromTo(c, { rotate: 10, y: 50 }, { rotate: -4, y: -14, ease: 'none', scrollTrigger: { trigger: c.parentElement, containerAnimation: walk, start: 'left right', end: 'right left', scrub: true } }));
    // Tabbing to an off-screen card scrolls the page to it
    const onFocus = (e) => {
      const st = walk.scrollTrigger, card = e.target.closest('.card');
      if (!card || !card.matches(':focus-visible')) return;
      $('.habitat').scrollLeft = 0;
      const y = st.start + Math.min(dist(), Math.max(0, card.offsetLeft - (innerWidth - card.offsetWidth) / 2));
      if (lenis) lenis.scrollTo(y); else scrollTo(0, y);
    };
    track.addEventListener('focusin', onFocus);
    return () => track.removeEventListener('focusin', onFocus);
  });

  // Marquees slide with the scroll
  $$('[data-marquee] p').forEach((p) => G.fromTo(p, { x: () => innerWidth * 0.35 }, { x: () => -p.scrollWidth * 0.5, ease: 'none', scrollTrigger: { trigger: p.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.5, invalidateOnRefresh: true } }));

  // Pictures and cards settle in
  $$('.work .card, .shot, .media, .facts>div, .rows li, .parts figure, .teaser-art, .footer-cham').forEach((el) =>
    G.from(el, { y: 90, rotate: el.matches('.card') ? 10 : 0, opacity: 0, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 92%' } }));
  $$('.more-track').forEach((t) => G.from($$('.card', t), { x: 260, rotate: 16, stagger: 0.07, duration: 1.1, ease: 'expo.out', clearProps: 'transform', scrollTrigger: { trigger: t, start: 'top 85%' } }));

  // Every image has a width and height, so nothing shifts when it loads and the pin never needs re-measuring.

  // Show the page once the fonts are in, after a short look at the chameleon
  let first = true;
  try { first = !sessionStorage.seen; sessionStorage.seen = 1; } catch { /* storage blocked */ }
  const wait = new Promise((r) => setTimeout(r, first ? 1100 : 250));
  Promise.race([Promise.all([document.fonts.ready, wait]), new Promise((r) => setTimeout(r, 3500))]).then(() => {
    ST.refresh();
    if (location.hash) { const g = document.getElementById(location.hash.slice(1)); if (g) scrollTo(0, g.getBoundingClientRect().top + scrollY); }
    lift(); if (intro) intro.play(0.001).delay(0.35);
  });
})();
