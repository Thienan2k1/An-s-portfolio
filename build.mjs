// Builds the static site into dist/. No dependencies: `npm run build`.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { PERSON as P, FIELDS, FEATURED, PROJECTS, BRAND, AWARD, CV, CHAT, NOTE } from './src/content.mjs';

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
const waves = (end, cls = '') => {
  const W = 1200, H = 240, n = 9, colours = ['#FF8A3D', '#4A1590', '#FF5FA8', '#2418A8', '#FFC23D', '#4A1590', '#5FE0F0', '#2418A8'];
  const y = (i, x) => {
    const t = (x / W) * Math.PI * 2, k = i / (n - 1);
    return 34 + 196 * k ** 1.25 + (1 - k * 0.72) * (17 * Math.sin(t * 2 + i * 0.5) + 13 * Math.sin(t * 3 - i * 0.75 + 1)) - (1 - k) * 12 * Math.cos(t);
  };
  const edge = (i) => Array.from({ length: 121 }, (_, j) => `${j ? 'L' : 'M'}${j * 20} ${y(i, j * 20).toFixed(1)}`).join('');
  return `<svg class="waves ${cls}" viewBox="0 0 ${W * 2} ${H}" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<path fill="${i === n - 1 ? end : colours[i % colours.length]}" d="${edge(i)}V${H + 2}H0Z"/>`).join('')}</svg>`;
};

// Hot flowing lines behind the loud sections. The tile repeats without a seam in both directions.
const lines = () => {
  const W = 1600, H = 1000, colours = ['#FF8A3D', '#FF5FA8', '#FFC23D', '#5FE0F0', '#FF5FA8'];
  const paths = [];
  [110, 445, 780].forEach((base, c) => colours.forEach((_, i) => {
    const colour = c === 1 && i === 2 ? '#C8F04A' : colours[(i + c * 2) % 5];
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
const intro = ({ desc, slogan }) => (slogan ? `${slogan.match(/[^.]+\./g).map((s) => `<span class="say">${esc(s.trim())}</span>`).join(' ')}<br>${esc(desc.slice(slogan.length).trim())}` : esc(desc));
const card = (slug, skin) => {
  const p = PROJECTS[slug];
  return `<a class="card skin-${skin}${p.award ? ' won' : ''}" href="${slug}.html">
<span class="card-face"></span>
<span class="card-pic"${p.whole ? ` style="--whole:contain;background:${p.whole}"` : ''}>${p.frames ? `<span class="frames">${p.frames.map((f) => img(f, '')).join('')}</span>` : img(p.cover, '', { cls: 'card-photo', focus: p.focus })}${p.wide ? img(p.wide, '', { cls: 'card-photo card-wide' }) : ''}${p.award ? img(p.award, p.badge, { cls: 'card-award' }) : ''}</span>
<span class="card-text">${p.badge ? `<span class="medal">${esc(p.badge)}</span>` : ''}<strong>${esc(p.title)}</strong><small>${esc(p.role)}</small></span></a>`;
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
const soundOf = (file) => (file === 'womens-aid.html' ? '' : `<button class="sound" type="button" data-src="sound/habitat.mp3" data-stones="sound/stones.mp3" aria-label="Sound off" aria-pressed="false" hidden><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12.5h5l7-6v19l-7-6H5z" fill="currentColor" stroke="none"/><g class="waves-on"><path d="M20.500 12.500a5 5 0 0 1 0 7"/><path d="M23.800 9.300a9.500 9.500 0 0 1 0 13.400"/></g><path class="cross" d="M21.500 12.500l7 7m0-7l-7 7"/></svg></button>`);

// Its hint takes turns with the chameleon's. Beside the button where there is room, or else in the line under the chameleon.
const soundLine = '<p class="hint sound-hint" aria-hidden="true"><span class="hint-touch">Tap the speaker, hear my jungle.</span><span class="hint-mouse">Click the speaker, hear my jungle.</span><span class="hint-done">Welcome to the jungle.</span></p>';
const soundHint = '<p class="hint sound-hint beside" aria-hidden="true"><span>Click me, hear my jungle.</span><span class="hint-done">Welcome to the jungle.</span></p>';

