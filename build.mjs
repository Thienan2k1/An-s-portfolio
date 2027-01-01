// Builds the static site into dist/. No dependencies: `npm run build`.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { PERSON as P, FIELDS, WALK, NEEDS, HOME, GLANCE, PROJECTS, BRAND, AWARD, CV, CHAT, NOTE } from './src/content.mjs';

// Change this if the site moves to its own domain.
const SITE = 'https://white-glacier-0aed41510.3.azurestaticapps.net';
const SIZES = JSON.parse(readFileSync('src/image-sizes.json', 'utf8'));
// No widows: the last two words of every text of three or more stay together, so a last line never holds one word.
// It runs on each finished page, so new content is covered too.
const NB = '\u00a0';
const glue = (html) => html.replace(/(<(script|style|title)\b[\s\S]*?<\/\2>)|>([^<>]+)(?=<)/g, (all, skip, tag, text) => {
  if (skip || text.trim().split(/\s+/).length < 3) return all;
  return `>${text.replace(/ (?=[^ \n]+\s*$)/, NB)}`;
});

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const used = new Set(['share.jpg']); // pictures the pages show; only these are published
const img = (file, alt = '', { cls = '', eager = false, focus = '' } = {}) => {
  used.add(`${file}.webp`);
  if (!SIZES[file]) throw new Error(`Missing image: static/img/${file}.webp (run "npm run images" after adding it)`);
  const [w, h] = SIZES[file];
  return `<img${cls ? ` class="${cls}"` : ''} src="img/${file}.webp" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? '' : ' loading="lazy"'} decoding="async"${focus ? ` style="object-position:${focus}"` : ''}>`;
};

// The chameleon keeps the 3D finish of An's original render: three picture layers, so the eye can move on its own.
// Two colour sets, one for soft sections and one for loud ones. CSS shows the set that stands out (--loud).
const layer = {
  head: (k) => `<image class="cham-a" href="logo/head-${k}.webp" x="140" y="140" width="760" height="790"/>`,
  body: (k) => `<image class="cham-b" href="logo/body-${k}.webp" x="140" y="140" width="760" height="790"/>`,
  eye: (k) => `<image class="cham-eye" href="logo/eye-${k}.webp" x="335" y="294" width="180" height="180"/>`,
};
const logo = (cls = '', { eye = false, parts = ['head', 'body', 'eye'] } = {}) => `<svg class="cham ${cls}" viewBox="140 140 760 790" aria-hidden="true"${eye ? ' data-eye' : ''}>${['soft', 'loud'].map((k) => `<g class="set-${k}">${parts.map((x) => layer[x](k)).join('')}</g>`).join('')}</svg>`;

// Every section is entirely soft (pale) or entirely loud (dark with hot lines). They take turns down each page.
const LOUD = new Set(['violet', 'cobalt', 'ink']);
const against = (skin, soft, loud) => (LOUD.has(skin) ? soft : loud);

// The signature: flowing, warped bands that carry one section's colour into the next. Drawn twice as wide as the screen so it can drift without a seam.
// The hot ones follow the visitor's skin (--l1 to --l4 in static/style.css).
const waves = (end, cls = '', step = 20) => {
  const W = 1200, H = 240, n = 9, colours = ['var(--l1)', '#4A1590', 'var(--l2)', '#2418A8', 'var(--l3)', '#4A1590', 'var(--l4)', '#2418A8'];
  const y = (i, x) => {
    const t = (x / W) * Math.PI * 2, k = i / (n - 1);
    return 40 + 188 * k ** 1.25 + (1 - k * 0.72) * (17 * Math.sin(t * 2 + i * 0.5) + 13 * Math.sin(t * 3 - i * 0.75 + 1)) - (1 - k) * 12 * Math.cos(t);
  };
  const edge = (i) => Array.from({ length: 2400 / step + 1 }, (_, j) => `${j ? 'L' : 'M'}${j * step} ${y(i, j * step).toFixed(1)}`).join('');
  return `<svg class="waves ${cls}" viewBox="0 0 ${W * 2} ${H}" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<path style="fill:${i === n - 1 ? end : colours[i % colours.length]}" d="${edge(i)}V${H + 2}H0Z"/>`).join('')}</svg>`;
};

// Hot flowing lines behind the loud sections. The tile repeats without a seam in both directions.
const lines = ([a, b, c3, d4, green] = ['#FF8A3D', '#FF5FA8', '#FFC23D', '#5FE0F0', '#C8F04A']) => {
  const W = 1600, H = 1000, colours = [a, b, c3, d4, b];
  const paths = [];
  [110, 445, 780].forEach((base, c) => colours.forEach((_, i) => {
    const colour = c === 1 && i === 2 ? green : colours[(i + c * 2) % 5];
    const y = (x) => {
      const t = (x / W) * Math.PI * 2;
      return base + 78 * Math.sin(t + c * 2.1) + 34 * Math.sin(2 * t + c * 1.3 + 0.6) + (i - 2) * (27 + 17 * Math.sin(t * 2 + c * 1.7));
    };
    [-H, 0, H].forEach((dy) => {
      const d = Array.from({ length: 81 }, (_, j) => `${j ? 'L' : 'M'}${j * 20} ${(y(j * 20) + dy).toFixed(1)}`).join('');
      paths.push(`<path d="${d}" stroke="${colour}" stroke-width="38" opacity=".13"/><path d="${d}" stroke="${colour}" stroke-width="${[9, 13, 7, 11, 6][i]}"/>`);
    });
  }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill="none">${paths.join('')}</svg>`;
};

const title = (lines, tag = 'h2', cls = '') => `<${tag} class="title ${cls}">${lines.map((l) =>
  Array.isArray(l) ? `<span class="label"><span>${esc(l[0])}</span></span>` : `<span class="line">${esc(l)}</span>`).join(' ')}</${tag}>`;

const btn = (href, text, cls = '') => `<a class="btn ${cls}" href="${href}"${/^http/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${esc(text)}</a>`;

// Inside a room the cards take the opposite kind of skin, so they stand out from it.
const CARD_SKINS = { soft: ['blush', 'sky', 'cream', 'lilac', 'haze', 'sky'], loud: ['violet', 'cobalt', 'ink', 'violet'] };

// A project's description. A slogan that opens it stands on its own line and only breaks between sentences.
// A short last sentence stays in one piece: it is the turn of the line
const clause = (s) => { const [, a, b] = s.match(/^(.*) (\S+, \S+ \S{1,12}[.?!])$/) || s.match(/^(.*,) ([^,]{3,16}[.?!])$/) || []; return b ? `${esc(a)} <span class="say">${esc(b)}</span>` : esc(s); }; // nor does a short end after a comma break
const turned = (s) => { const [, a, b] = s.match(/^(.*[.?!]) ([^.?!]{3,30}[.?!])$/) || []; return b ? `${clause(a)} <span class="say">${esc(b)}</span>` : clause(s); };
const intro = ({ desc, slogan }) => (slogan ? `${slogan.match(/[^.]+\./g).map((s) => `<span class="say">${esc(s.trim())}</span>`).join(' ')}${desc ? `<br>${turned(desc)}` : ''}` : turned(desc));
// What kind of work it is, said on every card and at the top of every project
const made = (p, tag = 'span') => `<${tag} class="made">${esc(p.made)}</${tag}>`;
const card = (slug, skin, eager = false) => {
  const p = PROJECTS[slug];
  return `<a class="card skin-${skin}${p.award ? ' won' : ''}${p.pair ? ' paired' : ''}" href="${slug}.html" data-slug="${slug}"${p.camo ? ` data-camo="${p.camo}" data-hue="${p.hue}"` : ''}>
<span class="card-face"></span>
<span class="card-pic"${p.whole ? ` style="--whole:contain;background:${p.whole}"` : ''}>${p.frames ? `<span class="frames">${p.frames.map((f) => img(f, '')).join('')}</span>` : img(p.cover, '', { cls: 'card-photo', focus: p.focus })}${p.pair ? img(p.pair, '', { cls: 'card-photo card-pair' }) : ''}${p.award ? img(p.award, p.badge, { cls: 'card-award' }) : ''}${p.front ? `<span class="front">${img(p.front, '')}</span>` : ''}</span>
<span class="card-text">${p.badge ? `<span class="medal">${esc(p.badge)}</span>` : ''}<strong>${esc(p.title)}</strong><small>${esc(p.role)}</small>${made(p)}</span></a>`;
};

