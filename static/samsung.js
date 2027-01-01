// Samsung Internet's dark mode repaints every page, offers a page no way out and does not tell it either.
// Tried on a phone (version 31, January 2027): it darkens CSS colours, pictures and SVG, and turns dark words light. It leaves a canvas alone, and what a filter makes of a colour.
// So in that browser, by day and by night, the loud sections get their colours from a canvas, and their labels, buttons and accent words from a filter.
// The soft sections are left to the browser: they turn dark, and their words light. Only the project cards on them keep their own colours, pale ones too, so that a row of cards stays one family.
(() => {
  if (!/SamsungBrowser/.test(navigator.userAgent)) return;
  const LOUD = '.skin-violet,.skin-cobalt,.skin-ink', root = document.documentElement;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  root.classList.add('samsung');
  const sheet = (w, h, css) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h; c.ariaHidden = 'true'; c.style.cssText = css;
    return c;
  };

  const store = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  store.setAttribute('width', 0); store.setAttribute('height', 0); store.setAttribute('aria-hidden', 'true'); store.style.position = 'absolute';
  document.body.prepend(store);

  /* ---------- Backgrounds ---------- */
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.trim().slice(i, i + 2), 16));
  const COLOUR = /#[\da-f]{6}/gi;
  const paint = (canvas, box) => { // the same gradient as --g: 140deg, one colour, then the other
    if (box.matches('.card-text,.card-pic')) { // one colour
      canvas.width = canvas.height = 2;
      const pen = canvas.getContext('2d'); pen.fillStyle = box.dataset.ground; pen.fillRect(0, 0, 2, 2);
      return;
    }
    const w = Math.max(2, Math.round(box.clientWidth / 4)), h = Math.max(2, Math.round(box.clientHeight / 4)), g = getComputedStyle(box).getPropertyValue('--g');
    const [from, to] = g.match(COLOUR) || [], [angle, start, end] = (g.match(/([\d.]+)(?=deg|%)/g) || []).map(Number);
    if (!to) return;
    canvas.width = w; canvas.height = h;
    const a = angle * Math.PI / 180, x = Math.sin(a), y = -Math.cos(a), half = (Math.abs(w * x) + Math.abs(h * y)) / 2;
    const pen = canvas.getContext('2d'), blend = pen.createLinearGradient(w / 2 - x * half, h / 2 - y * half, w / 2 + x * half, h / 2 + y * half);
    blend.addColorStop(start / 100, from); blend.addColorStop(end / 100, to);
    pen.fillStyle = blend; pen.fillRect(0, 0, w, h);
  };
  const grounds = new Map(), sizes = new ResizeObserver((all) => all.forEach(({ target }) => paint(grounds.get(target), target)));
  const ground = (box) => {
    if (grounds.has(box) || box === document.body || box.closest('.curtain,.nav,.skins')) return;
    if (box.matches('.card')) { // a card has no background of its own. --dash: the little stripe before its kind of work
      box.dataset.ground = ''; box.style.setProperty('--dash', filterFor(null, hex(getComputedStyle(box).getPropertyValue('--accent'))));
      $$(box.matches(LOUD) ? ':scope>.card-face,:scope>.card-text' : ':scope>.card-face', box).forEach(ground); return;
    }
    const look = getComputedStyle(box); if (!rgb(look.backgroundColor) && look.backgroundImage === 'none') return; // nothing to paint, as round the button under Next
    const canvas = sheet(2, 2, 'position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;margin:0!important;z-index:-2!important;pointer-events:none;border-radius:inherit;transform:none!important');
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    box.style.isolation = 'isolate';
    box.dataset.ground = getComputedStyle(box).backgroundColor; grounds.set(box, canvas); box.append(canvas); sizes.observe(box);
  };

  /* ---------- The stripes above the footer and on the curtain ---------- */
  const stripes = (svg) => {
    const canvas = sheet(1200, 240, ''), pen = canvas.getContext('2d');
    canvas.setAttribute('class', svg.getAttribute('class')); canvas.style.display = 'block';
    const draw = () => {
      pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, 1200, 240); pen.setTransform(0.5, 0, 0, 1, 0, 0);
      for (const p of $$('path', svg)) { pen.fillStyle = getComputedStyle(p).fill; pen.fill(new Path2D(p.getAttribute('d'))); }
    };
    svg.before(canvas); svg.style.cssText = 'position:absolute;visibility:hidden;animation:none;height:0'; // it stays, to be read again when the skin changes
    draw(); document.addEventListener('need', draw);
  };

  /* ---------- The chameleon ---------- */
  const load = (src) => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
  // A soft section is light by day and dark in the browser's dark mode, and nothing tells a page which. So its chameleon comes in two sets of colours, with a sign:
  // ink words in an empty corner, too large to read, that the browser makes light in the dark. Two filters spread the sign over the whole picture:
  // one shows its set only when the sign is dark, the other only when it is light. Neither shows the sign.
  for (const [id, operator] of [['by-day', 'out'], ['by-night', 'in']]) store.insertAdjacentHTML('beforeend', `<filter id="${id}" x="0" y="0" width="1" height="1" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB">
    <feOffset in="SourceGraphic" x=".92" y=".03" width=".05" height=".05"/><feTile x="0" y="0" width="1" height="1"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 10 0 0 -4"/><feMorphology operator="dilate" radius=".012" result="night"/>
    <feFlood x=".88" y="0" width=".12" height=".12" result="sign"/><feComposite in="SourceGraphic" in2="sign" operator="out"/><feComposite in2="night" operator="${operator}"/></filter>`);
  const SIGN = '<i style="position:absolute;right:0;top:0;width:10.5%;height:10.5%;overflow:hidden;color:#1F1552"><b style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:400 900px/1 Anton,Impact,sans-serif">I</b></i>';
  // The browser leaves the words in a large svg alone, so the chameleon becomes a box of the same size. (The two halves on the Brand page stay as they are: they are crops.)
  const chameleon = (svg) => {
    const [left, top, width, height] = svg.getAttribute('viewBox').split(' ').map(Number), whole = width === 760, box = whole ? document.createElement('div') : svg;
    if (whole) {
      for (const { name, value } of svg.attributes) if (name !== 'viewBox') box.setAttribute(name, value);
      svg.replaceWith(box); svg.removeAttribute('class'); svg.style.cssText = 'width:100%;height:100%'; box.append(svg);
    }
    const wide = Math.min(760, Math.round((box.clientWidth || 380) * (760 / width) * Math.min(3, devicePixelRatio)));
    const drawn = (set) => Promise.all($$('image', set).map((p) => load(p.getAttribute('href')).then((i) => [i, ...['x', 'y', 'width', 'height'].map((k) => p.getAttribute(k) - (/x|y/.test(k) ? 140 : 0))]))).then((pictures) => {
      const canvas = sheet(wide, Math.round(wide * 790 / 760), 'display:block;width:100%;height:100%;object-fit:contain'), pen = canvas.getContext('2d');
      pen.imageSmoothingQuality = 'high'; pen.scale(wide / 760, wide / 760); pictures.forEach((p) => pen.drawImage(...p));
      return canvas;
    });
    const soft = $$('.set-soft', svg)[0], loud = $$('.set-loud', svg)[0];
    Promise.all([drawn(soft), drawn(loud), drawn(loud)]).then(([day, bright, night]) => {
      if (!whole) {
        [[soft, day], [loud, bright]].forEach(([set, canvas]) => {
          const frame = document.createElementNS('http://www.w3.org/2000/svg', 'foreignObject');
          for (const [k, v] of [['x', 140], ['y', 140], ['width', 760], ['height', 790]]) frame.setAttribute(k, v);
          frame.append(canvas); $$('image', set).forEach((p) => { p.style.display = 'none'; }); set.append(frame);
        });
        return;
      }
      night.style.filter = 'hue-rotate(calc(var(--h-loud) - var(--h-soft)))';
      box.replaceChildren(...[['set-soft', day, 'day'], ['set-soft', night, 'night'], ['set-loud', bright]].map(([name, canvas, when]) => {
        const layer = document.createElement('span'); layer.className = name; layer.append(canvas);
        if (when) { layer.style.filter = `url(#by-${when})`; layer.insertAdjacentHTML('beforeend', SIGN); }
        return layer;
      }));
    }).catch(() => {});
  };
  const badge = $$('.chat-open img')[0];
  if (badge) load(badge.src).then((i) => {
    const canvas = sheet(120, 120, 'display:block;width:40px;height:40px'), pen = canvas.getContext('2d'), fit = 90 / Math.max(i.naturalWidth, i.naturalHeight), w = i.naturalWidth * fit, h = i.naturalHeight * fit;
    pen.fillStyle = '#4A1590'; pen.beginPath(); pen.arc(60, 60, 60, 0, 7); pen.fill();
    pen.imageSmoothingQuality = 'high'; pen.drawImage(i, 60 - w / 2, 60 - h / 2, w, h);
    badge.replaceWith(canvas);
  }).catch(() => {});

  /* ---------- Pictures: a canvas takes the place of each one, with its name, its class and its rules ---------- */
  const rules = (list) => { for (const rule of list) { if (rule.cssRules?.length) rules(rule.cssRules); if (/\.cham\b/.test(rule.selectorText) && rule.style.width === 'auto') rule.style.width = 'max-content'; if (rule.selectorText) { const to = rule.selectorText.replace(/(?<![\w.#-])img(?![\w-])/g, ':is(img,:where(canvas[data-still]))'); if (to !== rule.selectorText) rule.selectorText = to; } } };
  for (const s of document.styleSheets) { try { rules(s.cssRules); } catch { /* not ours */ } }
  const near = new IntersectionObserver((list) => list.forEach(({ target, isIntersecting }) => { if (isIntersecting) $$('canvas[data-still]', target.closest('.room-cards,.grid6,.steps,.reel,.phones,.next-more') || target.parentElement).forEach(draw); }), { rootMargin: '120% 60%', scrollMargin: '120% 120%' });
  const sources = new WeakMap();
  const draw = (canvas) => { // a row that scrolls sideways comes as a whole
    if (canvas.dataset.still) return;
    canvas.dataset.still = 'drawn'; near.unobserve(canvas);
    load(canvas.getAttribute('src')).then((i) => {
      const pen = canvas.getContext('2d'); pen.imageSmoothingQuality = 'high'; pen.drawImage(i, 0, 0, canvas.width, canvas.height);
    }).catch(() => { if (canvas.isConnected) canvas.replaceWith(sources.get(canvas)); }); // the picture itself, then
  };
  const still = (img) => {
    const w = +img.getAttribute('width'), h = +img.getAttribute('height');
    if (!img.getAttribute('src') || !w || !h || img.dataset.plain || img.closest('.chat')) return;
    // As wide as the screen needs, never wider than the picture, and no more than 6 million points: a phone has to keep them all
    const wide = Math.round(Math.min(w, innerWidth * Math.min(2.25, devicePixelRatio), Math.sqrt(6e6 * w / h)));
    const canvas = sheet(wide, Math.round(wide * h / w), '');
    for (const { name, value } of img.attributes) if (!/^(width|height|alt|loading|decoding|fetchpriority)$/.test(name)) canvas.setAttribute(name, value);
    canvas.dataset.still = '';
    if (img.alt) { canvas.removeAttribute('aria-hidden'); canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', img.alt); }
    img.dataset.plain = 1; sources.set(canvas, img);
    img.replaceWith(canvas); near.observe(canvas);
  };

  /* ---------- Labels, buttons and accent words ----------
     The background is half transparent and the words are not. The filter looks at nothing else: half becomes the first colour, whole the second. Whatever the browser made of the colours is gone. */
  const filterFor = (back, ink) => {
    const id = `to-${(back || ['text']).join('-')}-${ink.join('-')}`;
    if (!document.getElementById(id)) {
      const n = (v) => (v / 255).toFixed(4);
      store.insertAdjacentHTML('beforeend', `<filter id="${id}" color-interpolation-filters="sRGB">${back
        ? `<feColorMatrix values="0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 2 0"/><feComponentTransfer>${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="table" tableValues="${n(back[i])} ${n(back[i])} ${n(ink[i])}"/>`).join('')}</feComponentTransfer>`
        : `<feColorMatrix values="${ink.map((v) => `0 0 0 0 ${n(v)}`).join(' ')} 0 0 0 1 0"/>`}</filter>`);
    }
    return `url(#${id})`;
  };
  for (const [name, hex] of [['violet', '4A1590'], ['cobalt', '2418A8'], ['ink', '3A1585'], ['amber', 'FFC23D']]) { // used in style.css
    const made = filterFor(null, [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)));
    document.getElementById(made.slice(5, -1)).id = `band-${name}`;
  }
  // Ink words on a soft section. In the dark the browser makes them lilac, and links a deeper lilac (the numbers come from a phone).
  // These filters leave ink as it is, by day, and turn that lilac into the white of the site.
  const INK = [31, 21, 82], WHITE = [255, 247, 242];
  for (const [id, lilac] of [['words-to-white', [233, 224, 255]], ['links-to-white', [188, 178, 239]]]) store.insertAdjacentHTML('beforeend', `<filter id="${id}" color-interpolation-filters="sRGB"><feComponentTransfer>${['R', 'G', 'B'].map((c, i) => {
    const slope = (WHITE[i] - INK[i]) / (lilac[i] - INK[i]);
    return `<feFunc${c} type="linear" slope="${slope}" intercept="${INK[i] * (1 - slope) / 255}"/>`;
  }).join('')}</feComponentTransfer></filter>`);
  const hasWords = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
  // Only its own words, not what stands beside them
  const split = (el) => [...el.childNodes].forEach((n) => {
    if (n.nodeType !== 3 || !n.data.trim()) return;
    const words = document.createElement('samsung-words'); n.replaceWith(words); words.append(n); refresh(words);
  });
  const mixed = (el) => el.firstElementChild || !/^(none|normal)$/.test(getComputedStyle(el, '::before').content);
  const isInk = (c) => c && c.every((v, i) => v === INK[i]);
  const rgb = (c) => { const v = (c.match(/[\d.]+/g) || []).map(Number); return /^rgb/.test(c) && (v[3] ?? 1) === 1 ? v.slice(0, 3) : null; };
  const vivid = (c) => c && Math.max(...c) - Math.min(...c) > 70;
  const pale = (c) => c && Math.min(...c) > 200;
  const MEDIA = 'img,svg,canvas,video,iframe,input,textarea,select';
  const refresh = (el) => { // a colour on its way to another would be read wrong
    const was = el.style.transition;
    el.style.transition = 'none'; judge(el); el.style.transition = was;
  };
  const judge = (el) => {
    if (el.dataset.vivid === 'soft' && isInk(rgb(getComputedStyle(el).color))) return;
    if (el.dataset.vivid) { delete el.dataset.vivid; el.style.removeProperty('filter'); }
    if (el.closest('.curtain,.sound-hint') || el.matches('.ch,option') || el.matches(MEDIA) || el.closest('svg,.cham') || el.parentElement?.closest('[data-vivid]')) return;
    const cs = getComputedStyle(el), back = el.matches(LOUD) ? null : rgb(cs.backgroundColor), ink = rgb(cs.color);
    if (!ink || cs.filter !== 'none' || cs.backgroundImage !== 'none') return;
    const filled = back && (vivid(back) || el.matches('.burger')) && !el.matches('[class*="skin-"]');
    if (!filled && isInk(ink) && !el.closest('.card[data-ground]')) {
      if (!hasWords(el)) return;
      if (back || el.querySelector(MEDIA) || $$('*', el).some((x) => { const s = getComputedStyle(x); return s.color !== cs.color || rgb(s.backgroundColor); })) { split(el); return; }
      el.style.filter = `url(#${el.closest('a') ? 'links' : 'words'}-to-white)`; el.dataset.vivid = 'soft';
      return;
    }
    const ring = !back && /inset/.test(cs.boxShadow); // an outlined button: the line has the colour of the words
    const link = (pale(ink) && el.closest('a')) || el.closest('.card[data-ground]'); // pale links turn grey, and the dark words of a pale card light
    if (!filled) { // accent words, links and outlined buttons, straight on a loud section
      if (link && !back && mixed(el)) { split(el); return; }
      if (back || !(vivid(ink) || ring || link) || !hasWords(el)) return;
      for (let up = el; ; up = up.parentElement) { if (!up || up === document.body) return; if (up.matches(LOUD) || up.matches('.nav:not(.soft)') || 'ground' in up.dataset) break; if (up.matches('[class*="skin-"]') || rgb(getComputedStyle(up).backgroundColor)) return; }
    }
    if ((el.querySelector(MEDIA) && !el.matches('.sound')) || $$('*', el).some((x) => { const s = getComputedStyle(x); return s.color !== cs.color || rgb(s.backgroundColor); })) return;
    const glow = filled && cs.boxShadow !== 'none' && !/inset/.test(cs.boxShadow);
    el.style.filter = filterFor(filled ? back : null, ink) + (glow ? ' drop-shadow(0 6px 10px rgb(31 21 82/.35))' : '');
    el.dataset.vivid = filled ? 'box' : 'words';
  };
  const all = (top = document.body) => {
    if (top.matches(LOUD)) ground(top); $$(LOUD, top).forEach(ground); $$('.card[class*="skin-"],.won .card-pic,.card-pic[style*=background]', top).forEach(ground);
    if (top.localName === 'img') { still(top); return; }
    $$('img', top).forEach(still); [top, ...$$('*', top)].forEach(refresh);
  };

  $$('.waves').forEach(stripes); $$('svg.cham').forEach(chameleon); all();
  document.addEventListener('need', () => setTimeout(all, 50));
  new MutationObserver(() => refresh(document.querySelector('.burger'))).observe(root, { attributes: true, attributeFilter: ['class'] }); // .menu-open
  // What changes later: a pressed button, the menu label on another section, the next project
  let changed = new Set();
  new MutationObserver((list) => {
    if (!changed.size) setTimeout(() => { const now = changed; changed = new Set(); now.forEach((el) => { if (el.isConnected) all(el); }); }, 60);
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach((n) => { if (n.nodeType === 1 && !store.contains(n) && n.localName !== 'canvas' && !n.matches('.ch,.wd')) changed.add(n); else if (n.nodeType === 3 && n.data.trim() && !m.target.matches('samsung-words,.ch')) changed.add(m.target); });
      else if (m.target !== document.body && !m.target.matches('main')) (m.target.matches('.nav') ? $$('.burger,.byline', m.target) : [m.target]).forEach((n) => changed.add(n));
    }
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-pressed', 'aria-selected', 'aria-current'] });
})();
