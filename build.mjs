// Builds the static site into dist/. No dependencies: `npm run build`.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { PERSON as P, FIELDS, FEATURED, PROJECTS, BRAND, AWARD, CV } from './src/content.mjs';

// Change this if the site moves to its own domain.
const SITE = 'https://white-glacier-0aed41510.3.azurestaticapps.net';
const SIZES = JSON.parse(readFileSync('src/image-sizes.json', 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const img = (file, alt = '', { cls = '', eager = false } = {}) => {
  if (!SIZES[file]) throw new Error(`Missing image: static/img/${file}.webp (run "npm run images" after adding it)`);
  const [w, h] = SIZES[file];
  return `<img${cls ? ` class="${cls}"` : ''} src="img/${file}.webp" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? '' : ' loading="lazy"'} decoding="async">`;
};

// The chameleon keeps the 3D finish of An's original render: three picture layers, so the eye can move on its own.
const layer = {
  head: '<image class="cham-a" href="logo/head.webp" x="140" y="140" width="760" height="790"/>',
  body: '<image class="cham-b" href="logo/body.webp" x="140" y="140" width="760" height="790"/>',
  eye: '<image class="cham-eye" href="logo/eye.webp" x="300" y="290" width="180" height="180"/>',
};
const logo = (cls = '', { eye = false, parts = ['head', 'body', 'eye'] } = {}) => `<svg class="cham ${cls}" viewBox="140 140 760 790" aria-hidden="true"${eye ? ' data-eye' : ''}>${parts.map((k) => layer[k]).join('')}</svg>`;

// The signature: flowing, warped bands that carry one section's colour into the next. Drawn twice as wide as the screen so it can drift without a seam.
const waves = (end, cls = '') => {
  const W = 1200, H = 240, n = 9, colours = ['#F89777', '#FFDDEB', '#7897D7', '#F7C797', '#D798C7', '#DDE2FF', '#67B8D6', '#FFF7F2'];
  const y = (i, x) => {
    const t = (x / W) * Math.PI * 2, k = i / (n - 1);
    return 34 + 196 * k ** 1.25 + (1 - k * 0.72) * (17 * Math.sin(t * 2 + i * 0.5) + 13 * Math.sin(t * 3 - i * 0.75 + 1)) - (1 - k) * 12 * Math.cos(t);
  };
  const edge = (i) => Array.from({ length: 121 }, (_, j) => `${j ? 'L' : 'M'}${j * 20} ${y(i, j * 20).toFixed(1)}`).join('');
  const back = (i) => Array.from({ length: 121 }, (_, j) => `L${(120 - j) * 20} ${y(i, (120 - j) * 20).toFixed(1)}`).join('');
  // Without an end colour the bands are a loose ribbon instead of the edge of the next section
  if (!end) return `<svg class="waves ${cls}" viewBox="0 0 ${W * 2} ${H}" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: n - 1 }, (_, i) => `<path fill="${colours[i]}" d="${edge(i)}${back(i + 1)}Z"/>`).join('')}</svg>`;
  return `<svg class="waves ${cls}" viewBox="0 0 ${W * 2} ${H}" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<path fill="${i === n - 1 ? end : colours[i % colours.length]}" d="${edge(i)}V${H + 2}H0Z"/>`).join('')}</svg>`;
};

const title = (lines, tag = 'h2', cls = '') => `<${tag} class="title ${cls}">${lines.map((l) =>
  Array.isArray(l) ? `<span class="label"><span>${esc(l[0])}</span></span>` : `<span class="line">${esc(l)}</span>`).join(' ')}</${tag}>`;

const btn = (href, text, cls = '') => `<a class="btn ${cls}" href="${href}"${/^http/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${esc(text)}</a>`;

const card = (slug, i) => {
  const p = PROJECTS[slug];
  return `<a class="card skin-${p.skin}" href="${slug}.html" style="--tilt:${i % 2 ? 4 : -4}deg">
<span class="card-face">${p.cut ? logo('card-gem') : img(p.cover, '', { cls: 'card-photo' })}</span>
${p.cut ? img(p.cut, '', { cls: `card-cut ${p.cut}` }) : ''}
<span class="card-text"><strong>${esc(p.title)}</strong><small>${esc(p.role)}${p.badge ? `<b>${esc(p.badge)}</b>` : ''}</small></span></a>`;
};

const MENU = [
  ['index.html', 'Home', 'cut-rozy', 'apricot'],
  ['about.html', 'About', 'cut-an', 'peach'],
  ...FIELDS.map((f) => [`${f.slug}.html`, f.short, f.cut, f.skin]),
  [`${BRAND.slug}.html`, 'Creative assets', null, 'mist'],
  ['#contact', 'Contact', null, 'orchid'],
];

// Link preview pictures: static/share/<page>.jpg, or img/share.jpg when a page has none.
const shareImage = (file) => {
  const f = `share/${file.replace('.html', '.jpg')}`;
  return existsSync(`static/${f}`) ? f : 'img/share.jpg';
};

const page = ({ file, name, desc, skin, body }) => {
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
<meta name="theme-color" content="#F7C797">
<link rel="icon" href="icon.png" type="image/png">
<link rel="preload" href="logo/head.webp" as="image">
<link rel="preload" href="logo/body.webp" as="image">
<link rel="preload" href="fonts/lexend-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body class="skin-${skin}">
<a class="skip" href="#main">Skip to content</a>
<div class="curtain" aria-hidden="true">${logo('', { eye: true })}</div>
<header class="nav">
<a class="nav-logo" href="index.html" aria-label="An Bui, home">${logo()}</a>
<button class="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" inert>
<nav class="menu-list skin-pale"><ul>${MENU.map(([h, t], i) => `<li><a href="${h}" data-i="${i}"${h === file ? ' aria-current="page"' : ''}>${esc(t)}</a></li>`).join('')}</ul></nav>
<div class="menu-art" aria-hidden="true">${MENU.map(([, , cut, s], i) => `<div class="skin-${s}${i ? '' : ' on'}" data-i="${i}">${cut ? img(cut) : logo('', { eye: true })}</div>`).join('')}</div>
</div>
<main id="main">
${body}
</main>
<div class="to-footer" aria-hidden="true">${waves('#1F1552')}</div>
<footer class="footer skin-ink" id="contact" data-skin>
${title(['Any new', ['challenge?']], 'h2')}
<a class="btn mail" href="mailto:${P.email}">${P.email}</a>
<div class="socials">${btn(P.behance, 'Behance', 'round')}${btn(P.linkedin, 'LinkedIn', 'round')}</div>
<div class="footer-grid">
<ul><li><a href="index.html">Home</a></li><li><a href="about.html">About</a></li><li><a href="index.html#abilities">All projects</a></li></ul>
<ul><li><a href="tel:${P.phone.replace(/ /g, '')}">${P.phone}</a></li><li>${esc(P.place)}</li></ul>
</div>
${logo('footer-cham', { eye: true })}
<p class="copy">&copy; Copyright ${new Date().getFullYear()} AN BUI. All rights reserved</p>
</footer>
<script src="vendor/gsap.min.js" defer></script>
<script src="vendor/ScrollTrigger.min.js" defer></script>
<script src="vendor/lenis.min.js" defer></script>
<script src="app.js" defer></script>
</body>
</html>
`;
  writeFileSync(`dist/${file}`, html);
};

const words = (s) => s.split(' ').map((w) => `<span class="w">${esc(w)}</span>`).join(' ');

const home = () => `
<section class="hero skin-dawn" data-skin>
${waves('#F89777', 'low')}
${logo('hero-cham', { eye: true })}
${title(["I'm An Bui", ['Creative Designer']], 'h1')}
<p class="lede">${esc(P.degree)}<br>${esc(P.school)}</p>
<a class="award" href="${AWARD.project}.html">${esc(AWARD.text)}</a>
${btn('#work', 'See my work')}
<div class="floats" aria-hidden="true">
${['cut-rozy', 'cut-astronaut', 'cut-mushroom', 'cut-bunny', 'cut-sofa'].map((c, i) => `<div class="float f${i + 1}" data-depth="${[1.1, 1.3, 0.6, 0.5, 0.8][i]}">${img(c, '', { eager: true })}</div>`).join('\n')}
</div>
</section>

<section class="adapt" data-adapt>
<div class="adapt-stage skin-peach">
<i class="adapt-bg skin-orchid"></i><i class="adapt-bg skin-sky"></i><i class="adapt-bg skin-pale"></i>
<div class="sweep" aria-hidden="true">${waves()}</div>
${logo('adapt-cham', { eye: true })}
<p class="adapt-text">${words(P.motto)}</p>
</div>
</section>

<section class="habitat skin-pale" id="work" data-skin data-habitat>
<div class="habitat-track">
<div class="habitat-title">${title(['Ideas in their', ['natural'], 'habitat'])}</div>
${FEATURED.map(card).join('\n')}
</div>
</section>

<section class="abilities skin-orchid" id="abilities" data-skin>
${title(['Pick a', ['colour'], 'of me'])}
<ul class="rows">
${FIELDS.map((f) => `<li><a href="${f.slug}.html"><span class="row-name">${esc(f.short)}</span><span class="row-count">${esc(f.line)}</span><span class="row-art skin-${f.skin === 'orchid' ? 'sky' : f.skin}">${img(f.cut)}</span></a></li>`).join('\n')}
<li><a href="${BRAND.slug}.html"><span class="row-name">${esc(BRAND.short)}</span><span class="row-count">${esc(BRAND.line)}</span><span class="row-art skin-${BRAND.skin}">${logo('', { eye: true })}</span></a></li>
</ul>
</section>

<section class="teaser skin-peach" data-skin>
<div class="teaser-text">${title(['Picture first.', ['Words when needed.']], 'h2', 'fit')}<p>${esc(P.bio)}</p>${btn('about.html', 'About An')}</div>
<div class="teaser-art">${img('cut-an', 'Portrait of An Bui')}</div>
</section>`;

const about = () => `
<section class="about-hero skin-dusk" data-skin>
${title(['About', ['An Bui']], 'h1')}
<div class="about-art">${img('cut-an', 'Portrait of An Bui', { eager: true })}</div>
<p class="about-note left">RMIT graduate</p>
<p class="about-note right">Bachelor of Digital Media<br>${esc(P.period)}</p>
</section>
<section class="fill skin-orchid" data-skin><p class="fill-text" data-fill>${words(BRAND.about)}</p></section>
<section class="cv skin-pale" id="cv" data-skin>
${title(['What', ['I bring']])}
<dl class="cv-skills">${[['Specialization', CV.specialization], ['Software', CV.software], ['Soft skills', CV.soft], ['Languages', CV.languages]].map(([k, v]) => `<div><dt>${k}</dt><dd><ul>${v.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></dd></div>`).join('')}</dl>
<ol class="cv-line">${CV.timeline.map((t) => `<li><h3>${esc(t.what)}</h3><div><p class="cv-role">${esc(t.role)}${t.when ? `<span>${esc(t.when)}</span>` : ''}</p>${t.text ? `<p>${esc(t.text)}</p>` : ''}${t.project ? `<a href="${t.project}.html">See the project</a>` : ''}</div></li>`).join('')}</ol>
</section>
<section class="why skin-apricot" data-skin>
${title(['Why a', ['chameleon?']])}
<p class="lede">${esc(BRAND.concept)}</p>
<div class="parts" data-parts>
<figure>${logo('', { eye: true, parts: ['head', 'eye'] })}<figcaption>${esc(BRAND.parts[0][1])}</figcaption></figure>
<figure>${logo('', { parts: ['body'] })}<figcaption>${esc(BRAND.parts[1][1])}</figcaption></figure>
</div>
${btn(`${BRAND.slug}.html`, BRAND.title)}
</section>
<section class="teaser skin-pale" data-skin><div class="teaser-text">${title([P.role])}<p>${esc(P.closing)}</p>${btn('index.html#abilities', 'See my projects')}</div>
<div class="teaser-art teaser-cham">${logo('', { eye: true })}</div></section>`;

const field = (f) => `
<section class="field-hero skin-${f.skin}" data-skin>
${title(['The', [f.title.replace(/^The /, '')]], 'h1', f.title.length > 14 ? 'long' : '')}
<div class="field-art" aria-hidden="true">${img(f.cut, '', { eager: true })}</div>
${waves('#FFF7F2', 'at-end')}
</section>
<section class="works skin-pale" data-skin>
${f.projects.map((s, i) => `<article class="work">${card(s, i)}<div class="work-text"><p>${esc(PROJECTS[s].desc)}</p>${btn(`${s}.html`, 'Discover this project')}</div></article>`).join('\n')}
</section>
${marquee(FIELDS.filter((x) => x !== f).map((x) => x.line), 'orchid')}
<section class="others skin-orchid" data-skin><div class="others-links">${FIELDS.filter((x) => x !== f).map((x) => btn(`${x.slug}.html`, x.title)).join('')}${btn('index.html', 'Back to Home Page', 'ghost')}</div></section>`;

const marquee = (parts, skin) => `<section class="marquee skin-${skin}" data-skin data-marquee aria-hidden="true"><p>${[0, 1].map(() => parts.map((t, i) => `<span class="${i % 2 ? 'alt' : ''}">${esc(t)}</span>`).join(' ')).join(' ')}</p></section>`;

const media = (url, poster, label, kind) => `<a class="media ${kind}" href="${url}" target="_blank" rel="noopener" data-embed="${url}" data-title="${esc(label)}">${img(poster)}<span class="btn">${esc(label)}</span></a>`;

const block = (b) => {
  switch (b[0]) {
    case 'h': return title([b[1]], 'h2', 'small');
    case 'p': return `<p class="copytext">${esc(b[1])}</p>`;
    case 'img': return `<figure class="shot">${img(b[1], b[3])}${b[2] ? `<figcaption>${esc(b[2])}</figcaption>` : ''}</figure>`;
    case 'video': return media(b[1], b[2], b[3], 'video');
    case 'book': return media(b[1], b[2], b[3], 'book');
    case 'strip': return `<div class="strip" tabindex="0" role="region" aria-label="${esc(b[2])}s" data-drag>${b[1].map((f, i) => `<figure>${img(f, `${b[2]} ${i + 1}`)}<figcaption>#${i + 1}</figcaption></figure>`).join('')}</div>`;
    case 'link': return `<p class="center">${btn(b[2], b[1])}</p>`;
    default: throw new Error(`Unknown block type: ${b[0]}`);
  }
};

const project = (slug, p) => {
  const f = FIELDS.findLast((x) => x.projects.includes(slug));
  const cta = p.blocks.find((b) => b[0] === 'video' || b[0] === 'book');
  const more = [...f.projects, ...FEATURED].filter((s, i, a) => s !== slug && a.indexOf(s) === i).slice(0, 6);
  const facts = [...(p.facts || []), ...(p.team ? [['Team', p.team]] : [])];
  return `
<section class="project-hero ${!p.cut ? 'split' : p.title.length > 15 ? 'long' : ''} skin-${p.skin}" data-skin>
<a class="byline" href="about.html"><strong>${esc(P.name)}</strong>${esc(P.role)}</a>
<h1 class="project-title title"><span class="line">${esc(p.title).replace(/\S+-\S+/g, '<span class="wd">$&</span>')}</span></h1>
<div class="project-art">${p.cut ? img(p.cut, '', { eager: true, cls: p.cut }) : img(p.cover, '', { eager: true })}</div>
<p class="project-kind"><strong>${esc(p.role)}</strong>${esc(p.kind)}</p>
<p class="project-desc">${esc(p.desc)}</p>
${cta ? btn('#watch', cta[3], 'project-cta') : p.cta ? btn(p.cta[1], p.cta[0], 'project-cta') : ''}
</section>
<section class="story skin-pale" data-skin>
${facts.length ? `<dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt>${[].concat(v).map((x) => `<dd>${esc(x)}</dd>`).join('')}</div>`).join('')}</dl>` : ''}
${p.blocks.map((b) => (b === cta ? `<div id="watch">${block(b)}</div>` : block(b))).join('\n')}
</section>
${marquee(p.marquee, p.skin === 'apricot' ? 'peach' : p.skin)}
<section class="more skin-pale" data-skin>
${title(['More', ['projects']])}
<div class="more-track" tabindex="0" role="region" aria-label="More projects" data-drag>${more.map(card).join('\n')}</div>
<p class="center">${btn(`${f.slug}.html`, `Back to ${f.title.replace(/^The/, 'the')}`)}</p>
</section>`;
};

const brand = () => `
<section class="field-hero skin-${BRAND.skin}" data-skin>
${title(['The', ['Creative Assets']], 'h1', 'long')}
<div class="field-art" aria-hidden="true">${logo('', { eye: true })}</div>
</section>
<section class="fill skin-periwinkle" data-skin><p class="fill-text" data-fill>${words(BRAND.pattern)}</p></section>
<section class="story skin-pale" data-skin><p class="copytext">${esc(BRAND.note)}</p>${BRAND.slides.map(([f, alt]) => block(['img', f, alt, alt])).join('\n')}
<p class="center">${btn('index.html', 'Back to Home Page')}</p></section>`;

mkdirSync('dist', { recursive: true });
cpSync('static', 'dist', { recursive: true });
cpSync('staticwebapp.config.json', 'dist/staticwebapp.config.json');

page({ file: 'index.html', desc: `${P.name}, ${P.role}. ${P.motto}`, skin: 'dawn', body: home() });
page({ file: 'about.html', name: 'About', desc: BRAND.about, skin: 'dusk', body: about() });
FIELDS.forEach((f) => page({ file: `${f.slug}.html`, name: f.title, desc: `${f.title}: ${f.projects.map((s) => PROJECTS[s].title).join(', ')}`, skin: f.skin, body: field(f) }));
page({ file: `${BRAND.slug}.html`, name: BRAND.title, desc: BRAND.concept, skin: BRAND.skin, body: brand() });
Object.entries(PROJECTS).forEach(([slug, p]) => page({ file: `${slug}.html`, name: p.title, desc: p.desc, skin: p.skin, body: project(slug, p) }));
page({ file: '404.html', name: 'Page not found', desc: 'Page not found', skin: 'apricot', body: `<section class="hero skin-apricot" data-skin>${logo('hero-cham', { eye: true })}${title(['Page', ['camouflaged']], 'h1')}<p class="lede">This page doesn't exist, or it blended in too well.</p>${btn('index.html', 'Back to Home Page')}</section>` });
console.log(`Built ${6 + Object.keys(PROJECTS).length + 1} pages into dist/`);