const MENU = [
  ['index.html', 'Home', null, 'violet'],
  ['about.html', 'About', null, 'haze'],
  ...FIELDS.map((f) => [`${f.slug}.html`, f.short, f.pic, f.skin]),
  ['#contact', 'Contact', null, 'ink'],
];

// Link preview pictures: static/share/<page>.jpg, or img/share.jpg when a page has none.
const shareImage = (file) => {
  const f = `share/${file.replace('.html', '.jpg')}`;
  return existsSync(`static/${f}`) ? f : 'img/share.jpg';
};

// Which menu item a page belongs to: a project belongs to its room, and The Creative Assets to About.
const menuOf = (file) => {
  const slug = file.replace('.html', ''), room = FIELDS.findLast((f) => f.projects.includes(slug));
  return MENU.findIndex(([h]) => h === (room ? `${room.slug}.html` : slug === BRAND.slug ? 'about.html' : file));
};

// The jungle, bottom right. It stays hidden until static/sound.js has loaded. A page about violence at home stays silent.
const soundOf = (file) => (file === 'womens-aid.html' ? '' : `<button class="sound" type="button" data-src="sound/habitat.mp3" data-stones="sound/stones.mp3" aria-label="Jungle sound" aria-pressed="false" hidden><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12.5h5l7-6v19l-7-6H5z" fill="currentColor" stroke="none"/><g class="waves-on"><path d="M20.500 12.500a5 5 0 0 1 0 7"/><path d="M23.800 9.300a9.500 9.500 0 0 1 0 13.400"/></g><path class="cross" d="M21.500 12.500l7 7m0-7l-7 7"/></svg></button>`);

// Its hint takes turns with the chameleon's. Beside the button where there is room, or else in the line under the chameleon.
const soundLine = '<p class="hint sound-hint" aria-hidden="true"><span class="hint-touch">Tap the speaker, hear my jungle.</span><span class="hint-mouse">Click the speaker, hear my jungle.</span><span class="hint-done">Welcome to the jungle.</span></p>';
const soundHint = '<p class="hint sound-hint beside" aria-hidden="true"><span>Click me, hear my jungle.</span><span class="hint-done">Welcome to the jungle.</span></p>';

// The chat stays hidden until static/chat.js has loaded: it cannot work without scripts.
const chat = `<div class="chat" data-email="${P.email}" hidden>
<button class="chat-open" type="button" aria-expanded="false" aria-controls="chat"><img src="icon.png" alt="" width="40" height="40"><span>${esc(CHAT.button)}</span></button>
<section class="chat-box skin-haze" id="chat" role="dialog" aria-label="${esc(CHAT.title)}" hidden>
<header><h2>${esc(CHAT.title)}</h2><button class="chat-close" type="button" aria-label="Close the chat"></button></header>
<div class="chat-log" role="log" tabindex="0" aria-label="Messages" data-lenis-prevent><p class="bot">${esc(CHAT.hello)}</p>
<div class="chat-ideas">${CHAT.ideas.map((x) => `<button type="button"${/[^\x00-\x7f]/.test(x) ? ' lang="vi"' : ''}>${esc(x)}</button>`).join('')}</div></div>
<form><input name="question" maxlength="500" autocomplete="off" enterkeyhint="send" required aria-label="Your question" placeholder="${esc(CHAT.placeholder)}"><button class="chat-send" type="submit" aria-label="Send"></button></form>
<p class="chat-note">${esc(CHAT.note)}</p>
</section></div>`;

// The message form in the footer. It stays hidden until static/contact.js has loaded: it cannot work without scripts.
const said = (k) => esc(NOTE[k].replace('{email}', P.email));
const note = (needs) => `<form class="note skin-haze" id="write" aria-label="Write to An" data-unfinished="${said('unfinished')}"${needs ? ` data-first="${esc(JSON.stringify(Object.fromEntries(Object.entries(NEEDS).map(([k, x]) => [k, x.first]))))}"` : ''} data-sent="${said('sent')}" data-busy="${said('busy')}" data-wrong="${said('wrong')}" data-failed="${said('failed')}" hidden>
<p class="note-why"><b>${esc(NOTE.open).replace('senior', '<span class="whole">$&</span>')}</b> ${esc(NOTE.why)}</p>
<label>${esc(NOTE.name)}<input name="name" maxlength="100" autocomplete="name" required></label>
<label>${esc(NOTE.email)}<input name="email" type="email" maxlength="200" autocomplete="email" required></label>
<label class="note-wide">${esc(NOTE.message)}<textarea name="message" maxlength="3000" rows="5" required aria-describedby="note-help" data-lenis-prevent></textarea></label>
<p class="note-help" id="note-help">${esc(NOTE.help)}</p>
<div class="note-extra" aria-hidden="true"><input name="extra" tabindex="-1" autocomplete="off"></div>
<div class="note-end"><button class="btn" type="submit">${esc(NOTE.send)}</button><p class="note-said" role="status"></p></div>
</form>`;