// The chat stays hidden until static/chat.js has loaded: it cannot work without scripts.
const chat = `<div class="chat" data-email="${P.email}" hidden>
<button class="chat-open" type="button" aria-expanded="false" aria-controls="chat"><img src="icon.png" alt="" width="40" height="40">${esc(CHAT.button)}</button>
<section class="chat-box skin-haze" id="chat" role="dialog" aria-label="${esc(CHAT.title)}" hidden>
<header><h2>${esc(CHAT.title)}</h2><button class="chat-close" type="button" aria-label="Close the chat"></button></header>
<div class="chat-log" role="log" tabindex="0" aria-label="Messages" data-lenis-prevent><p class="bot">${esc(CHAT.hello)}</p>
<div class="chat-ideas">${CHAT.ideas.map((x) => `<button type="button"${/[^\x00-\x7f]/.test(x) ? ' lang="vi"' : ''}>${esc(x)}</button>`).join('')}</div></div>
<form><input name="question" maxlength="500" autocomplete="off" enterkeyhint="send" required aria-label="Your question" placeholder="${esc(CHAT.placeholder)}"><button class="chat-send" type="submit" aria-label="Send"></button></form>
<p class="chat-note">${esc(CHAT.note)}</p>
</section></div>`;

// The message form in the footer. It stays hidden until static/contact.js has loaded: it cannot work without scripts.
const said = (k) => esc(NOTE[k].replace('{email}', P.email));
const note = `<form class="note skin-haze" aria-label="Write to An" data-sent="${said('sent')}" data-busy="${said('busy')}" data-wrong="${said('wrong')}" data-failed="${said('failed')}" hidden>
<label>${esc(NOTE.name)}<input name="name" maxlength="100" autocomplete="name" required></label>
<label>${esc(NOTE.email)}<input name="email" type="email" maxlength="200" autocomplete="email" required></label>
<label class="note-wide">${esc(NOTE.message)}<textarea name="message" maxlength="3000" rows="5" required data-lenis-prevent></textarea></label>
<div class="note-extra" aria-hidden="true"><input name="extra" tabindex="-1" autocomplete="off"></div>
<div class="note-end"><button class="btn" type="submit">${esc(NOTE.send)}</button><p class="note-said" role="status"></p></div>
</form>`;

const BYLINE = `<a class="byline" href="about.html"><strong>${esc(P.name)}</strong>${esc(P.role)}</a>`; // on wide screens it sits in the bar, on phones in the page
const page = ({ file, name, desc, skin, body }) => {
  const here = menuOf(file), art = Math.max(here, 0);
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(name ? `${name} | An Bui` : "An Bui's portfolio")}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(name ? `${name} | An Bui` : "An Bui's portfolio")}">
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
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="chat.css">
<link rel="stylesheet" href="sound.css">
<link rel="stylesheet" href="contact.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body class="skin-${skin}${file === 'index.html' ? ' home' : ''}">
<a class="skip" href="#main">Skip to content</a>
<div class="curtain skin-violet" aria-hidden="true">${logo('', { eye: true })}</div>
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
<main id="main">
${body}
</main>
<div class="to-footer" aria-hidden="true">${waves('#3A1585')}</div>
<footer class="footer skin-ink" id="contact" data-skin>
${file === 'index.html' ? `${title(['Art is my', ['first language.']])}<p class="lede">${esc(P.bio)}</p>${btn('about.html', 'About An', 'round')}` : title(['Any new', ['challenge?']])}
${note}
<a class="btn mail" href="mailto:${P.email}">${P.email}</a>
<div class="socials">${btn(P.behance, 'Behance', 'round')}${btn(P.linkedin, 'LinkedIn', 'round')}</div>
<div class="footer-grid">
<ul><li><a href="index.html">Home</a></li><li><a href="about.html">About</a></li><li><a href="index.html#work">All projects</a></li></ul>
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
const line = (cls, verb) => `<span class="hint-${cls}"><i>${verb} me, I change colour. <br>With sound on, I play stone chimes.</i><i>${verb} me, I change colour <br>and play stone chimes.</i></span>`;
const hint = `<p class="hint" aria-hidden="true">${line('touch', 'Tap')}${line('mouse', 'Hover')}<span class="hint-done">Works on every chameleon here.</span></p>`;

