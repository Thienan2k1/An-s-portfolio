(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const curtain = $('.curtain');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const moves = !calm && window.gsap && window.ScrollTrigger;
  const G = window.gsap, ST = window.ScrollTrigger;
  let lenis;
  const store = { // storage can be blocked: then a choice lasts for this page only
    get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch { /* blocked */ } },
  };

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
  // Stripes lead, violet follows, stripes trail: one sheet that moves once
  const sheet = $('.sheet'), covers = ['translateY(calc(100% + 26svh))', 'none'], clears = ['none', 'translateY(calc(-100% - 26svh))'];
  let covering = false; // a tap while the curtain still lifts must not hide it once it is down again
  const lift = () => {
    covering = false; invite();
    if (!moves) { curtain.style.display = 'none'; return; }
    sheet.animate({ transform: clears }, { duration: 420, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'both' }).finished.then(() => { if (!covering) curtain.style.visibility = 'hidden'; });
  };
  // Goes to a part of this page, and takes the keyboard along
  const goTo = (goal, y = topOf(goal), secs = 1.1) => {
    if (lenis) lenis.scrollTo(y, { duration: secs }); else scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
    if (goal === document.body) return;
    if (!goal.matches('a,button,input,textarea,[tabindex]')) goal.tabIndex = -1;
    goal.focus({ preventScroll: true });
  };
  const pathOf = (url) => url.pathname.replace(/\/(index(\.html)?|an-bui-portfolio\/?)$/, '/').replace(/\.html$/, '');
  // Contact opens on the form, whole, just under the heading
  const landing = (goal) => { const f = goal.id === 'contact' && $('.note:not([hidden])'); return f ? topOf(f) - 40 : topOf(goal) - (parseFloat(getComputedStyle(goal).scrollMarginTop) || 0); };
  // With the music on, a phone opens the page over the one that plays (sound.js). A page shown that way leaves it once the music is off.
  const travel = (href) => {
    const over = (() => { try { return window.parent !== window && window.parent.habitat; } catch { return null; } })();
    if (over) window.parent.document.querySelector('.curtain')?.style.setProperty('--h-loud', getComputedStyle(curtain).getPropertyValue('--h-loud')); // the curtain behind the stage has the same chameleon
    if (over && !over.want) window.parent.location.href = href; else if (over || !window.habitat?.go(href)) location.href = href;
  };
  const stays = () => { try { return window.parent !== window && window.parent.habitat?.want; } catch { return false; } };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
    const url = new URL(a.href);
    if (url.origin !== location.origin || !/^https?:|^file:/.test(url.protocol)) return;
    if (pathOf(url) === pathOf(location)) {
      const goal = url.hash ? document.getElementById(url.hash.slice(1)) : document.body;
      if (!goal) return;
      e.preventDefault(); setMenu(false);
      if (url.hash) history.pushState(null, '', url.hash);
      goTo(goal, goal === document.body ? 0 : landing(goal));
      return;
    }
    e.preventDefault();
    if (!moves) { travel(a.href); return; }
    if (!stays() && !window.habitat?.stays) document.dispatchEvent(new CustomEvent('leaving')); // sound.js fades out behind the curtain
    // The curtain already wears the colours of the project behind it
    const { camo, hue } = $(`.card[data-slug="${pathOf(url).slice(1)}"]`)?.dataset || {};
    if (camo) camo.split(' ').forEach((c, i) => curtain.style.setProperty(`--l${i + 1}`, c));
    if (hue) curtain.style.setProperty('--h-loud', `${hue}deg`); // and its chameleon turns to the skin of the project
    covering = true; curtain.style.animation = 'none'; curtain.style.visibility = 'visible';
    sheet.animate({ transform: covers }, { duration: 340, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'both' }).finished.then(() => travel(a.href));
  });
  addEventListener('pageshow', (e) => { if (e.persisted) { setMenu(false); lift(); } });
  document.addEventListener('shelved', () => {
    if (G) G.ticker.sleep();
    if (moves) { covering = true; curtain.style.animation = 'none'; curtain.style.visibility = 'visible'; sheet.animate({ transform: ['none', 'none'] }, { duration: 1, fill: 'both' }); }
  });
  document.addEventListener('unshelved', () => { if (G) G.ticker.wake(); setMenu(false); curtain.style.display = ''; lift(); });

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
    if (box.matches('.upright') && innerWidth <= 820) { const r = box.getBoundingClientRect(); goTo(box, r.top + scrollY - Math.max(0, (innerHeight - r.height) / 2), 0.6); } // it has grown: the whole of it on the screen
    if (film) document.dispatchEvent(new CustomEvent('film', { detail: f })); // sound.js turns the jungle down
  }));

  // A book in a lead has its button beside it
  $$('[data-opens]').forEach((b) => b.addEventListener('click', () => $('.media', b.closest('.lead')).click()));

  // The button in a project's hero scrolls to the first video or book and opens it too
  $$('.project-cta[href="#watch"]').forEach((a) => a.addEventListener('click', () => {
    const m = $('#watch .media:not(.live)'), v = $('#watch video');
    if (m) m.click(); else if (v) v.play().catch(() => { /* the person can press play */ });
  }));
  // A still of the film plays it from that second
  $$('.moments [data-at]').forEach((b) => b.addEventListener('click', () => {
    const v = $('.film video'), at = +b.dataset.at, once = { once: true };
    const from = () => {
      const s = v.seekable;
      if (s.length && s.end(s.length - 1) >= at) { v.currentTime = at; return; }
      // The server only sends the film from its start: take it whole, then jump
      v.pause();
      fetch(v.currentSrc).then((r) => r.blob()).then((film) => {
        v.addEventListener('loadedmetadata', () => { v.currentTime = at; v.play().catch(() => {}); }, once);
        v.src = URL.createObjectURL(film);
      }).catch(() => v.play());
    };
    if (v.readyState) from(); else { v.addEventListener('loadedmetadata', from, once); v.preload = 'auto'; }
    const r = v.getBoundingClientRect();
    goTo(v, r.top + scrollY - Math.max(20, (innerHeight - r.height) / 2), 0.8);
    v.play().catch(() => { /* the person can press play */ });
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


  /* ---------- A film on the page: one big button until it plays ---------- */
  $$('.film').forEach((box) => {
    const v = $('video', box), go = $('.film-go', box);
    go.hidden = false; v.controls = false; // the player's own bar comes with the film
    v.addEventListener('play', () => { v.controls = true; }, { once: true });
    go.addEventListener('click', () => { v.play().catch(() => {}); v.focus({ preventScroll: true }); });
    v.addEventListener('play', () => { go.hidden = true; });
    v.addEventListener('ended', () => { go.hidden = false; });
  });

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
  const bands = $$(`:is(.hero,.field-hero,.project-hero,.fill,.why,.works,.story,.next,.others,.footer)${LOUD}`);
  const WORDS = '.title .line,.title .label,.lede,.sell,.hint,.bill,.ask-q,.open-to,.intro,.byline,.made,.project-kind,.project-desc,.copytext,.strip>div,.credits>div,.notes dt,.notes dd,.pull,.proof-text>p,.lead-text p,figcaption,.steps h3,.steps p,.work-text,.others>p,.next-end p,.footer-grid ul,.copy,.btn,.cham';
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
  const shapes = new Map(); // the shape each section wears: it is drawn again only when a word has moved
  const sheets = new Map(), moving = new Map(); // the same shape as a picture, and the moving lines that wear it
  const melt = () => {
    bands.forEach((box) => {
      const W = box.offsetWidth, H = box.offsetHeight, home = box.matches('.home .hero'), reach = Math.max(90, Math.min(360, W * 0.21)), clear = reach * (home ? 0.3 : 0.08);
      if (!W || !H) return; // hidden while another page plays over this one
      const boxes = $$(WORDS, box).filter((e) => e.closest('[class*="skin-"]') === box && (e.offsetWidth || e.clientWidth)).map((e) => place(e, box));
      if (innerWidth < 1024 && box.offsetTop < 40 && box === $('[data-skin]')) boxes.push([$('.nav-logo').offsetLeft, 16, 60, 60]); // the logo on top of the first section
      if (innerWidth <= 820 && box.matches('.why')) { const c = $('.why-art .cham', box), [x, y, w, h] = place(c, box); box.style.setProperty('--lift', `${Math.round(y + h / 2 - 562)}px`); boxes.push([x, y, w, H - y], [W / 2 - 20, 0, 40, 40]); } // the lines keep to the two sides: none passes under the chameleon or over the title. One bunch lies 562 px down the drawing: it is lifted to the middle of the chameleon
      // A line never ends on a ruler edge: it fades out under the bar and under the wave of the footer
      const from = innerWidth > 820 && box === $('[data-skin]') && box.offsetTop < 40 ? 64 : box.matches('.footer') ? 0 : -1;
      const low = innerWidth <= 820 && box.matches('.footer'); // on a phone the lines of the footer stay above its form
      const shape = [W, H, from, low, ...boxes].join();
      if (shapes.get(box) === shape) return;
      shapes.set(box, shape);
      const step = 8, w = Math.ceil(W / step), h = Math.ceil(H / step); // a small picture is enough, it is all blur
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d'), pic = ctx.createImageData(w, h);
      for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
        let left = 1;
        if (from >= 0) { const t = ((y + 0.5) * step - from) / 90; if (t < 1) left = t <= 0 ? 0 : t * t * (3 - 2 * t); }
        const px = (x + 0.5) * step, py = (y + 0.5) * step;
        if (low) left *= Math.max(0, Math.min(1, (420 - py) / 240));
        for (const [bx, by, bw, bh] of boxes) {
          const t = (Math.hypot(Math.max(0, bx - px, px - bx - bw), Math.max(0, by - py, py - by - bh)) - clear) / reach;
          if (t <= 0) { left = 0; break; }
          if (t < 1) left *= t * t * (3 - 2 * t);
        }
        pic.data[i] = 255 * left;
      }
      ctx.putImageData(pic, 0, 0);
      sheets.set(box, c);
      if (moving.has(box)) moving.get(box).melt(c); else box.style.setProperty('--calm', `url(${c.toDataURL()})`);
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
    nav.style.setProperty('--hue', cs.getPropertyValue('--hue'));
    nav.style.setProperty('--navbg', cs.getPropertyValue('--bg'));
    const right = getComputedStyle(under.at(-1)); // differs only where two moods stand side by side
    nav.style.setProperty('--navbg2', right.getPropertyValue('--bg')); 
    nav.classList.toggle('soft', +right.getPropertyValue('--loud') < 0.5); // the menu label or the links, on the right
    for (const v of ['--fg', '--lb', '--lf', '--band']) nav.style.setProperty(v, right.getPropertyValue(v));
    if (wide.matches) markLinks();
  };
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; camouflage(); }); } };
  let lastY = scrollY;
  addEventListener('scroll', () => {
    queue();
    if (Math.abs(scrollY - lastY) > 8) { nav.classList.toggle('away', scrollY > lastY && scrollY > 200); lastY = scrollY; }
  }, { passive: true }); addEventListener('resize', queue); camouflage();
  if (/^#(room|need)/.test(location.hash)) nav.classList.add('away'); // a direct link to a room: the bar must not cover its tabs

  /* ---------- New brief, new skin: the visitor says what they need, and the site changes for them ---------- */
  const needOf = (hash) => (/^#need-(\w+)$/.exec(hash) || [])[1];
  const folder = $('.folder'), picks = folder && JSON.parse(folder.dataset.picks), stamps = folder && JSON.parse(folder.dataset.stamps);
  const best = $('.room-cards.best'), cards = best ? $$('.card', best) : [], order = [...cards]; // An's own order
  const living = $$('[data-living]').map((el) => {
    const l = window.livingLines && window.livingLines(el);
    if (l?.canvas) { moving.set(el, l); if (sheets.has(el)) l.melt(sheets.get(el)); }
    return l;
  }).filter(Boolean);
  const palette = () => { const c = getComputedStyle(root); return [1, 2, 3, 4, 2, 5].map((i) => c.getPropertyValue(`--l${i}`).trim()); };
  const recolour = (x, y) => living.forEach((l) => l.ripple(x, y, palette()));
  if (root.dataset.need) recolour(0, 0);
  // The new colour leaves the pressed button as a soft wave of light behind the words; the lines change where it passes
  const glow = (x, y) => {
    const hero = $('.hero'), box = hero.getBoundingClientRect(), far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y - box.top, box.bottom - y)) * 1.3;
    const c = document.createElement('i');
    c.className = 'glow';
    Object.assign(c.style, { width: `${2 * far}px`, left: `${x - box.left - far}px`, top: `${y - box.top - far}px` });
    hero.append(c);
    c.animate({ transform: ['scale(0)', 'scale(1)'], opacity: [1, 0.9, 0] }, { duration: 1000, easing: 'cubic-bezier(.2,.5,.5,1)', fill: 'both' }).finished.then(() => c.remove());
  };
  // Three cards move to the front and get a stamp. Without a need, An's own order comes back.
  const deal = (need) => {
    const three = need ? picks[need] : [];
    [...three.map((s) => order.find((c) => c.dataset.slug === s)), ...order.filter((c) => !three.includes(c.dataset.slug))].forEach((c, i) => {
      best.append(c);
      $('.stamp', c)?.remove();
      if (i >= three.length) return;
      const b = document.createElement('b'), w = document.createElement(i ? 'span' : 'i');
      b.className = 'stamp in'; b.style.setProperty('--i', i); b.append(`${i + 1} `);
      w.textContent = stamps[i]; if (i) w.className = 'unseen'; // the words stand on the first card; the others say them to screen readers
      b.append(w); c.prepend(b);
    });
    best.scrollLeft = 0;
  };
  const wear = (need) => {
    if (need) root.dataset.need = need; else delete root.dataset.need;
    $$('.chip[data-need-pick]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.needPick === need));
    $$('.cham').forEach((c) => { c.style.removeProperty('--hue'); });
    if (best) deal(need);
    store.set('need', need || null);
    document.dispatchEvent(new CustomEvent('need')); // contact.js offers a first line
    camouflage();
  };
  // The underlined words of the hero show the ad they talk about. It stands right beside them, or under the line where there is no room.
  const peek = $('.peek'), proof = $('#peek');
  if (peek) {
    const show = (on) => {
      proof.hidden = !on; peek.setAttribute('aria-expanded', on); root.classList.toggle('peeking', on);
      if (!on) return;
      const box = $('.hero').getBoundingClientRect(), p = $('.hero .bill').getBoundingClientRect(), t = $$('.hero .title span').pop().getBoundingClientRect(), w = proof.offsetWidth;
      const h = proof.offsetHeight, beside = p.left - w - 24 > 16;
      proof.style.left = `${(beside ? p.left - w - 24 : p.left + p.width / 2 - w / 2) - box.left}px`;
      const top = beside ? Math.max(t.bottom + 12, p.top + p.height / 2 - h / 2) : p.bottom + 8; // clear of the title
      proof.style.top = `${Math.min(top, innerHeight - h - 14) - box.top}px`;
    };
    peek.setAttribute('role', 'button'); show(false);
    peek.addEventListener('click', (e) => { e.preventDefault(); show(proof.hidden); });
    peek.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); show(proof.hidden); } });
    document.addEventListener('click', (e) => { if (!proof.hidden && (e.target.closest('.peek-close') || !e.target.closest('.peek,#peek'))) show(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !proof.hidden) { show(false); peek.focus(); } });
    addEventListener('resize', () => show(false));
  }
  let glide = 0;
  const phoneLike = matchMedia('(hover: none)').matches;
  if (folder) {
    const bar = $('.switch'), said = $('#need-said');
    const landingOf = () => (innerWidth > 820 ? topOf($('.rooms')) : topOf(bar) - 12);
    bar.hidden = false;
    if (root.dataset.need) wear(root.dataset.need); else $$('.chip[data-need-pick]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    /* ---------- The lines become the ad ----------
       An's own picture hides in the lines. An answer makes them swell until they are one picture; it holds, and lands in the folder as the first card. */
    const hero = $('.hero'), lines = living[0], pictures = {};
    const tall = () => innerWidth <= 820 && innerHeight > innerWidth;
    const pictureOf = (a) => {
      const src = tall() ? a.dataset.tall : a.dataset.wide;
      if (!pictures[src]) { const p = pictures[src] = new Image(); p.src = src; p.decode().then(() => { p.ready = true; pane?.card.keep(p); }, () => {}); }
      return pictures[src];
    };
    let ending = null, pane = null;
    const become = (a, picture, done) => {
      const slug = picks[a.dataset.needPick][0], name = $('strong', cards.find((c) => c.dataset.slug === slug)).textContent;
      const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, phoneLike ? 1.25 : 1.5);
      const r = a.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, far = Math.hypot(Math.max(x0, W - x0), Math.max(y0, H - y0));
      const layer = document.createElement('div'), { canvas: sheet, card: pen, rgb } = pane, say = document.createElement('p');
      layer.className = 'bloom'; layer.setAttribute('aria-hidden', 'true');
      say.className = 'bloom-name'; say.innerHTML = '<span><b></b></span>'; $('b', say).textContent = name.replace('Be Your', 'Be\u00a0Your'); // the words lie above the paper of every line
      G.set(sheet, { clearProps: 'all' }); pen.size(W, H, dpr);
      sheet.style.visibility = 'hidden'; // the sheet still holds the last picture, until it is drawn again
      layer.append(sheet, say); document.body.append(layer);
      const f = Math.max(W / picture.naturalWidth, H / picture.naturalHeight), w = picture.naturalWidth * f, h = picture.naturalHeight * f;
      const inks = palette().slice(0, 4).map(rgb), box = hero.getBoundingClientRect(), left = box.left, top = box.top;
      const paint = (p) => {
        const z = 1.06 - 0.06 * p, passes = []; // the picture settles while it opens
        pen.clear();
        if (p < 0.985) {
          lines.trace((x, y, half) => {
            const t = Math.max(0, Math.min(1, p * 1.7 - 0.7 * Math.hypot(x + left - x0, y + top - y0) / far));
            return half * Math.min(1, t * 9) + t * t * t * H * 0.24;
          }, (px, py, half, n) => {
            if (top || left) for (let j = 0; j < n; j++) { px[j] += left; py[j] += top; }
            pen.add(px, py, half, n);
          });
          const up = Math.min(1, p / 0.05); // the lines come up softly, once the words have gone
          passes.push({ mode: 1, alpha: up, grow: 4.5 * (1 - p) }, { mode: 2, alpha: up }); // each window keeps a rim in the colours of the site
        }
        const melt = Math.max(0, Math.min(1, (p - 0.72) / 0.16)); // the last islands of purple melt instead of closing like holes
        if (melt) { pen.whole(); passes.push({ mode: 2, alpha: melt, whole: true }); }
        if (p) sheet.style.visibility = '';
        pen.draw(passes, { picture, box: [(W - w * z) / 2, (H - h * z) / 2, w * z, h * z], inks });
      };
      const state = { p: 0 }, first = !store.get('bloomed');
      store.set('bloomed', '1');
      root.classList.add('blooming');
      lines.rest(true);
      const t = G.timeline();
      const events = ['wheel', 'touchstart', 'keydown', 'pointerdown', 'resize'];
      const over = () => {
        if (!ending) return;
        ending = null; t.kill(); events.forEach((ev) => removeEventListener(ev, skip));
        root.classList.remove('blooming'); layer.remove(); lines.rest(false);
      };
      const skip = (e) => { if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; if (!landed) { landed = true; done(); } over(); };
      let landed = false;
      ending = over;
      t.to(state, { p: 1, duration: tall() ? 0.85 : 1, ease: 'power1.inOut', onUpdate: () => paint(state.p) }, 0.22)
        .add(() => { layer.classList.add('named'); }, '-=0.22')
        .add(() => {
          landed = true; done(); // behind the picture the page is already at the folder
          const card = $('.card', best), pic = $('.card-pic', card), b = pic.getBoundingClientRect(), c = getComputedStyle(pic);
          layer.classList.remove('named');
          const cx = b.width / W, cy = b.height / H, k = Math.max(cx, cy); // the picture shrinks evenly and its frame closes to the card
          const ix = (W - b.width / k) / 2, iy = (H - b.height / k) / 2;
          t.fromTo(sheet, { clipPath: 'inset(0px 0px round 0px)' }, { clipPath: `inset(${iy}px ${ix}px round ${parseFloat(c.borderTopLeftRadius) / k}px)`, x: b.left + b.width / 2 - W / 2, y: b.top + b.height / 2 - H / 2, scale: k, duration: 0.62, ease: 'power3.inOut' })
            .to(sheet, { opacity: 0, duration: 0.2, ease: 'none' }, '-=0.06')
            .add(over);
        }, `+=${first ? 0.65 : 0.3}`);
      setTimeout(() => { if (ending === over) events.forEach((ev) => addEventListener(ev, skip, { passive: true })); }, 60);
    };
    if (!calm) addEventListener('load', () => setTimeout(() => { if (moves && lines?.trace) pane = window.pictureSheet?.() || null; $$('.need').forEach(pictureOf); }, 900));

    // In the hero: the colour runs through the lines from the button, the lines open into the ad, and the page is at the answer
    $$('.need').forEach((a) => a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const need = a.dataset.needPick, r = a.getBoundingClientRect();
      ending?.();
      const picture = pictureOf(a), opens = moves && pane?.card.has(picture) && scrollY < innerHeight * 0.3;
      root.style.setProperty('--late', opens ? '1900ms' : '1000ms');
      wear(need); openRoom(0);
      recolour(r.left + r.width / 2, r.top + r.height / 2);
      if (!calm) glow(r.left + r.width / 2, r.top + r.height / 2);
      document.dispatchEvent(new CustomEvent('newcolour'));
      if (needOf(location.hash) !== need) history.pushState(null, '', a.hash);
      clearTimeout(glide);
      if (opens) {
        lines.lean(false);
        become(a, picture, () => { const y = landingOf(); if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo({ top: y, behavior: 'instant' }); $(`#need-${need}`).focus({ preventScroll: true }); });
        return;
      }
      const go = () => goTo($(`#need-${need}`), landingOf(), 0.9);
      let still = false; const stop = () => { still = true; };
      for (const ev of ['wheel', 'touchstart']) addEventListener(ev, stop, { once: true, passive: true });
      if (calm) go(); else glide = setTimeout(() => { if (!still) go(); }, 640);
    }));
    // Resting on a need tries its skin on: the label and the chameleon turn, and turn back
    if (matchMedia('(hover: hover)').matches) {
      const hues = { concept: 320, designer: 80 };
      let trying;
      const tryOn = (b) => {
        clearTimeout(trying);
        trying = setTimeout(() => {
          const c = $('.cham', hero);
          c.style.removeProperty('--hue');
          if (b) { pictureOf(b); lines?.lean(true); hero.style.setProperty('--lb', getComputedStyle(b).backgroundColor); hero.style.setProperty('--hue', `${hues[b.dataset.needPick]}deg`); } else { lines?.lean(false); hero.style.removeProperty('--lb'); hero.style.removeProperty('--hue'); }
        }, b ? 120 : 150);
      };
      $$('.need', hero).forEach((b) => {
        for (const ev of ['pointerenter', 'focus']) b.addEventListener(ev, () => tryOn(b));
        for (const ev of ['pointerleave', 'blur', 'click']) b.addEventListener(ev, () => tryOn(null));
      });
    }
    // Beside the folder: the cards are dealt again where they lie
    let dealing;
    const change = (need, words) => {
      dealing?.skipTransition(); // a second press does not wait for the first
      root.style.setProperty('--late', '260ms');
      const swap = () => { wear(need); openRoom(0); recolour(innerWidth / 2, 0); };
      if (document.startViewTransition && !calm && room === 0) {
        cards.forEach((c, i) => { c.style.viewTransitionName = `card-${i}`; });
        const t = dealing = document.startViewTransition(swap);
        t.ready.catch(() => {}); t.finished.catch(() => {}).then(() => { if (dealing !== t) return; dealing = null; cards.forEach((c) => { c.style.viewTransitionName = ''; }); });
      } else swap();
      document.dispatchEvent(new CustomEvent('newcolour'));
      history.replaceState(null, '', need ? `#need-${need}` : '#rooms');
      said.textContent = words;
    };
    $$('.chip[data-need-pick]').forEach((b) => b.addEventListener('click', () => {
      if (root.dataset.need === b.dataset.needPick) { openRoom(0); return; }
      change(b.dataset.needPick, `${b.textContent}: the Ads room is open. Three projects are marked to start with.`);
    }));
    $('.clear').addEventListener('click', () => { change(null, 'Showing everything.'); $('.chip[data-need-pick]').focus({ preventScroll: true }); });
    addEventListener('popstate', () => {
      const need = needOf(location.hash);
      if (need && picks[need]) { wear(need); openRoom(0); goTo($(`#need-${need}`), landingOf()); }
    });
    // Back from a project: the same card, where the visitor left it
    folder.addEventListener('click', (e) => {
      const c = e.target.closest('.card');
      if (c) store.set('left', JSON.stringify({ slug: c.dataset.slug, room, x: c.parentElement.scrollLeft, y: scrollY }));
    });
  }
  // The cards' pictures are ready before anyone gets to them
  if (folder) addEventListener('load', () => setTimeout(() => $$('img[loading]', folder).forEach((i) => { i.loading = 'eager'; i.decode?.().catch(() => {}); }), 400));
  const back = folder && performance.getEntriesByType('navigation')[0]?.type === 'back_forward' && JSON.parse(store.get('left') || 'null');
  if (back) openRoom(back.room);
  const comeBack = () => {
    if (!back) return false;
    const c = $(`.card[data-slug="${back.slug}"]`);
    scrollTo(0, back.y); c.parentElement.scrollLeft = back.x; c.focus({ preventScroll: true });
    return true;
  };
  // The next project follows the visitor's need
  const turn = $(`template[data-next="${root.dataset.need}"]`);
  if (turn) {
    const was = $('.next-one .card'); // the project that would have been next moves to the small links
    $('.next-one').replaceChildren(turn.content.cloneNode(true));
    const to = $('.next-one .card')?.dataset.slug;
    $$('.next-more a').forEach((a) => {
      if (a.dataset.slug !== to || !was) return;
      a.href = `${was.dataset.slug}.html`; a.dataset.slug = was.dataset.slug; a.textContent = $('strong', was).textContent;
    });
  }

  // Every chameleon changes colour each time the pointer or a finger lands on it, or its button is pressed.
  // Turning the hues keeps the 3D finish and the brightness. The steps skip hues too close to the background, and olive and muddy greens on soft ones.
  // On a phone the small logo waits until the big chameleon of Home has scrolled away: one at a time
  const big = $('.home .hero-cham');
  if (big) new IntersectionObserver(([e]) => root.classList.toggle('big-cham', e.isIntersecting), { rootMargin: '-70px 0px 0px' }).observe(big);
  // The hint fades in on every page load, about a second after the opening curtain has gone. The first change turns it into its reward line.
  // Some phones claim to have a mouse, so phones and tablets are also recognised by name and always read "Tap me".
  const ua = navigator.userAgent;
  if (navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) root.classList.add('handheld');
  const hints = $$('.hint:not(.sound-hint)');
  let used = false, hintTimer;
  const pass = () => { hints.forEach((h) => h.classList.remove('on')); document.dispatchEvent(new CustomEvent('hintover')); };
  const invite = (wait = moves ? 1400 : 1000) => {
    used = false; clearTimeout(hintTimer);
    hints.forEach((h) => h.classList.remove('on', 'done'));
    hintTimer = setTimeout(() => {
      hints.forEach((h) => h.classList.add('on'));
      if ($('.sound-hint') && !root.classList.contains('singing')) hintTimer = setTimeout(pass, 7000); // on Home the sound's hint comes next: one line at a time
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
    const change = () => { // on to the next hue, always forwards, from whatever the visitor's skin or the last touch gave it
      const cs = getComputedStyle(c), steps = +cs.getPropertyValue('--loud') > 0.5 ? [0, 80, 160, 320] : [0, 280, 320];
      const now = parseFloat(c.style.getPropertyValue('--hue') || cs.getPropertyValue('--hue')) || 0, round = Math.floor(now / 360) * 360;
      c.style.setProperty('--hue', `${round + (steps.find((h) => h > now - round + 1) ?? 360)}deg`);
      if (c.closest('.hero') && living[0]) { const r = c.getBoundingClientRect(); living[0].ripple(r.left + r.width / 2, r.top + r.height / 2); } // the lines feel the touch too
    };
    if (c.closest('.footer')) document.addEventListener('sent', change); // a message has arrived
    const next = () => { change(); learned(); document.dispatchEvent(new CustomEvent('newcolour')); };
    const button = c.closest('button');
    c.addEventListener('pointerenter', (e) => { if (!button || e.pointerType === 'mouse') next(); });
    if (button) button.addEventListener('click', next);
  });

  // A direct link lands on its part of the page, and in the folder the bar stays out of the way of the tabs
  const arrive = (g) => {
    const inside = g.closest('.rooms');
    scrollTo(0, inside ? topOf(innerWidth > 820 ? inside : $('.switch')) - (innerWidth > 820 ? 0 : 12) : landing(g));
    if (inside) setTimeout(() => { lastY = scrollY; nav.classList.add('away'); }, 80);
  };

  /* ---------- The round buttons make room: the chat becomes its icon after the first screen, and both step aside for the form and the email ---------- */
  const chat = $('.chat'), sound = $('.sound'), opening = $('main>section');
  if (chat) {
    const busy = [$('.note'), $('.btn.mail')].filter(Boolean);
    const facts = $$('.about-hero .glance, .room-cards .card-text, .field-hero .tabs a, .strip, .next-big .card-text, .next-big .work-text'); // on a phone these need the whole width
    // On the first screen of a project each button hides only if it would lie on the words themselves
    const words = $$('.project-desc, .project-text .project-cta, .brand-name>p');
    const covers = (b) => {
      const left = b === chat ? 0 : innerWidth - 76, right = b === chat ? 76 : innerWidth, top = innerHeight - 76;
      return words.some((w) => { const range = document.createRange(); range.selectNodeContents(w); return [...(w.matches('.btn') ? w : range).getClientRects()].some((q) => q.right > left && q.left < right && q.bottom > top && q.top < innerHeight - 10); });
    };
    // On a phone a button that has left comes back only once the page is at rest. During a scroll the free spots pass by in a blink, and the button flashed on and off.
    let moved = 0, rest;
    const put = (b, name, on) => { if (on || wideScreen() || performance.now() - moved > 200) b.classList.toggle(name, !!on); };
    const wideScreen = () => innerWidth >= 1100; // from here on the buttons have the margin to themselves
    const tidy = () => {
      const y = scrollY, gone = y > opening.offsetHeight * 0.6;
      const wide = wideScreen();
      if (gone || !wide || (!document.body.matches('.home') && $('.field-hero'))) chat.classList.add('small'); else if (y < 40) chat.classList.remove('small');
      const aside = busy.some((b) => { const r = b.getBoundingClientRect(); return r.height && r.top < innerHeight - (wide ? 90 : 20) && r.bottom > (wide ? innerHeight - 90 : 80); })
        || (!wide && facts.some((f) => { const r = f.getBoundingClientRect(); return r.width && r.left < innerWidth - 60 && r.right > 20 && r.top < innerHeight - 12 && r.bottom > innerHeight - 66 && getComputedStyle(f).visibility !== 'hidden'; }));
      // On a phone they leave with the bar while someone reads on, and come back with it
      const reading = !wide && nav.classList.contains('away');
      for (const b of [chat, sound]) if (b) put(b, 'reading', reading && !chat.classList.contains('on') && !b.contains(document.activeElement));
      put(chat, 'aside', (aside || (!wide && covers(chat))) && !chat.classList.contains('on') && !chat.contains(document.activeElement));
      if (sound) put(sound, 'aside', !wide && (aside || covers(sound)) && sound !== document.activeElement);
    };
    let due = 0; const soon = () => { due ||= requestAnimationFrame(() => { due = 0; tidy(); }); };
    addEventListener('scroll', () => { moved = performance.now(); clearTimeout(rest); rest = setTimeout(soon, 260); soon(); }, { passive: true }); addEventListener('resize', soon); chat.addEventListener('focusout', soon);
    document.addEventListener('need', () => setTimeout(soon, 700)); $$('.tab').forEach((t) => t.addEventListener('click', () => setTimeout(soon, 700))); soon();
  }

  if (!moves) { lift(); if (!comeBack() && location.hash) { const g = document.getElementById(location.hash.slice(1)); if (g) setTimeout(() => arrive(g)); } return; }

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
        tl.fromTo(part, { clipPath: 'polygon(-5% -30%,-5% -30%,-5% 130%,-5% 130%)' }, { clipPath: 'polygon(-5% -30%,110% -30%,110% 130%,-5% 130%)', duration: 0.8, ease: 'power4.inOut', clearProps: 'clipPath' }, i * 0.16);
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
    // The chameleon on About stays where it is: facts stand right under it. '-=' because the pictures are centred with a translate, which GSAP counts in.
    if (innerWidth > 820 && !a.matches('.about-art')) G.to(a, { yPercent: '-=14', scale: 1.08, ease: 'none', scrollTrigger: { trigger: a.parentElement, start: 'top top', end: 'bottom top', scrub: true } });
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

  // Pictures and cards settle in
  $$('.work, .row, .media, .film, .site, .lead-text, .grid6, .phones, .ads figure, .proof-plaque, .proof-pics, .why-art, .next-big, .footer-cham').forEach((el) =>
    G.from(el, { y: 36, opacity: 0, duration: 0.7, ease: 'power2.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 94%' } }));
  // The case strip is dealt cell by cell
  $$('.strip').forEach((el) => G.from(el.children, { y: 26, opacity: 0, duration: 0.6, stagger: 0.09, ease: 'power2.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 92%' } }));

  // Every image has a width and height, so nothing shifts when it loads and the pin never needs re-measuring.

  // Show the page once the fonts are in, after a short look at the chameleon
  let first = true;
  try { first = !sessionStorage.seen; sessionStorage.seen = 1; } catch { /* storage blocked */ }
  const wait = new Promise((r) => setTimeout(r, first ? 650 : 60));
  Promise.race([Promise.all([document.fonts.ready, wait]), new Promise((r) => setTimeout(r, 3500))]).then(() => {
    ST.refresh();
    if (!comeBack() && location.hash) { const g = document.getElementById(location.hash.slice(1)); if (g) arrive(g); }
    lift(); if (intro) intro.play(0.001).delay(0.2);
  });
})();