const BYLINE = `<a class="byline" href="about.html"><strong>${esc(P.name)}</strong>${esc(P.role)}</a>`; // on wide screens it sits in the bar, on phones in the page
// The visitor's skin is set before the first paint. The page about violence at home keeps its own calm colours.
const NEED = Object.keys(NEEDS).join('|');
const early = (calm) => `<script>document.documentElement.classList.add('js')${calm ? '' : `;try{const d=document.documentElement,h=/^#need-(${NEED})$/.exec(location.hash),n=h?h[1]:sessionStorage.need;if(/^(${NEED})$/.test(n))d.dataset.need=n}catch{}`}</script>`;
// Samsung Internet dims pictures in its dark mode, never a canvas (static/samsung.js). Its chameleon on the curtain is drawn here, before anything shows:
// from the pixels that an earlier page has kept, because a picture would come a moment late and blink. On the very first page there are none yet: it fades in.
// willReadFrequently keeps the two canvases out of the graphics chip, which may show them a moment late.
// #curtain-ready: browsers show nothing of a page before this point (see the link in the head), or the plain picture would show first, go, and come back.
const rider = `<script>if (/SamsungBrowser/.test(navigator.userAgent)) { const r = document.querySelector('.rider'), c = document.createElement('canvas'), soon = { willReadFrequently: true }, p = c.getContext('2d', soon), W = 348, H = 362, url = getComputedStyle(r).backgroundImage.slice(5, -2);
c.width = W; c.height = H; c.style.cssText = 'display:block;width:100%;height:100%'; const key = 'rider' + url.length; let kept; try { kept = localStorage[key]; } catch {}
r.style.background = 'none'; r.append(c);
const sheet = r.parentElement, v = document.createElement('canvas'), q = v.getContext('2d', soon); v.width = v.height = 2; q.fillStyle = '#4A1590'; q.fillRect(0, 0, 2, 2); v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; sheet.style.setProperty('background', 'none', 'important'); sheet.prepend(v);
if (kept && kept.length === W * H * 4) { const d = p.createImageData(W, H); for (let i = 0; i < kept.length; i++) d.data[i] = kept.charCodeAt(i); p.putImageData(d, 0, 0); }
else { c.style.opacity = 0; const i = new Image(); i.src = url; i.decode().then(() => { p.drawImage(i, 0, 0, W, H); c.style.opacity = 1; c.animate({ opacity: [0, 1] }, 220); const d = p.getImageData(0, 0, W, H).data; let s = ''; for (let k = 0; k < d.length; k += 8192) s += String.fromCharCode(...d.subarray(k, k + 8192)); localStorage[key] = s; }).catch(() => {}); } }</script><i id="curtain-ready" hidden></i>`;
const page = ({ file, name, desc, skin, body }) => {
  const calm = file === 'womens-aid.html';
  const here = menuOf(file), art = Math.max(here, 0);
  const own = PROJECTS[file.replace('.html', '')], camo = own?.camo?.split(' '); // a project's page wears the colours of the project
  const html = `<!doctype html>
<html lang="en" style="color-scheme:only light${camo ? `;${camo.map((c, i) => `--l${i + 1}:${c}`).join(';')};--lines:url(lines-${file.replace('.html', '.svg')});--h-loud:${own.hue}deg;--h-soft:${own.hue % 320 ? 280 : own.hue}deg` : ''}">
<head>
<meta charset="utf-8">${file === 'index.html' ? `
<script>/* The home page also answers at /an-bui-portfolio. A slash at the end would send every file name on this page to a folder that is not there. What comes after it is a page of its own. */{const m = /^\\/an-bui-portfolio\\/+(.*)$/.exec(location.pathname); if (m && m[1]) location.replace('/' + m[1] + location.search + location.hash); else if (m) history.replaceState(null, '', '/an-bui-portfolio' + location.search + location.hash);}</script>` : ''}
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${esc(name ? `${name} | An Bui` : 'An Bui | Creative Designer')}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(name ? `${name} | An Bui` : 'An Bui | Creative Designer')}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}/${file === 'index.html' ? '' : file.replace('.html', '')}">
<link rel="canonical" href="${SITE}/${file === 'index.html' ? '' : file.replace('.html', '')}">
<meta property="og:image" content="${SITE}/${shareImage(file)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2418A8">
<link rel="icon" href="icon.png" type="image/png">
<link rel="preload" href="logo/head-loud.webp" as="image">
<link rel="preload" href="logo/body-loud.webp" as="image">
<link rel="preload" href="fonts/lexend-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${early(calm)}
<link rel="expect" href="#curtain-ready" blocking="render">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="pages.css">
<link rel="stylesheet" href="chat.css">
<link rel="stylesheet" href="sound.css">
<link rel="stylesheet" href="contact.css">
</head>
<body class="skin-${skin}${file === 'index.html' ? ' home' : file === 'about.html' ? ' about' : ''}">
<a class="skip" href="#main">Skip to content</a>
<div class="curtain" aria-hidden="true"><div class="sheet skin-violet">${waves('#4A1590', 'lead', 40)}<i class="rider"></i>${waves('#4A1590', 'trail', 40)}</div></div>
${rider}
<header class="nav">
<a class="nav-logo" href="index.html" aria-label="An Bui, home">${logo()}</a>
${PROJECTS[file.replace('.html', '')] ? BYLINE : ''}
<button class="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i><i></i><i></i></button>
<nav class="links" aria-label="Main">${MENU.map(([h, t], i) => (i ? `<a href="${h}"${i === here ? ` aria-current="${h === file ? 'page' : 'true'}"` : ''}>${esc(t)}</a>` : '')).join('')}</nav>
</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" inert>
<nav class="menu-list skin-haze"><ul>${MENU.map(([h, t], i) => `<li><a href="${h}" data-i="${i}"${i === here ? ` aria-current="${h === file ? 'page' : 'true'}"` : ''}>${esc(t)}</a></li>`).join('')}</ul></nav>
<div class="menu-art" aria-hidden="true">${MENU.map(([, , cut, s], i) => `<div class="skin-${s}${i === art ? ' on' : ''}" data-i="${i}">${cut ? img(cut) : logo('', { eye: true })}</div>`).join('')}</div>
</div>
<main id="main" tabindex="-1">
${body}
</main>
<div class="to-footer" aria-hidden="true">${waves('#3A1585')}</div>
<footer class="footer skin-ink${file === 'womens-aid.html' ? ' calm' : ''}" id="contact" data-skin${calm ? '' : ' data-living'}>
${file === 'index.html' ? `${title(['Art is my', ['first language.']])}<p class="lede">${esc(P.bio)}</p>${btn('about.html', 'About An', 'round')}` : file === 'womens-aid.html' ? title(['Write', ['to An']]) : title(['Got a', ['new brief?']])}
${note(!calm)}
<a class="btn mail" href="mailto:${P.email}">${P.email}</a>
<div class="socials">${btn(P.behance, 'Behance', 'round')}${btn(P.linkedin, 'LinkedIn', 'round')}</div>
<div class="footer-grid">
<ul><li><a href="index.html">Home</a></li><li><a href="about.html">About</a></li><li><a href="index.html#rooms">All projects</a></li></ul>
<ul><li><a href="tel:${P.phone.replace(/ /g, '')}">${P.phone}</a></li><li>${esc(P.place)}</li></ul>
</div>
${logo('footer-cham', { eye: true })}
<p class="copy">&copy; Copyright ${new Date().getFullYear()} AN BUI. All rights reserved</p>
</footer>
${chat}
${soundOf(file)}${file === 'index.html' ? soundHint : ''}
<script src="vendor/gsap.min.js" defer></script>
<script src="vendor/ScrollTrigger.min.js" defer></script>
<script src="vendor/lenis.min.js" defer></script>
<script src="samsung.js" defer></script>
<script src="lines.js" defer></script>
<script src="contact.js" defer></script>
<script src="app.js" defer></script>
<script src="chat.js" defer></script>
<script src="sound.js" defer></script>
</body>
</html>
`;
  writeFileSync(`dist/${file}`, glue(html));
};

// Numbered dividers, like the tabs of a folder: they show how many rooms there are and which one is open.
const tab = (f, href, skin, cls = '') => `<a class="tab skin-${skin} ${cls}" href="${href}" style="--n:${FIELDS.indexOf(f)}"><b>${FIELDS.indexOf(f) + 1}</b>${esc(f.short)}</a>`;
const tabs = (open, href, skin) => `<nav class="tabs" aria-label="Rooms">${FIELDS.map((x) => tab(x, href(x), x === open ? skin : x.skin, x === open ? 'open' : 'shut')).join('')}</nav>`;

const words = (s) => s.split(' ').map((w) => `<span class="w">${esc(w)}</span>`).join(' ').replace(/ (?=<span class="w">[^ ]+$)/, NB);

// Tells newcomers that the chameleon changes colour. app.js fades it in on every page load, until the first change.
// Two lines on a phone, one on a wide screen. The chimes need the sound, so the line says so while it is off (sound.css picks)
const line = (cls, verb) => `<span class="hint-${cls}"><i>${verb} me, I change colour. <br><b>With sound on, I play stone chimes.</b></i><i>${verb} me, I change colour <br>and play stone chimes.</i></span>`;
const hint = `<p class="hint" aria-hidden="true">${line('touch', 'Tap')}${line('mouse', 'Hover')}<span class="hint-done">Works on every chameleon here.</span></p>`;

// The needs, as links into the folder (the hero) or as switches that stay beside it (the folder)
const NEEDLIST = Object.entries(NEEDS);
const span = (s) => esc(s).replace(/[A-Z][a-z]{2}(?: \d{4})? - (?:[A-Z][a-z]{2} \d{4}|Present)/g, '<span class="whole">$&</span>'); // a stretch of time never breaks
const glance = () => `<dl class="glance">${GLANCE.map((g) => `<div><dt>${esc(g.k)}</dt><dd>${g.k === 'Languages' ? g.v.split(', ').map((x) => `<span class="own-line">${esc(x)}</span>`).join(' ') : span(g.v)}</dd></div>`).join('')}<div><dt>Contact</dt><dd><a href="mailto:${P.email}">${P.email}</a><span class="own-line"><a href="${P.linkedin}" target="_blank" rel="noopener">LinkedIn</a> <a href="${P.behance}" target="_blank" rel="noopener">Behance</a></span></dd></div></dl>`;
// What the Ads room says to each need. Scripts show one answer at a time; without them all are there to read.
const answers = `<div class="answer" data-for="none"><p>${esc(HOME.start).replace('Close-Up', '<span class="whole">$&</span>')}</p></div>
${NEEDLIST.map(([k, n]) => `<div class="answer" id="need-${k}" data-for="${k}" tabindex="-1"><h3><span>${esc(n.title.split(' ')[0])}</span> <b>${esc(n.title.split(' ').slice(1).join(' '))}</b></h3><p>${n.text.match(/[^.]+\./g).map((s) => `<span class="sent">${esc(s.trim()).replace('The North Face', `The${NB}North${NB}Face`)}</span>`).join(' ')}</p><ol class="picks">${n.picks.map((s) => `<li><a href="${s}.html">${esc(PROJECTS[s].title)}</a></li>`).join('')}</ol></div>`).join('\n')}`;
// The picture that hides in the lines behind an answer: the first project of that answer, wide and tall
const bloom = (slug) => {
  const wide = existsSync(`static/img/bloom-${slug}.webp`) ? `bloom-${slug}` : PROJECTS[slug].cover, tall = `bloom-${slug}-phone`;
  used.add(`${wide}.webp`); used.add(`${tall}.webp`);
  return `data-wide="img/${wide}.webp" data-tall="img/${tall}.webp"`;
};
const home = () => `
<section class="hero skin-violet" data-skin data-living>
<button class="hero-cham" type="button" aria-label="Change the chameleon's colours">${logo('', { eye: true })}</button>
<div class="hints">${hint}${soundLine}</div>
${title(["I'm An Bui", ['Creative Designer']], 'h1')}
<div class="bill"><p class="lede shout"><span>${esc(HOME.offer[0])}</span><a class="peek" href="${HOME.peek.to}" aria-controls="peek">${HOME.offer[1].replace(/^(\S+ )(.*)$/, (m, a, b) => `<span>${esc(a)}</span><span>${esc(b)}${HOME.offer[2]}</span>`)}</a></p>
<div class="facts"><a class="award" href="${AWARD.project}.html">${AWARD.text.replace('Vietnam Young ', 'Vietnam <br class="tiny">Young <br class="slim">').replace('2023, ', '2023, <br class="wide tiny">')}</a><p class="names">${HOME.names.replace(' at ', ' <br class="slim">at ')}</p></div></div>
<div class="peek-card" id="peek" hidden><button class="peek-close" type="button" aria-label="Close the picture">×</button>${img(HOME.peek.pic, HOME.peek.alt)}<p>${esc(HOME.peek.text)} <a href="${HOME.peek.to}">${esc(HOME.peek.link)}</a></p></div>
<div class="ask" role="group" aria-labelledby="ask-q"><p class="open-to">${esc(P.open)}.</p><p class="ask-q" id="ask-q">${esc(HOME.ask)}</p>
<ul class="needs">${NEEDLIST.map(([k, n]) => `<li><a class="btn need" href="#need-${k}" data-need-pick="${k}" ${bloom(n.picks[0])}>${esc(n.ask)}</a></li>`).join('')}</ul></div>
</section>

<section class="habitat skin-haze" id="work" data-skin>
${title(['Welcome to', ['my habitat']])}
<p>${P.motto.match(/[^.]+\./g).map((x) => `<span>${esc(x.trim())}</span>`).join(' ')}</p>
</section>

<div class="rooms skin-haze" id="rooms" data-skin>
<div class="switch" role="group" aria-label="${esc(HOME.ask)}" hidden><span aria-hidden="true">${esc(HOME.ask)}</span>${NEEDLIST.map(([k, n]) => `<button class="chip" type="button" data-need-pick="${k}" aria-pressed="false">${esc(n.ask)}</button>`).join('')}</div>
${tabs(FIELDS[0], (x) => `#room-${x.slug}`, FIELDS[0].skin)}
<p class="unseen" id="need-said" role="status"></p>
<div class="folder" data-picks="${esc(JSON.stringify(Object.fromEntries(NEEDLIST.map(([k, n]) => [k, n.picks]))))}" data-stamps="${esc(JSON.stringify(HOME.stamps))}">
${FIELDS.map((f, i) => `<section class="room room-body skin-${f.skin}${i ? '' : ' open'}" id="room-${f.slug}" aria-label="${esc(f.short)}">
<div class="room-head${i ? '' : ' asks'}"><span class="room-n">${i + 1}<i>/${FIELDS.length}</i></span><h2>${esc(f.short)}</h2><p class="room-line">${esc(f.line)}</p>${i ? '' : answers}<div class="room-go">${btn(`${f.slug}.html`, `See all ${f.projects.length}`)}${i ? '' : `<button class="clear" type="button">${esc(HOME.clear)}</button>`}</div></div>
<div class="room-cards n${f.projects.length}${f.top ? ' best' : ''}" tabindex="0" role="region" aria-label="${esc(f.short)} projects" data-drag>${f.projects.map((s, n) => card(s, against(f.skin, CARD_SKINS.soft[n], CARD_SKINS.loud[n]))).join('\n')}</div>
</section>`).join('\n')}
</div></div>`;

const cvAward = () => {
  const a = CV.award, [first, ...rest] = AWARD.text.split(', ');
  return `<article class="cv-award skin-violet"><div class="cv-plaque">${img(a.pic, a.alt)}</div>
<div class="cv-award-text"><h2>Award</h2><h3><b>${esc(first)},</b> ${rest.map((x) => esc(x)).join(', ')}</h3>
<p class="cv-role">${esc(a.role)}<span>${esc(a.when)}</span></p>${a.text.map((x) => `<p>${esc(x)}</p>`).join('')}
${btn(`${AWARD.project}.html`, 'See the campaign')}</div></article>`;
};

const timeline = ([group, items]) => `<div class="cv-group"><h2>${esc(group)}</h2><ol class="cv-line">${items.map((t) => `<li><h3>${esc(t.what)}</h3><div>${t.roles.map(([r, when]) => `<p class="cv-role">${esc(r)}${when ? `<span>${esc(when)}</span>` : ''}</p>`).join('')}${t.text ? `<ul>${t.text.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${t.links ? `<p class="cv-links">${t.links.map(([l, s]) => `<a href="${/^http/.test(s) ? `${s}" target="_blank" rel="noopener` : `${s}.html`}">${esc(l)}</a>`).join('')}</p>` : ''}${t.quote ? `<figure class="cv-quote"><blockquote>“${esc(t.quote[0])}”</blockquote><figcaption><b>${esc(t.quote[1])}</b>, <span>${esc(t.quote[2])}</span></figcaption></figure>` : ''}</div></li>`).join('')}</ol></div>`;
const about = () => `
<section class="about-hero skin-haze" data-skin>
<div class="about-top">${title(['About', ['An Bui']], 'h1')}
<div class="about-art">${logo('', { eye: true })}</div></div>
<h2 class="unseen">At a glance</h2>
${glance()}
</section>
<section class="fill skin-violet" data-skin><div class="intro" data-fill><h2>${words(BRAND.about[0])}</h2><p class="intro-line">${BRAND.about[1].map((x) => `<span>${words(x)}</span>`).join(' ')}</p><p class="intro-end">${BRAND.about[2].map((x) => `<span>${words(x)}</span>`).join(' ')}</p></div></section>
<section class="cv skin-cream" id="cv" data-skin>
${cvAward()}
${timeline(CV.timeline[0])}
<div class="cv-group"><h2>${esc(CV.voices.title)}</h2><div class="cv-voices">${CV.voices.list.map(([q, who, how]) => `<figure><blockquote>“${esc(q)}”</blockquote><figcaption><b>${esc(who)}</b>${esc(how)}</figcaption></figure>`).join('')}</div>
<p class="cv-links cv-more"><a href="${P.linkedin}" target="_blank" rel="noopener">${esc(CV.voices.link)}</a></p></div>
<div class="cv-group"><h2>What I bring</h2><dl class="cv-skills">${CV.skills.filter(([k]) => k !== 'Languages').map(([k, v]) => `<div><dt>${k}</dt><dd><ul>${v.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></dd></div>`).join('')}</dl></div>
${CV.timeline.slice(1).map(timeline).join('\n')}
</section>
<section class="why skin-cobalt" data-skin>
<div class="why-text">${title(['Why a', ['chameleon?']])}
<p class="lede">${BRAND.why.split('\n').map((l) => `<span class="pair">${l.split('|').map((x) => `<span class="turn">${esc(x.trim())}</span>`).join(' ')}</span>`).join(' ')}</p>
${btn(`${BRAND.slug}.html`, 'See how the logo was made')}</div>
<div class="why-art">${logo('', { eye: true })}</div>
</section>`;

const field = (f) => `
<section class="field-hero pic-hero skin-${f.skin}" data-skin>
${title([f.title || f.short, [f.tag]], 'h1', [f.title?.length > 5 && 'wordy', f.tag.length > 9 && 'long'].filter(Boolean).join(' '))}
<div class="field-art${f.heroWhole ? ' whole-ad' : ''}" aria-hidden="true">${img(f.hero, '', { eager: true, focus: f.heroFocus })}</div>
<p class="sell">${esc(f.sell)}</p>
${tabs(f, (x) => `${x.slug}.html`, against(f.skin, 'haze', 'violet'))}
</section>
<section class="works w${f.projects.length} skin-${against(f.skin, 'haze', 'violet')}" data-skin>
${f.projects.map((s, i) => `<article class="work${i < (f.top || 0) ? ' top' : ''}">${card(s, PROJECTS[s].skin)}<div class="work-text"><p>${intro(PROJECTS[s])}</p>${btn(`${s}.html`, PROJECTS[s].go)}</div></article>`).join('\n')}
</section>
<section class="others skin-cream" data-skin><p>Other rooms</p>${FIELDS.filter((x) => x !== f).map((x) => btn(`${x.slug}.html`, x.short)).join('')}</section>`;

// plain: a book whose button stands beside it, so nothing covers its cover
const media = (url, poster, label, kind, focus = '', plain = false) => `<a class="media ${kind}" href="${url}" target="_blank" rel="noopener" data-embed="${url}" data-title="${esc(label)}"${plain ? ' tabindex="-1" aria-hidden="true"' : ''}>${img(poster, '', { focus })}${plain ? '' : `<span class="btn">${esc(label)}</span>`}</a>`;

// Someone else's page in a window that scrolls. Live where the site allows it; pictures of the page where it does not.
const site = (url, name, still) => `<div class="site${still.pages ? ' paged' : ''}" data-site>
<div class="site-bar"><i></i><i></i><i></i><span>${esc(url.replace(/^https:\/\//, '').replace(/\/$/, ''))}</span><a href="${url}" target="_blank" rel="noopener">Open page</a></div>
<div class="site-view">${still.pages
  ? `<div class="site-page" tabindex="-1" role="region" aria-label="${esc(name)} page" data-lenis-prevent>${still.pages.map((x, i) => img(x, `The ${name} project page, part ${i + 1} of ${still.pages.length}`)).join('')}</div>`
  : still.top
  ? `<div class="site-page" tabindex="-1" role="region" aria-label="${esc(name)} page" data-lenis-prevent>${img(still.top, `Top of the ${name} site`)}<video muted loop playsinline preload="none" src="video/${still.loop}.mp4" poster="img/adidas-cover.webp" data-loop aria-hidden="true"></video>${img(still.rest, `The rest of the ${name} home page`)}</div>`
  : `<iframe src="${url}" title="${esc(name)} page" loading="lazy" tabindex="-1" sandbox="allow-scripts allow-same-origin allow-popups" referrerpolicy="strict-origin-when-cross-origin"></iframe>${img(still.front, `The ${name} page`, { cls: 'site-front' })}`}
<button class="site-go" type="button" aria-label="Scroll this page: ${esc(name)}"><span class="btn">Scroll this page</span></button></div>
${still.note ? `<p class="site-note">${esc(still.note)}</p>` : ''}</div>`;

// A phone banner always sits in a phone frame
const phone = (f, alt) => `<figure class="phone">${img(`${f}-phone`, alt)}</figure>`;
const ratio = (f) => (SIZES[f][0] / SIZES[f][1]).toFixed(3);
const headed = (h, p = '', id = '') => `<div class="part"${id ? ` id="${id}"` : ''}>${title([h], 'h2', 'small')}${p ? `<p class="copytext">${esc(p)}</p>` : ''}</div>`;
const kinds = {
  h: ([, h, p, id]) => headed(h, p, id),
  p: ([, t]) => `<p class="copytext">${esc(t)}</p>`,
  video: ([, url, poster, label, focus, shape]) => media(url, poster, label, shape ? `video ${shape}` : 'video', focus),
  // The film plays on the page. Phones get the tall cut (see app.js).
  film: ([, wide, tall, poster]) => { used.add(`${poster}.webp`); used.add(`${poster}-phone.webp`); return `<div class="film"><video controls playsinline preload="none" src="video/${wide}.mp4" data-phone="video/${tall}.mp4" poster="img/${poster}.webp" data-phone-poster="img/${poster}-phone.webp" aria-label="The film"></video><button class="btn film-go" type="button" hidden>Play the film</button></div>`; },
  walk: ([, file, poster, label, h, p]) => { used.add(`${poster}.webp`); return `<div class="lead walk"><div class="film wide"><video controls muted playsinline preload="none" src="video/${file}.mp4" poster="img/${poster}.webp" aria-label="${esc(label)}"></video><button class="btn film-go" type="button" hidden>${esc(label)}</button></div><div class="lead-text">${title([h], 'h2', 'small')}<p>${esc(p)}</p></div></div>`; },
  site: ([, url, name, still]) => site(url, name, still),
  link: ([, label, url]) => `<p>${btn(url, label, 'ghost')}</p>`,
  // Pictures of one height, side by side: each takes the width its shape needs
  moments: ([, list]) => `<div class="moments">${list.map(([f, at, cap, alt]) => `<figure><button type="button" data-at="${at}" aria-label="Play the film from: ${esc(cap.replace('.', ''))}">${img(f, alt)}</button><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div>`,
  // One idea in several places: picture, name, one sentence
  steps: ([, list]) => `<ol class="steps" tabindex="0" aria-label="One idea, ${list.length} places">${list.map(([f, name, say, alt]) => `<li>${img(f, alt)}<h3>${esc(name)}</h3><p>${esc(say)}</p></li>`).join('')}</ol>`,
  row: ([, pics, cls = '']) => `<div class="row ${cls}">${pics.map(([f, alt, cap, ar, focus]) => `<figure${f.endsWith('-phone') ? ' class="phone"' : ''} style="--ar:${ar || ratio(f)}">${img(f, alt, { focus })}${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`).join('')}</div>`,
  banner: ([, f, alt, cls = '']) => `<div class="row banner wide-only ${cls}"><figure style="--ar:${ratio(f)}">${img(f, alt)}</figure>${phone(f, 'The same banner on a phone').replace('<figure class="phone"', `<figure class="phone wide-only" style="--ar:${ratio(`${f}-phone`)}"`)}</div>`,
  // On phones: every phone banner, to swipe. On wide screens: only those that do not already stand beside their web banner.
  phones: ([, list, name], p) => {
    const paired = new Set(p.blocks.flatMap((b) => (b[0] === 'banner' ? [b[1]] : b[0] === 'row' ? b[1].map(([f]) => f.replace(/-phone$/, '')).filter((f, i, a) => b[1][i][0].endsWith('-phone')) : []))), all = list.every(([f]) => paired.has(f));
    return `<div class="phones${all ? ' small-only' : ''}${list.length > 1 ? '' : ' one'}" ${list.length > 1 ? `tabindex="0" role="region" aria-label="${esc(name)} phone banners" data-drag` : ''}>${list.map(([f, alt]) => phone(f, `Phone banner: ${alt}`).replace('class="phone"', `class="phone${paired.has(f) ? ' small-only' : ''}"`)).join('')}</div>`;
  },
  fit: ([, { file, alt, h, parts }]) => {
    const marks = (k) => parts.map((x, i) => `<b class="mark" aria-hidden="true" style="left:${x[k][0]}%;top:${x[k][1]}%">${i + 1}</b>`).join('');
    return `<div class="fit"><figure class="fit-wide" style="--ar:${ratio(file)}">${img(file, alt)}${marks(2)}</figure><figure class="fit-phone phone" style="--ar:${ratio(`${file}-phone`)}">${img(`${file}-phone`, 'The same banner on a phone')}${marks(3)}</figure>
<div class="fit-text"><h3>${esc(h)}</h3><ol>${parts.map(([t, say]) => `<li><b>${esc(t)}</b><span>${esc(say)}</span></li>`).join('')}</ol></div></div>`;
  },
  reel: ([, list, name, cls = '']) => `<div class="reel ${cls}" tabindex="0" role="region" aria-label="${esc(name)}" data-drag>${list.map(([f, alt]) => `<figure${f.endsWith('-phone') ? ' class="tall"' : ''} style="--ar:${ratio(f)}">${img(f, alt)}</figure>`).join('')}</div>`,
  grid: ([, list, label]) => `<div class="grid6" tabindex="0" role="region" aria-label="${esc(label)}s" data-drag>${list.map((f, i) => `<figure>${img(f, `${label} ${i + 1}`)}</figure>`).join('')}</div>`,
  lead: ([, { media: m, focus, h, p, flip, button }]) => `<div class="lead${flip ? ' flip' : ''}${m[0] === 'book' ? ' booked' : ''}"><div class="lead-pic">${m[0] === 'img' ? `<figure>${img(m[1], m[2])}</figure>` : media(m[1], m[2], m[3], m[0], focus, m[0] === 'book')}</div><div class="lead-text">${title([h], 'h2', 'small')}<p>${esc(p)}</p>${m[0] === 'book' ? `<button class="btn" type="button" data-opens>${esc(m[3])}</button>` : button ? btn(button[1], button[0]) : ''}</div></div>`,
  // A book that waits closed, in a jacket of the project's own lines. It opens in the same place.
  jacket: ([, url, h, label, skin, say]) => `<a class="media book jacket skin-${skin}" href="${url}" target="_blank" rel="noopener" data-embed="${url}" data-title="${esc(label)}"><span class="jacket-name">${esc(h)}</span><b>${say.match(/[^.?]+[.?]/g).map((x) => `<span>${esc(x.trim())}</span>`).join(' ')}</b><span class="btn">${esc(label)}</span></a>`,
  notes: ([, list]) => `<dl class="notes">${list.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`,
  ads: ([, list]) => `<div class="ads">${list.map(([f, cap, alt, say]) => `<figure id="${f.replace('concept-', '')}">${img(f, alt)}<figcaption>${say ? `<b>${esc(say)}</b>` : ''}${esc(cap)}</figcaption></figure>`).join('')}</div>`,
  jump: ([, list]) => `<nav class="jump" aria-label="Brands">${list.map(([t, id]) => `<a class="chip" href="#${id}">${esc(t)}</a>`).join('')}</nav>`,
  proof: ([, x]) => `<div class="proof"><figure class="proof-plaque">${img(...x.plaque)}</figure><div class="proof-text">${title([x.h], 'h2', 'small')}<p class="pull">${esc(x.pull[0])}<b>${esc(x.pull[1])}</b></p><div class="proof-more"><figure>${img(x.news[0], x.news[2])}<figcaption>${esc(x.news[1])}</figcaption></figure><div><p>${esc(x.p)}</p><p><a class="textlink" href="${x.link[1]}" target="_blank" rel="noopener">${esc(x.link[0])}</a></p></div></div></div><div class="proof-pics">${x.pics.map(([f, cap, alt]) => `<figure><a href="img/${f}.webp" target="_blank" rel="noopener">${img(f, alt)}</a><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div></div>`,
  // Starts a new section in another skin, for work that needs a different mood.
  skin: ([, skin]) => `</section>\n<section class="story skin-${skin}" data-skin>`,
};
const block = (b, p) => { if (!kinds[b[0]]) throw new Error(`Unknown block type: ${b[0]}`); return kinds[b[0]](b, p); };

// The case in four lines, so nobody has to dig for what An did
const STRIP = [['brief', 'Brief'], ['idea', 'Idea'], ['part', 'My part'], ['proof', 'Proof'], ['feedback', 'Feedback']];
const strip = (p) => {
  if (!p.strip) return ''; // the first screen already says it all
  const cells = STRIP.filter(([k]) => p.strip[k]).sort((a, b) => (b[0] === 'idea') - (a[0] === 'idea')); // the idea is the headline
  return `<dl class="strip n${cells.length}${p.quiet ? ' quiet' : ''}">${cells.map(([k, t]) => `<div class="is-${k}"><dt>${t}</dt><dd${/[^\x00-\x7f]/.test(p.strip[k]) ? ' class="accents"' : ''}>${Array.isArray(p.strip[k]) ? p.strip[k].map(([who, say]) => `<span><i>${esc(who)}</i>${esc(say)}</span>`).join(' ') : esc(p.strip[k])}</dd></div>`).join('')}</dl>`;
};
const credits = (p) => (p.credits ? `<dl class="credits">${p.credits.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${[].concat(v).map((x) => (/ team$/i.test(x) ? `<b>${esc(x)}</b>` : esc(x))).join('<br>')}</dd></div>`).join('')}</dl>` : '');

// The walk through all the work: which project comes after which, for every need (the picks first, then the rest)
const walkOf = (need) => (need ? [...NEEDS[need].picks, ...WALK.filter((s) => !NEEDS[need].picks.includes(s))] : WALK);
const after = (slug, need) => { const w = walkOf(need); return w[w.indexOf(slug) + 1]; };
const nextCard = (slug) => (slug ? `<div class="next-big">${card(slug, PROJECTS[slug].skin)}<div class="work-text skin-${PROJECTS[slug].skin}">${btn(`${slug}.html`, PROJECTS[slug].go)}</div></div>`
  : `<div class="next-end"><p>${esc(NOTE.again)}</p>${btn('#contact', 'Write to An')}</div>`);

const project = (slug, p) => {
  const f = FIELDS.findLast((x) => x.projects.includes(slug));
  const isFilm = (b) => ['video', 'film', 'walk', 'jacket'].includes(b[0]) || (b[0] === 'lead' && b[1].media[0] !== 'img');
  const first = p.blocks.find(isFilm), label = first && (first[0] === 'film' ? 'Play the film' : ['video', 'walk', 'jacket'].includes(first[0]) ? first[3] : first[1].media[3]);
  // A project that starts with its film shows the film itself on the first screen
  const stage = first && first[0] === 'video' && first[2] === p.cover && !p.heroPic ? first : null;
  const next = after(slug), others = NEEDLIST.map(([k]) => [k, after(slug, k)]).filter(([, s]) => s !== next);
  const hero = p.heroPic || p.cover, [w, h] = SIZES[hero], shape = stage || w / h >= 1.3 ? 'wide' : 'tall';
  return `
<section class="project-hero ${shape} skin-${p.skin}" data-skin>
${BYLINE}
<div class="project-text">${made(p, 'p')}
<h1 class="project-title title"><span class="line">${esc(p.title).replace(/\S+-\S+/g, '<span class="wd">$&</span>')}</span></h1>
<p class="project-kind"><strong>${esc(p.role)}</strong>${!p.kind ? '' : esc(p.kind).replaceAll(' - ', `${NB}- `)}</p>
<p class="project-desc">${intro(p)}</p>
${stage ? '' : p.cta ? btn(p.cta[1], p.cta[0], 'project-cta') : btn('#watch', label, 'project-cta')}</div>
<div class="project-art${p.front ? ' fronted' : ''}"${stage ? ' id="watch"' : ''}>${stage ? block([...stage.slice(0, 4), stage[4] || p.close?.[1] || p.focus || '', stage[5]], p) : `${p.close ? `<span class="close-crop" style="--close:${p.close[0]};--from:${p.close[1]}">` : ''}${img(hero, p.alt || '', { eager: true, focus: p.heroFocus }).replace(/>$/, p.heroRatio ? ` data-cut style="--cut:${p.heroRatio}">` : '>')}${p.close ? '</span>' : ''}${p.front ? `<span class="front">${img(p.front, p.frontAlt, { eager: true })}</span>` : ''}`}</div>
</section>
<section class="story skin-${p.story || against(p.skin, 'haze', 'violet')}" data-skin>
${strip(p)}
${p.blocks.filter((b) => b !== stage).map((b) => (b === first && !p.cta ? `<div id="watch">${block(b, p)}</div>` : block(b, p))).join('\n')}
${credits(p)}
</section>
<section class="next skin-${(p.story || against(p.skin, 'haze', 'violet')) === 'cream' ? 'haze' : 'cream'}" data-skin>
<div class="next-head">${title([next ? 'Next' : 'Last stop'], 'h2', 'small')}${btn(`${f.slug}.html`, `All ${f.short}`, 'ghost')}</div>
<div class="next-one">${nextCard(next)}</div>
${slug === 'womens-aid' ? '' : others.map(([k, s]) => `<template data-next="${k}">${nextCard(s)}</template>`).join('')}
</section>`;
};

// The stripes as one wide ribbon, whole from edge to edge.
const unrolled = () => {
  const colours = ['#FF8A3D', '#FF5FA8', '#FFC23D', '#5FE0F0', '#C8F04A', '#FF5FA8', '#FF8A3D', '#5FE0F0', '#FFC23D'];
  const d = (i) => Array.from({ length: 81 }, (_, j) => {
    const x = j * 20, t = (x / 1600) * Math.PI * 2;
    return `${j ? 'L' : 'M'}${x} ${(300 + 52 * Math.sin(t * 1.5 + 0.4) + 18 * Math.sin(t * 2.5 + 1) + (i - 4) * (24 + 9 * Math.sin(t * 2 + 1.7))).toFixed(1)}`;
  }).join('');
  return `<svg class="unrolled" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">${colours.map((c, i) => `<path d="${d(i)}" stroke="${c}" stroke-width="30" opacity=".13"/>`).join('')}${colours.map((c, i) => `<path d="${d(i)}" stroke="${c}" stroke-width="${[9, 14, 8, 12, 9, 13, 8, 12, 10][i]}"/>`).join('')}</svg>`;
};
// The logo's own construction: every curve of the A, the B, the tail and the eye is part of one of these circles.
const guides = `<g class="guides" fill="none"><path opacity=".45" d="M490.97 104.15V962.02M534.26 104.15V962.02M577.55 104.15V962.02M620.83 104.15V962.02M138.77 552.76H933.68M138.77 531.12H933.68M138.77 574.40H933.68"/><g opacity=".6"><circle cx="792.01" cy="961.71" r="826.39"/><circle cx="931.71" cy="301.81" r="354.17"/></g><g><circle cx="555.90" cy="552.76" r="354.17"/></g><g class="hot"><circle cx="664.12" cy="426.83" r="147.57"/><circle cx="666.74" cy="700.55" r="169.43"/><circle cx="424.62" cy="727.80" r="135.37"/><circle cx="398.47" cy="701.64" r="98.38"/><circle cx="424.90" cy="728.07" r="61.00"/><circle cx="424.74" cy="383.55" r="41.32"/></g></g>`;
const brand = () => {
  const B = BRAND.book, n = Object.keys(B).length;
  const head = (i, [t]) => `<span class="room-n">${i}<i>/${n}</i></span><h2>${esc(t)}</h2>`;
  const crop = (box, parts) => logo('', { parts }).replace(/viewBox="[^"]+"/, `viewBox="${box}"`);
  const swatches = (list) => `<ul class="swatches">${list.map(([name, hex]) => `<li style="background:${hex};color:var(--${LOUD.has(name.toLowerCase()) ? 'pale' : 'ink'})"><b>${name}</b><span>${hex}</span></li>`).join('')}</ul>`;
  return `
<section class="field-hero brand-hero skin-${BRAND.skin}" data-skin>
<div class="brand-name">${title(['The', ['Creative Assets']], 'h1', 'long')}<p>${esc(BRAND.lead)}</p></div>
<div class="field-art" aria-hidden="true">${logo('', { eye: true })}${hint}</div>
</section>
<section class="slide s-idea skin-violet" data-skin><div class="slide-head">${head(1, B.idea)}<p>${esc(B.idea[1])}</p></div>
<button class="hero-cham" type="button" aria-label="Change the chameleon's colours">${logo('', { eye: true })}</button></section>
<section class="slide s-logo skin-sky" data-skin><div class="slide-head">${head(2, B.logo)}</div>
<div class="sum"><figure class="a">${crop('190 145 429 638', ['head', 'eye'])}<figcaption>${esc(B.logo[1][0])}</figcaption></figure><b aria-hidden="true">+</b><figure class="b">${crop('277 267 571 652', ['body'])}<figcaption>${esc(B.logo[1][1])}</figcaption></figure><b aria-hidden="true">=</b><figure class="whole">${logo('').replace(/viewBox="[^"]+"/, 'viewBox="131 96 811 874"').replace(/<g class="set-soft">/, `${guides}$&`)}<figcaption>${esc(B.logo[1][2])}</figcaption></figure></div></section>
<section class="moods"><div class="mood skin-haze" data-skin><div class="slide-head">${head(3, B.moods)}<p>${esc(B.moods[1][0])}</p></div>${swatches(BRAND.soft)}</div>
<div class="mood skin-ink" data-skin><div class="slide-head"><p>${esc(B.moods[1][1])}</p></div>${swatches(BRAND.loud)}</div></section>
<section class="slide s-skins skin-cobalt" data-skin><div class="slide-head">${head(4, B.skins)}<p>${esc(B.skins[1])}</p></div>
<ul class="skins">${BRAND.skins.map(([skin, a, b]) => `<li class="skin-${skin}"><span style="--hue:${a}deg">${logo('', { parts: ['head'] })}</span><span style="--hue:${b}deg">${logo('', { parts: ['body', 'eye'] })}</span></li>`).join('')}</ul></section>
<section class="slide s-voices skin-cream" data-skin><div class="slide-head">${head(5, B.voices)}</div>
<div class="voices">${B.voices[1].map(([f, line]) => `<div class="voice ${f.toLowerCase()}"><b aria-hidden="true">Aa</b><p>${esc(line)}</p><span>ABCDEFGHIJKLM<br>NOPQRSTUVWXYZ<br>0123456789</span></div>`).join('')}</div></section>
<section class="slide s-stripes skin-violet" data-skin><div class="slide-head">${head(6, B.stripes)}<p>${esc(B.stripes[1])}</p></div>${unrolled()}</section>
<section class="slide s-wild skin-blush" data-skin><div class="slide-head">${head(7, B.wild)}<p>${esc(B.wild[1])}</p></div>
<div class="mocks">${BRAND.mockups.map(([f, alt]) => img(f, alt)).join('')}</div>
<p class="center">${btn('index.html', 'Back to Home Page')}</p></section>`;
};

mkdirSync('dist', { recursive: true });
// One drawing of the lines for each skin, in the colours --l1 to --l5 of static/style.css
const css = readFileSync('static/style.css', 'utf8');
const coloursOf = (need) => [1, 2, 3, 4, 5].map((i) => css.match(new RegExp(`${need ? `\\[data-need="${need}"\\]` : ':root'}\\{[^}]*--l${i}:(#\\w+)`))[1]);
for (const [slug, p] of Object.entries(PROJECTS)) if (p.camo) writeFileSync(`dist/lines-${slug}.svg`, lines(p.camo.split(' ')));
for (const need of ['', 'concept', 'designer']) writeFileSync(`dist/lines${need && `-${need}`}.svg`, lines(coloursOf(need)));
cpSync('staticwebapp.config.json', 'dist/staticwebapp.config.json');

page({ file: 'index.html', desc: `${P.name}, ${P.role} in HCMC. I make the idea and the design. ${P.open}. ${AWARD.text}.`, skin: 'violet', body: home() });
page({ file: 'about.html', name: 'About', desc: `Meet ${P.name}, Junior Graphic Designer at TPF Vietnam and RMIT graduate. See the work, the award and the skills behind the chameleon.`, skin: 'haze', body: about() });
FIELDS.forEach((f) => page({ file: `${f.slug}.html`, name: f.short, desc: f.desc, skin: f.skin, body: field(f) }));
page({ file: `${BRAND.slug}.html`, name: BRAND.title, desc: BRAND.concept, skin: BRAND.skin, body: brand() });
Object.entries(PROJECTS).forEach(([slug, p]) => page({ file: `${slug}.html`, name: p.title, desc: p.full, skin: p.skin, body: project(slug, p) }));
page({ file: '404.html', name: 'Page not found', desc: 'Page not found', skin: 'violet', body: `<section class="hero skin-violet" data-skin>${logo('hero-cham', { eye: true })}${title(['Page', ['camouflaged']], 'h1')}<p class="lede">This page doesn't exist, or it blended in too well.</p>${btn('index.html', 'Back to Home Page')}</section>` });
// What the chat knows about An: the same words as the pages, so it never goes out of date.
const facts = () => {
  const list = (x) => x.map((t) => `- ${t}`).join('\n');
  return [
    `${P.name} (full name Bui Vu Thien An). ${P.role}. ${P.degree}, ${P.school}, ${P.period}. Lives in ${P.place}.`,
    `${BRAND.about.flat(2).join(' ')} An's habitat: ${P.motto} ${P.bio} ${P.closing}`,
    `What An loves doing, each as much as the others: ${P.loves}. This is what An enjoys; the job An is looking for comes next.`,
    `What An is looking for: ${P.goal}`,
    `Contact: email {email}, phone {phone}, LinkedIn and Behance are linked at the bottom of every page.`,
    `Award: ${AWARD.text}. ${CV.award.role}, ${CV.award.when}. ${CV.award.text.join(' ')}`,
    `Skills:\n${list(CV.skills.map(([k, v]) => `${k}: ${v.join('; ')}`))}`,
    ...CV.timeline.map(([group, items]) => `${group}, newest first:\n${list(items.map((t) => `${t.what}: ${t.roles.map((x) => x.join(', ')).join('; ')}. ${(t.text || []).join(' ')}`))}`),
    `Rooms, each a page with all its projects, with its id:\n${list(FIELDS.map((f) => `[${f.slug}] ${f.short}: ${f.projects.map((s) => PROJECTS[s].title).join(', ')}`))}`,
    `Projects, each with its id:\n${list(FIELDS.flatMap((f) => f.projects.map((s) => {
      const p = PROJECTS[s];
      return `[${s}] ${p.title}. Room: ${f.short}. An's role: ${p.role}. Type: ${p.made}, ${p.full}${p.badge ? ` Award: ${p.badge}.` : ''}${STRIP.filter(([k]) => p.strip?.[k]).map(([k, t]) => ` ${t === 'My part' ? "An's part" : t}: ${[p.strip[k]].flat().map((x) => [x].flat().join(': ')).join(' ')}`).join('')}${(p.credits || []).map(([k, v]) => ` ${k}: ${[].concat(v).join('; ')}.`).join('')}${p.blocks.filter((b) => b[0] === 'h' && b[2]).map((b) => ` ${b[2]}`).join('')}`;
    })))}`,
    `This portfolio: ${BRAND.concept} Why a chameleon: ${BRAND.why.replaceAll(' |', '').replace('\n', ' ')} ${BRAND.parts.map((x) => x[1]).join(' ')} The identity behind it is shown on the page ${BRAND.title}.`,
  ].join('\n\n');
};
writeFileSync('api/chat/knowledge.json', JSON.stringify({ email: P.email, phone: P.phone, projects: Object.fromEntries(FIELDS.flatMap((f) => f.projects).map((s) => [s, PROJECTS[s].title])), rooms: Object.fromEntries(FIELDS.map((f) => [f.slug, f.short])), text: facts() }));

// Copied last, so a picture that no page shows stays in the repository and off the site.
cpSync('static', 'dist', { recursive: true, filter: (src) => !/^static[\\/]img[\\/]./.test(src) || used.has(src.slice('static/img/'.length)) });

// The notes for whoever reads the code stay in the repository: the browser gets the code alone.
for (const f of readdirSync('dist')) {
  if (f.endsWith('.css')) writeFileSync(`dist/${f}`, readFileSync(`dist/${f}`, 'utf8').replace(/\/\*[^]*?\*\//g, '').replace(/^\s+/gm, ''));
  if (f.endsWith('.js')) writeFileSync(`dist/${f}`, readFileSync(`dist/${f}`, 'utf8').replace(/^[ \t]*\/\/.*\n/gm, '').replace(/^[ \t]*\/\*[^]*?\*\/[ \t]*\n/gm, ''));
}

// Every file address carries a mark of its contents, so a browser can never pair an old page with a new stylesheet or picture.
const mark = (path) => `${path}?v=${createHash('sha256').update(readFileSync(`dist/${path}`)).digest('hex').slice(0, 8)}`;
const stamp = (file, pattern) => writeFileSync(`dist/${file}`, readFileSync(`dist/${file}`, 'utf8').replace(pattern, (all, before, path) => (existsSync(`dist/${path}`) ? before + mark(path) : all)));
// The chameleon on the curtain is part of the style sheet, so it is there, whole, in the very first picture of every page (see .rider)
writeFileSync('dist/style.css', readFileSync('dist/style.css', 'utf8').replace('url(logo/rider.webp)', `url(data:image/webp;base64,${readFileSync('static/logo/rider.webp').toString('base64')})`));
stamp('style.css', /(url\()((?:lines[\w-]*|grain)\.\w+)/g);
for (const f of readdirSync('dist').filter((x) => x.endsWith('.html'))) stamp(f, /(url\()(lines-[\w-]+\.svg)/g);
for (const f of readdirSync('dist').filter((x) => x.endsWith('.html'))) stamp(f, new RegExp(`(="(?:${SITE}/)?)((?:(?:img|logo|video|share|vendor|sound)/)?[\\w.-]+\\.(?:webp|png|jpg|mp4|mp3|css|js))(?=")`, 'g'));
for (const f of readdirSync('dist').filter((x) => x.endsWith('.html'))) for (const [, path] of readFileSync(`dist/${f}`, 'utf8').matchAll(/="((?:img|logo|video|share|vendor|sound|fonts)\/[^"?]+)/g)) if (!existsSync(`dist/${path}`)) throw new Error(`${f} needs ${path}, which is not on the site`);
// Any wrong address shows this page, also one with folders in it, so its own files are asked for from the top of the site
writeFileSync('dist/404.html', readFileSync('dist/404.html', 'utf8').replace(/ (href|src|data-src|data-stones)="(?!https?:|#|\/|mailto:|tel:|data:)/g, ' $1="/'));
console.log(`Built ${3 + FIELDS.length + 1 + Object.keys(PROJECTS).length} pages into dist/`);