const home = () => `
<section class="hero skin-violet" data-skin>
<button class="hero-cham" type="button" aria-label="Change the chameleon's colours">${logo('', { eye: true })}</button>
<div class="hints">${hint}${soundLine}</div>
${title(["I'm An Bui", ['Creative Designer']], 'h1')}
<p class="lede">${esc(P.motto)}</p>
<div class="hero-links">${btn('#work', 'See my work')}<a class="award" href="${AWARD.project}.html">${esc(AWARD.text)}</a></div>
</section>

<section class="habitat skin-haze" id="work" data-skin>
${title(['Welcome to', ['my habitat']])}
<p>${FIELDS.reduce((n, f) => n + f.projects.length, 0)} projects in ${FIELDS.length} rooms.</p>
</section>

<div class="rooms skin-haze" id="rooms" data-skin>
${tabs(FIELDS[0], (x) => `#room-${x.slug}`, FIELDS[0].skin)}
<div class="folder">
${FIELDS.map((f, i) => `<section class="room room-body skin-${f.skin}${i ? '' : ' open'}" id="room-${f.slug}" aria-label="${esc(f.short)}">
<div class="room-head"><span class="room-n">${i + 1}<i>/${FIELDS.length}</i></span><h2>${esc(f.short)}</h2><p>${esc(f.line)}</p>${btn(`${f.slug}.html`, `See all ${f.projects.length}`)}</div>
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

const about = () => `
<section class="about-hero skin-haze" data-skin>
${title(['About', ['An Bui']], 'h1')}
<div class="about-art">${logo('', { eye: true })}</div>
<p class="about-note">Bachelor of Design (Digital Media)<br>RMIT graduate</p>
</section>
<section class="fill skin-violet" data-skin><div class="intro" data-fill><h2>${words(BRAND.about[0])}</h2><p class="intro-line">${BRAND.about[1].map((x) => `<span>${words(x)}</span>`).join(' ')}</p><p class="intro-end">${BRAND.about[2].map((x) => `<span>${words(x)}</span>`).join(' ')}</p></div></section>
<section class="cv skin-cream" id="cv" data-skin>
${cvAward()}
${title(['What', ['I bring']])}
<dl class="cv-skills">${CV.skills.map(([k, v]) => `<div><dt>${k}</dt><dd><ul>${v.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></dd></div>`).join('')}</dl>
${CV.timeline.map(([group, items]) => `<div class="cv-group"><h3>${esc(group)}</h3><ol class="cv-line">${items.map((t) => `<li><h4>${esc(t.what)}</h4><div>${t.roles.map(([r, when]) => `<p class="cv-role">${esc(r)}${when ? `<span>${esc(when)}</span>` : ''}</p>`).join('')}${t.text ? `<ul>${t.text.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${t.links ? `<p class="cv-links">${t.links.map(([l, s]) => `<a href="${/^http/.test(s) ? `${s}" target="_blank" rel="noopener` : `${s}.html`}">${esc(l)}</a>`).join('')}</p>` : ''}</div></li>`).join('')}</ol></div>`).join('\n')}
</section>
<section class="why skin-cobalt" data-skin>
${title(['Why a', ['chameleon?']])}
<p class="lede">${esc(BRAND.concept)}</p>
<div class="parts" data-parts>
<figure>${logo('', { eye: true, parts: ['head', 'eye'] })}<figcaption>${esc(BRAND.parts[0][1])}</figcaption></figure>
<figure>${logo('', { parts: ['body'] })}<figcaption>${esc(BRAND.parts[1][1])}</figcaption></figure>
</div>
${btn(`${BRAND.slug}.html`, BRAND.title)}
</section>
<section class="teaser skin-blush" data-skin><div class="teaser-text">${title([P.role])}<p>${esc(P.closing)}</p>${btn('index.html#work', 'See my projects')}</div>
<div class="teaser-art teaser-cham">${logo('', { eye: true })}</div></section>`;

const field = (f) => `
<section class="field-hero pic-hero skin-${f.skin}" data-skin>
${title([f.title || f.short, [f.tag]], 'h1', f.title?.length > 5 ? 'wordy' : f.tag.length > 9 ? 'long' : '')}
<div class="field-art" aria-hidden="true">${img(f.pic, '', { eager: true })}</div>
${tabs(f, (x) => `${x.slug}.html`, against(f.skin, 'haze', 'violet'))}
</section>
<section class="works skin-${against(f.skin, 'haze', 'violet')}" data-skin>
${f.projects.map((s, i) => `<article class="work${i < (f.top || 0) ? ' top' : ''}">${card(s, PROJECTS[s].skin)}<div class="work-text"><p>${intro(PROJECTS[s])}</p>${btn(`${s}.html`, 'Discover this project')}</div></article>`).join('\n')}
</section>
${marquee(FIELDS.filter((x) => x !== f).map((x) => x.line), against(f.skin, 'violet', 'cream'))}
<section class="others skin-${against(f.skin, 'cream', 'cobalt')}" data-skin><div class="others-links">${FIELDS.filter((x) => x !== f).map((x) => btn(`${x.slug}.html`, x.short)).join('')}${btn('index.html', 'Back to Home Page', 'ghost')}</div></section>`;

const marquee = (parts, skin) => `<section class="marquee skin-${skin}" data-skin data-marquee aria-hidden="true"><p>${[0, 1].map(() => parts.map((t, i) => `<span class="${i % 2 ? 'alt' : ''}">${esc(t)}</span>`).join(' ')).join(' ')}</p></section>`;

const media = (url, poster, label, kind) => `<a class="media ${kind}" href="${url}" target="_blank" rel="noopener" data-embed="${url}" data-title="${esc(label)}">${img(poster)}<span class="btn">${esc(label)}</span></a>`;

// Someone else's page in a window that scrolls. Live where the site allows it; pictures of the page where it does not.
const site = (url, name, still) => `<div class="site"${still.pages ? ' id="page"' : ''} data-site>
<div class="site-bar"><i></i><i></i><i></i><span>${esc(url.replace(/^https:\/\//, '').replace(/\/$/, ''))}</span><a href="${url}" target="_blank" rel="noopener">Open page</a></div>
<div class="site-view">${still.pages
  ? `<div class="site-page" tabindex="-1" role="region" aria-label="${esc(name)} page" data-lenis-prevent>${still.pages.map((x, i) => img(x, `The ${name} project page, part ${i + 1} of ${still.pages.length}`)).join('')}</div>`
  : still.top
  ? `<div class="site-page" tabindex="-1" role="region" aria-label="${esc(name)} page" data-lenis-prevent>${img(still.top, `Top of the ${name} site`)}<video muted loop playsinline preload="none" src="video/${still.loop}.mp4" poster="img/adidas-cover.webp" data-loop aria-hidden="true"></video>${img(still.rest, `The rest of the ${name} home page`)}</div>`
  : `<iframe src="${url}" title="${esc(name)} page" loading="lazy" tabindex="-1" sandbox="allow-scripts allow-same-origin allow-popups" referrerpolicy="strict-origin-when-cross-origin"></iframe>${img(still.front, `The ${name} page`, { cls: 'site-front' })}`}
<button class="site-go" type="button" aria-label="Scroll the ${esc(name)} page"><span class="btn">Scroll this page</span></button></div>
${still.note ? `<p class="site-note">${esc(still.note)}</p>` : ''}</div>`;

// Landscape pictures all share the same two edges; tall ones keep their own width
const wide = (file) => (SIZES[file][0] / SIZES[file][1] >= 1.25 ? ' wide' : '');

const block = (b) => {
  switch (b[0]) {
    case 'h': return title([b[1]], 'h2', 'small');
    case 'p': return `<p class="copytext">${esc(b[1])}</p>`;
    case 'img': return `<figure class="shot${b[4] ? ` ${b[4]}` : wide(b[1])}">${img(b[1], b[3])}${b[2] ? `<figcaption>${esc(b[2])}</figcaption>` : ''}</figure>`;
    case 'video': return media(b[1], b[2], b[3], 'video');
    case 'book': return media(b[1], b[2], b[3], 'book');
    case 'strip': return `<div class="strip" tabindex="0" role="region" aria-label="${esc(b[2])}s" data-drag>${b[1].map((f, i) => `<figure>${img(f, `${b[2]} ${i + 1}`)}<figcaption>#${i + 1}</figcaption></figure>`).join('')}</div>`;
    // Starts a new section in another skin, for work that needs a different mood.
    case 'skin': return `</section>\n<section class="story skin-${b[1]}" data-skin>`;
    // The film plays on the page. Phones get the tall cut (see app.js).
    case 'film': used.add(`${b[3]}-phone.webp`); return `<div class="film"><video controls playsinline preload="none" src="video/${b[1]}.mp4" data-phone="video/${b[2]}.mp4" poster="img/${b[3]}.webp" data-phone-poster="img/${b[3]}-phone.webp" aria-label="The film"></video></div>`;
    case 'wall': return `<div class="wall"${b[1][0][0] === 'rb-eofy' ? ' id="banners"' : ''}>${b[1].map(([f, alt]) => `<figure class="shot">${img(f, alt)}</figure>`).join('')}</div>`;
    case 'phones': return `<div class="strip phones" tabindex="0" role="region" aria-label="Phone banners" data-drag>${b[1].map(([f, alt]) => `<figure>${img(`${f}-phone`, `Phone banner: ${alt}`)}</figure>`).join('')}</div>`;
    case 'pair': return `<div class="pair"><figure class="shot">${img(b[1], b[2])}</figure><figure class="shot phone">${img(`${b[1]}-phone`, 'The same banner on a phone')}</figure></div>`;
    case 'trio': return `<div class="trio">${b[1].map(([f, alt]) => `<figure class="shot">${img(f, alt)}</figure>`).join('')}</div>`;
    case 'site': return site(b[1], b[2], b[3]);
    case 'link': return `<p class="center">${btn(b[2], b[1])}</p>`;
    default: throw new Error(`Unknown block type: ${b[0]}`);
  }
};

const project = (slug, p) => {
  const f = FIELDS.findLast((x) => x.projects.includes(slug));
  const cta = p.blocks.find((b) => ['video', 'book', 'film'].includes(b[0]));
  const more = [...f.projects, ...FEATURED].filter((s, i, a) => s !== slug && a.indexOf(s) === i).slice(0, 6);
  const facts = [...(p.facts || []), ...(p.team ? [['Team', p.team]] : [])];
  return `
<section class="project-hero split skin-${p.skin}" data-skin>
${BYLINE}
<h1 class="project-title title"><span class="line">${esc(p.title).replace(/\S+-\S+/g, '<span class="wd">$&</span>')}</span></h1>
<div class="project-art">${img(p.cover, p.alt || '', { eager: true, focus: p.heroFocus })}</div>
<p class="project-kind"><strong>${esc(p.role)}</strong>${esc(p.kind).replaceAll(" - ", `${NB}- `)}</p>
<p class="project-desc">${intro(p)}</p>
${cta ? btn('#watch', cta[0] === 'film' ? 'Play the film' : cta[3], 'project-cta') : p.cta ? btn(p.cta[1], p.cta[0], 'project-cta') : ''}
</section>
<section class="story skin-${p.story || against(p.skin, 'haze', 'violet')}" data-skin>
${facts.length ? `<dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt>${[].concat(v).map((x) => `<dd>${esc(x)}</dd>`).join('')}</div>`).join('')}</dl>` : ''}
${p.blocks.map((b) => (b === cta ? `<div id="watch">${block(b)}</div>` : block(b))).join('\n')}
</section>
${marquee(p.marquee, p.skin)}
<section class="more skin-${against(p.skin, 'cream', 'cobalt')}" data-skin>
${title(['More', ['projects']])}
<div class="more-track" tabindex="0" role="region" aria-label="More projects" data-drag>${more.map((s) => card(s, PROJECTS[s].skin)).join('\n')}</div>
<p class="center">${btn(`${f.slug}.html`, `Back to ${f.short}`)}</p>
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
writeFileSync('dist/lines.svg', lines());
cpSync('staticwebapp.config.json', 'dist/staticwebapp.config.json');

page({ file: 'index.html', desc: `${P.name}, ${P.role}. ${P.motto}`, skin: 'violet', body: home() });
page({ file: 'about.html', name: 'About', desc: BRAND.about.flat().join(' '), skin: 'haze', body: about() });
FIELDS.forEach((f) => page({ file: `${f.slug}.html`, name: f.short, desc: `${f.line}: ${f.projects.map((s) => PROJECTS[s].title).join(', ')}`, skin: f.skin, body: field(f) }));
page({ file: `${BRAND.slug}.html`, name: BRAND.title, desc: BRAND.concept, skin: BRAND.skin, body: brand() });
Object.entries(PROJECTS).forEach(([slug, p]) => page({ file: `${slug}.html`, name: p.title, desc: p.desc, skin: p.skin, body: project(slug, p) }));
page({ file: '404.html', name: 'Page not found', desc: 'Page not found', skin: 'violet', body: `<section class="hero skin-violet" data-skin>${logo('hero-cham', { eye: true })}${title(['Page', ['camouflaged']], 'h1')}<p class="lede">This page doesn't exist, or it blended in too well.</p>${btn('index.html', 'Back to Home Page')}</section>` });
// What the chat knows about An: the same words as the pages, so it never goes out of date.
const facts = () => {
  const list = (x) => x.map((t) => `- ${t}`).join('\n');
  return [
    `${P.name} (full name Bui Vu Thien An). ${P.role}. ${P.degree}, ${P.school}, ${P.period}. Lives in ${P.place}.`,
    `${BRAND.about.flat(2).join(' ')} ${P.motto} ${P.bio} ${P.closing}`,
    `Contact: email {email}, phone {phone}, LinkedIn and Behance are linked at the bottom of every page.`,
    `Award: ${AWARD.text}. ${CV.award.role}, ${CV.award.when}. ${CV.award.text.join(' ')}`,
    `Skills:\n${list(CV.skills.map(([k, v]) => `${k}: ${v.join('; ')}`))}`,
    ...CV.timeline.map(([group, items]) => `${group}, newest first:\n${list(items.map((t) => `${t.what}: ${t.roles.map((x) => x.join(', ')).join('; ')}. ${(t.text || []).join(' ')}`))}`),
    `Projects, each with its id:\n${list(FIELDS.flatMap((f) => f.projects.map((s) => {
      const p = PROJECTS[s];
      return `[${s}] ${p.title}. Room: ${f.short}. An's role: ${p.role}. Type: ${p.kind}. ${p.desc}${p.badge ? ` Award: ${p.badge}.` : ''}${(p.facts || []).map(([k, v]) => ` ${k}: ${[].concat(v).join(', ')}.`).join('')}${p.team ? ` Team: ${p.team.join('; ')}.` : ''}${p.blocks.filter((b) => b[0] === 'p').map((b) => ` ${b[1]}`).join('')}`;
    })))}`,
    `This portfolio: ${BRAND.concept} ${BRAND.parts.map((x) => x[1]).join(' ')} The identity behind it is shown on the page ${BRAND.title}.`,
  ].join('\n\n');
};
writeFileSync('api/chat/knowledge.json', JSON.stringify({ email: P.email, phone: P.phone, projects: Object.fromEntries(FIELDS.flatMap((f) => f.projects).map((s) => [s, PROJECTS[s].title])), text: facts() }));

// Copied last, so a picture that no page shows stays in the repository and off the site.
cpSync('static', 'dist', { recursive: true, filter: (src) => !/^static[\\/]img[\\/]./.test(src) || used.has(src.slice('static/img/'.length)) });

// Every file address carries a mark of its contents, so a browser can never pair an old page with a new stylesheet or picture.
const mark = (path) => `${path}?v=${createHash('sha256').update(readFileSync(`dist/${path}`)).digest('hex').slice(0, 8)}`;
const stamp = (file, pattern) => writeFileSync(`dist/${file}`, readFileSync(`dist/${file}`, 'utf8').replace(pattern, (all, before, path) => (existsSync(`dist/${path}`) ? before + mark(path) : all)));
stamp('style.css', /(url\()((?:lines|grain)\.\w+)/g);
for (const f of readdirSync('dist').filter((x) => x.endsWith('.html'))) stamp(f, new RegExp(`(="(?:${SITE}/)?)((?:(?:img|logo|video|share|vendor|sound)/)?[\\w.-]+\\.(?:webp|png|jpg|mp4|mp3|css|js))(?=")`, 'g'));
console.log(`Built ${6 + Object.keys(PROJECTS).length + 1} pages into dist/`);
