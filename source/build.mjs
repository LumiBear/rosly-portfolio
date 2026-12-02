// Static site generator for Rosly's portfolio (glass edition). Run: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { person, projects, about, play, visit } from './content.mjs';

const OUT = process.env.OUT || new URL('../site', import.meta.url).pathname;
const meta = JSON.parse(fs.readFileSync(new URL('./imgmeta.json', import.meta.url)));
const VERSION = Date.now().toString(36);

// One "drink" color per project: a light and a deep tone that blur together behind the glass.
const TINT = {
  canvas: ['#9FE3C0', '#2FA36B'],
  reverdi: ['#FFE0A3', '#F0A23A'],
  choretap: ['#FFC2D9', '#6FA8FF'],
  freshroute: ['#F4C7CC', '#9B2F45'],
  home: ['#A9CBFF', '#3F7FF2'],
  hero: ['#F3C6DA', '#B9658F'],
  play: ['#CDEFE6', '#4BB8A3'],
};
const tint = (k) => `--t1:${TINT[k][0]};--t2:${TINT[k][1]}`;

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (s = '') => String(s).replace(/<[^>]+>/g, '');

function img(id, { cls = '', sizes = '(min-width: 1100px) 60vw, 100vw', eager = false, alt = '' } = {}) {
  const m = meta[id];
  if (!m) throw new Error('Missing image ' + id);
  return `<img class="${cls}" src="/assets/img/${id}.webp" width="${m.w}" height="${m.h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" sizes="${sizes}">`;
}
const dlName = (id) => `RoslyTavarez_${id.replace('/', '_')}${path.extname(meta[id].full)}`;

function icon(name) {
  const p = {
    download: '<path d="M8 2v8m0 0L4.5 6.5M8 10l3.5-3.5M2.5 13.5h11" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    arrow: '<path d="M2 8h11m0 0L9 4m4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    back: '<path d="M14 8H3m0 0 4-4M3 8l4 4" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    out: '<path d="M5 3h8v8M13 3 3 13" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    copy: '<rect x="5" y="5" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M3 11V3h8" fill="none" stroke="currentColor" stroke-width="1.3"/>',
    expand: '<path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" fill="none" stroke="currentColor" stroke-width="1.4"/>',
  }[name];
  return `<svg class="i" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">${p}</svg>`;
}

// soft white sparkles (positions are deterministic so pages don't shift between builds)
function sparkles(n = 6, seed = 1) {
  let s = seed;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return `<span class="sparkles" aria-hidden="true">${Array.from({ length: n }, () =>
    `<i style="left:${(8 + r() * 80).toFixed(1)}%;top:${(10 + r() * 78).toFixed(1)}%;--s:${(0.6 + r() * 0.8).toFixed(2)};--d:${(r() * 4).toFixed(2)}s"></i>`).join('')}</span>`;
}

function figure(id, caption = '', { cls = '', reveal = true } = {}) {
  const m = meta[id];
  return `<figure class="fig ${cls}" ${reveal ? 'data-reveal="fig"' : ''} style="--ar:${(m.w / m.h).toFixed(4)}">
  <button class="fig__btn" type="button" data-view data-title="${esc(strip(caption)) || 'Image'}" data-pages="/assets/img/${m.full}" data-download="${dlName(id)}" data-dl-href="/assets/img/${m.full}" aria-label="Open image full size: ${esc(strip(caption))}">
    <span class="fig__frame" style="aspect-ratio:${m.w}/${m.h}">${img(id, { alt: strip(caption) })}</span>
    <span class="fig__hint" aria-hidden="true">${icon('expand')}</span>
  </button>
  ${caption ? `<figcaption>${caption}</figcaption>` : ''}
</figure>`;
}

const filePages = (pdf, pages) => Array.from({ length: pages }, (_, i) => `/assets/img/files/${pdf.replace(/\.pdf$/, '')}-${i + 1}.webp`).join(',');

function fileCard({ pdf, pages, title, note }) {
  const base = pdf.replace(/\.pdf$/, '');
  return `<div class="filecard glass" data-reveal="rise">
  <button class="filecard__open" type="button" data-view data-title="${esc(title)}" data-pages="${filePages(pdf, pages)}" data-download="${pdf}" data-dl-href="/files/${pdf}">
    <span class="filecard__thumb"><img src="/assets/img/files/${base}-1.webp" alt="" loading="lazy"></span>
    <span class="filecard__text"><span class="filecard__title">${esc(title)}</span><span class="filecard__note">${esc(note)}</span></span>
    <span class="chip">View</span>
  </button>
  <a class="filecard__dl" href="/files/${pdf}" download="${pdf}" aria-label="Download ${esc(title)}">${icon('download')}</a>
</div>`;
}

function blocks(list) {
  return list.map((b) => {
    switch (b.t) {
      case 'lead': return `<p class="lead" data-reveal="rise">${b.text}</p>`;
      case 'p': return `<p data-reveal="rise">${b.text}</p>`;
      case 'note': return `<p class="note glass" data-reveal="rise">${b.text}</p>`;
      case 'figure': return figure(b.img, b.caption, { cls: b.narrow ? 'fig--narrow' : b.medium ? 'fig--medium' : '' });
      case 'figures': return `<div class="figrow figrow--${b.items.length}">${b.items.map((f) => figure(f.img, f.caption)).join('')}</div>`;
      case 'phones': return `<div class="phones phones--${b.items.length}">${b.items.map((f) => figure(f.img, f.caption, { cls: 'fig--phone' })).join('')}</div>`;
      case 'moodboard': return `<div class="mood"><div class="mood__grid">${b.items.map((id) => figure(id, '', { cls: 'fig--mood' })).join('')}</div><p class="caption">${b.caption}</p></div>`;
      case 'stats': return `<dl class="stats stats--${b.items.length}" data-reveal="stagger">${b.items.map(([n, l]) => `<div class="stat"><dt>${n}</dt><dd>${l}</dd></div>`).join('')}</dl>`;
      case 'iconcard': return `<div class="iconcard glass" data-reveal="rise">${img(b.img, { cls: 'iconcard__img', sizes: '88px', alt: b.title })}<div><p class="iconcard__title">${b.title}</p><p class="iconcard__text">${b.text}</p></div></div>`;
      case 'carousel': {
        const n = b.items.length;
        const slides = b.items.map(([id, cap], k) => `<div class="car__slide" role="group" aria-roledescription="slide" aria-label="${k + 1} of ${n}">${figure(id, cap, { reveal: false })}</div>`).join('');
        const thumbs = b.items.map(([id, cap], k) => `<button type="button" class="car__thumb" data-go="${k}" aria-label="Show screen ${k + 1}: ${esc(strip(cap))}" ${k === 0 ? 'aria-current="true"' : ''}>${img(id, { sizes: '90px', alt: '' })}</button>`).join('');
        return `<div class="cscar glass" data-reveal="rise"><p class="label cscar__label">${b.label}</p>
      <div class="car" data-car>
        <div class="car__track" tabindex="0" aria-label="${esc(b.label)}">${slides}</div>
        <div class="car__bar"><button type="button" class="car__btn" data-prev aria-label="Previous screen">${icon('back')}</button><span class="car__count" aria-live="polite"><b data-cur>1</b> / ${n}</span><button type="button" class="car__btn" data-next aria-label="Next screen">${icon('arrow')}</button></div>
        <div class="car__thumbs">${thumbs}</div>
      </div></div>`;
      }
      case 'bars': return `<div class="bars glass" data-reveal="rise">${b.items.map(([label, pct, val]) => `<div class="bar"><span class="bar__label">${label}</span><span class="bar__track"><span class="bar__fill" style="--p:${pct}%"></span></span><span class="bar__val">${val}</span></div>`).join('')}</div>`;
      case 'facts': return `<dl class="facts" data-reveal="stagger">${b.items.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
      case 'list': return `<ul class="list" data-reveal="stagger">${b.items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
      case 'columns': return `<div class="cols" data-reveal="stagger">${b.items.map((c) => `<div class="col glass"><h4>${c.h}</h4><ul>${c.list.map((i) => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</div>`;
      case 'personas': return `<div class="personas" data-reveal="stagger">${b.items.map((p) => `<article class="persona"><p class="label">${p.tag}</p><h4>${p.name}</h4><p>${p.body}</p></article>`).join('')}</div>`;
      case 'quote': return `<blockquote class="quote" data-reveal="rise"><p>“${b.text}”</p><footer>${b.by}</footer></blockquote>`;
      case 'palette': return `<ul class="palette" data-reveal="stagger">${b.items.map(([hex, name]) => `<li><span class="swatch" style="--c:${hex}"></span><span class="palette__name">${name}</span><code>${hex}</code></li>`).join('')}</ul>`;
      case 'file': return fileCard(b);
      case 'embed': return `<div class="embed" data-reveal="rise"><div class="embed__phone"><iframe src="${b.src}" title="${esc(b.title)}" loading="lazy"></iframe></div><p class="embed__note">${b.note}</p></div>`;
      case 'link': return `<p class="extlink" data-reveal="rise"><a class="btn" href="${b.href}" target="_blank" rel="noopener">${b.label} ${icon('out')}</a><span>${b.note}</span></p>`;
      default: throw new Error('Unknown block ' + b.t);
    }
  }).join('\n');
}

/* ───────── shared chrome ───────── */
const RESUME_PAGES = '/assets/img/files/RoslyTavarez_Resume-1.webp';
const resumeAttrs = `data-view data-title="Résumé" data-pages="${RESUME_PAGES}" data-download="RoslyTavarez_Resume.pdf" data-dl-href="/files/RoslyTavarez_Resume.pdf"`;

function header(current) {
  const a = (href, label, key) => `<a href="${href}" ${current === key ? 'aria-current="page"' : ''}>${label}</a>`;
  return `<header class="site-head">
  <a class="mark" href="/" aria-label="Rosly Tavarez, home">Rosly Tavarez</a>
  <nav class="site-nav glass" aria-label="Primary">
    ${a('/#work', 'Work', 'work')}
    ${a('/play/', 'Play', 'play')}
    ${a('/about/', 'About', 'about')}
    <button type="button" ${resumeAttrs}>Résumé</button>
    <button type="button" data-contact>Contact</button>
  </nav>
</header>`;
}

function footer() {
  return `<footer class="site-foot" style="${tint('hero')}">
  <div class="site-foot__card">
    <span class="blobs" aria-hidden="true"><b></b><b></b><b></b></span>
    <div class="site-foot__glass glass glass--strong">
      <p class="site-foot__big" data-reveal="rise">${person.signoff}</p>
      <a class="site-foot__mail" href="mailto:${person.email}">${person.email}</a>
    </div>
  </div>
  <nav class="site-foot__nav" aria-label="Footer">
    <a href="/">Home</a>
    <a href="/play/">Play</a>
    <a href="/about/">About me</a>
    <button type="button" ${resumeAttrs}>Resume</button>
    <button type="button" data-contact>Contact</button>
  </nav>
  <div class="site-foot__base">
    <span>© 2026 Rosly Tavarez</span>
    <button type="button" class="totop" data-top>Back to top ↑</button>
  </div>
</footer>`;
}

function dialogs() {
  return `<dialog class="viewer" id="viewer" aria-labelledby="viewer-title">
  <div class="viewer__panel">
    <div class="viewer__bar">
      <p class="viewer__title" id="viewer-title"></p>
      <div class="viewer__actions">
        <a class="chip" data-viewer-dl href="#" download>${icon('download')}<span>Download</span></a>
        <button class="chip" type="button" data-viewer-fs aria-pressed="false">${icon('expand')}<span>Fullscreen</span></button>
        <button class="btn-close" type="button" data-viewer-close aria-label="Close">×</button>
      </div>
    </div>
    <div class="viewer__body" tabindex="0"></div>
  </div>
</dialog>
<dialog class="contact" id="contact" aria-labelledby="contact-title">
  <div class="contact__panel" style="${tint('hero')}">
    <span class="blobs" aria-hidden="true"><b></b><b></b><b></b></span>
    <div class="contact__glass glass glass--strong">
      <button class="btn-close" type="button" data-contact-close aria-label="Close">×</button>
      <p class="label">Contact</p>
      <h2 id="contact-title">Let’s work together.</h2>
      <p class="contact__lede">Have a thoughtful problem to solve? I’d love to hear about it. I’m open to UX and product design internships for summer 2027 and part-time roles during the school year.</p>
      <ul class="contact__list">
        <li><span class="contact__k">Email</span><a href="mailto:${person.email}">${person.email}</a><button type="button" class="chip copy" data-copy="${person.email}">${icon('copy')}<span>Copy</span></button></li>
        <li><span class="contact__k">LinkedIn</span><a href="${person.linkedin}" target="_blank" rel="noopener">linkedin.com/in/roslytavarez ${icon('out')}</a></li>
        <li><span class="contact__k">Résumé</span><button type="button" class="linklike" ${resumeAttrs}>View or download PDF</button></li>
      </ul>
    </div>
  </div>
</dialog>
<div class="curtain" aria-hidden="true"></div>`;
}

function shell({ title, desc, body, page, current, ogImage = '/assets/img/home/full/portrait.jpg' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My Portfolio!</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${ogImage}">
<meta name="theme-color" content="#F3F5F7">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/favicon.png" sizes="64x64" type="image/png">
<link rel="apple-touch-icon" href="/assets/favicon.png">
<link rel="preload" href="/assets/fonts/unbounded-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/schibsted-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v=${VERSION}">
<script>(function(d){var h=d.documentElement;h.classList.add('js');try{if(!('onpagereveal' in window)&&sessionStorage.getItem('pt')){h.classList.add('is-entering')}}catch(e){}setTimeout(function(){h.classList.add('reveal-ready');h.classList.remove('is-entering')},3000)})(document);</script>
<script defer src="/assets/vendor/gsap.min.js"></script>
<script defer src="/assets/vendor/ScrollTrigger.min.js"></script>
<script defer src="/assets/vendor/SplitText.min.js"></script>
<script defer src="/assets/vendor/Flip.min.js"></script>
<script defer src="/assets/vendor/lenis.min.js"></script>
<script defer src="/assets/js/fx.js?v=${VERSION}"></script>
<script defer src="/assets/js/site.js?v=${VERSION}"></script>
</head>
<body class="page-${page}">
${page === 'home' ? '<div class="aura" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b><b></b></div>' : ''}
<a class="skip" href="#main">Skip to content</a>
${header(current)}
<main id="main">
${body}
</main>
${footer()}
${dialogs()}
</body>
</html>`;
}

/* A glass folder: frosted front, colored "liquid" blobs and a thumbnail tucked behind it. */
function glassFolder(key, { inner = '', label = '', thumb = '', seed = 1 } = {}) {
  return `<span class="gfolder" style="${tint(key)}" aria-hidden="true">
    <span class="gfolder__tab"></span>
    <span class="gfolder__back"></span>
    <span class="blobs"><b></b><b></b><b></b></span>
    ${thumb ? `<span class="gfolder__thumb">${thumb}</span>` : ''}
    <span class="gfolder__front glass">${sparkles(6, seed)}${label ? `<span class="gfolder__label">${label}</span>` : ''}${inner}</span>
  </span>`;
}

/* ───────── home: lanyard ID badge + "who's visiting?" ───────── */
function barcode(seed = 7) {
  let s = seed, x = 0, bars = '';
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  while (x < 118) { const w = r() > 0.6 ? 3 : r() > 0.5 ? 2 : 1; bars += `<rect x="${x}" y="0" width="${w}" height="26"/>`; x += w + 1 + Math.floor(r() * 2); }
  return `<svg class="badge__code" viewBox="0 0 120 26" aria-hidden="true">${bars}</svg>`;
}

function visitHero() {
  const b = visit.badge;
  const strapText = Array(8).fill('ROSLY TAVAREZ ✦ UX DESIGN ✦ ').join('');
  const tickets = visit.visitors.map((v, i) => `<li>
      <button type="button" class="ticket" data-pick="${v.key}" data-sfx="none">
        <span class="ticket__main">
          <span class="ticket__im">I’m a</span>
          <span class="ticket__label">${v.label}</span>
          <span class="ticket__text">${v.text}</span>
          <span class="ticket__time"><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 4.5V8l2.4 1.6" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>${v.time}</span>
        </span>
        <span class="ticket__stub" aria-hidden="true"><span class="ticket__n">${String(i + 1).padStart(2, '0')}</span>${icon('arrow')}</span>
      </button>
    </li>`).join('');
  return `<section class="visit" id="visit" data-picker style="${tint('hero')}">
  <div class="lanyard" data-lanyard>
    <div class="lanyard__rig" data-rig>
      <span class="lanyard__strap" aria-hidden="true"><span>${strapText}</span></span>
      <div class="badge" data-badge aria-label="ID badge for Rosly Tavarez, UX designer. Drag it to swing." role="img">
        <span class="badge__clip" aria-hidden="true"></span>
        <div class="badge__card">
          <div class="badge__top"><span>${b.title}</span><span>${b.id}</span></div>
          <div class="badge__photo">
            <img src="/assets/img/${b.photo}" width="640" height="800" alt="Portrait of Rosly Tavarez" draggable="false" fetchpriority="high">
            <span class="badge__scan" data-scan aria-hidden="true"></span>
            <span class="badge__stamp" data-stamp aria-hidden="true">Access<br>granted</span>
          </div>
          <div class="badge__body">
            <p class="badge__name">${person.name}</p>
            <p class="badge__role">UX Designer <span class="badge__open"><i></i>${b.status}</span></p>
            <dl class="badge__stats">${b.stats.map(([n, l]) => `<div><dt>${n}</dt><dd>${l}</dd></div>`).join('')}</dl>
            <p class="badge__access"><span>Access</span><b data-access><i></i><span>Awaiting scan</span></b></p>
            <div class="badge__foot"><span class="badge__sig">Rosly</span>${barcode(11)}</div>
          </div>
          <span class="badge__shine" aria-hidden="true"></span>
        </div>
      </div>
    </div>
    <p class="visit__drag" aria-hidden="true">grab my badge →<br>give it a swing</p>
  </div>
  <div class="visit__pick">
    <h1 class="label visit__kicker" data-hero>${person.name} · UX designer</h1>
    <p class="visit__h" data-hero data-notes>${visit.heading}</p>
    <p class="visit__sub" data-hero>${visit.sub}</p>
    <ol class="tickets" data-hero>${tickets}</ol>
    <button type="button" class="visit__guest" data-pick="guest" data-sfx="none" data-hero>Just looking? Take a guest pass ${icon('arrow')}</button>
  </div>
</section>`;
}

function tracks() {
  const r = visit.recruiter;
  const start = projects.find((p) => p.slug === r.start) || projects[0];
  const playThumbs = play.design.projects.slice(0, 4).map((p) => {
    const slug = p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return `<a class="track__thumb" href="/play/#${slug}">${img(p.imgs[0][0], { sizes: '220px', alt: p.title })}<span>${p.title}</span></a>`;
  }).join('');
  return `<section class="tracks" id="tracks" aria-live="polite">
  <div class="track glass glass--strong" data-track="recruiter" hidden>
    <p class="label">Viewing as recruiter</p>
    <h2 class="track__h">${r.title}</h2>
    <div class="track__grid">
      <dl class="track__facts">${r.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <ul class="track__wins">${r.wins.map(([n, l]) => `<li><b data-count="${n}">${n}</b><span>${l}</span></li>`).join('')}</ul>
    </div>
    <div class="track__cta">
      <button class="btn" type="button" ${resumeAttrs}>${icon('download')} Résumé</button>
      <button class="btn btn--glass" type="button" data-contact>Contact me</button>
      <a class="btn btn--glass" href="${person.linkedin}" target="_blank" rel="noopener">LinkedIn ${icon('out')}</a>
      <a class="track__link" href="/work/${start.slug}/">Short on time? Read ${start.title} ${icon('arrow')}</a>
    </div>
  </div>
  <div class="track glass glass--strong" data-track="lead" hidden>
    <p class="label">Viewing as design lead</p>
    <h2 class="track__h">${visit.lead.title}</h2>
    <p class="track__p">${visit.lead.text}</p>
    <div class="track__cta">
      <a class="btn" href="/work/${start.slug}/">Open ${start.title} ${icon('arrow')}</a>
      <a class="btn btn--glass" href="#work" data-jump>All case studies ↓</a>
    </div>
  </div>
  <div class="track glass glass--strong" data-track="friend" hidden>
    <p class="label">Viewing as a friend</p>
    <h2 class="track__h">${visit.friend.title}</h2>
    <p class="track__p">${visit.friend.text}</p>
    <div class="track__thumbs">${playThumbs}</div>
    <div class="track__cta">
      <a class="btn" href="/play/">Go to Play ${icon('arrow')}</a>
      <a class="btn btn--glass" href="/about/">About me</a>
    </div>
  </div>
</section>`;
}

/* ───────── home ───────── */
function home() {
  const cards = projects.map((p, i) => `<li class="poster" style="${tint(p.slug)}">
    <a class="poster__link" href="/work/${p.slug}/">
      <span class="poster__text">
        <span class="poster__title" style="view-transition-name: t-${p.slug}">${p.title}</span>
        <span class="poster__kicker">${p.kicker}</span>
        <span class="poster__meta">${p.kind} · ${p.year}</span>
      </span>
      ${glassFolder(p.slug, { label: `Case ${String(i + 1).padStart(2, '0')}${p.inProgress ? ' · in progress' : ''}`, thumb: img(p.cover, { sizes: '(min-width: 900px) 30vw, 70vw', alt: '' }), seed: i + 3 })}
      <span class="poster__foot"><span class="chip">Open case ${icon('arrow')}</span></span>
    </a>
  </li>`).join('');

  const body = `
${visitHero()}
${tracks()}

<section class="work" id="work" aria-labelledby="work-h">
  <div class="work__head">
    <h2 id="work-h" class="h-section" data-reveal="rise">Selected work</h2>
    <p class="work__count">${projects.length} case studies</p>
  </div>
  <ol class="posters">${cards}</ol>
</section>

<section class="intro">
  <p class="label">A little about me</p>
  <p class="intro__text" data-reveal="rise">I don’t wait to be told a problem exists. I tend to naturally notice things nobody’s looking at, and then fix them.</p>
  <p class="intro__more" data-reveal="rise">I study UX design and advertising at UNT, and I’m drawn to problems where feelings get in the way: the blank page, the cluttered feed, the chore nobody admits to skipping.</p>
  <a class="btn btn--glass" href="/about/">More about me ${icon('arrow')}</a>
</section>`;
  return shell({ title: 'Rosly Tavarez · UX Designer', desc: person.tagline, body, page: 'home', current: 'work' });
}

/* ───────── case study ───────── */
function caseStudy(p) {
  const idx = projects.indexOf(p);
  const others = projects.filter((o) => o.slug !== p.slug);
  const steps = p.sections.map((s, i) => `<li><a href="#${s.id}" data-step-link="${s.id}"><span class="tl__n">${String(i + 1).padStart(2, '0')}</span><span class="tl__label">${s.step}</span></a></li>`).join('');
  const secs = p.sections.map((s, i) => `<section class="cs__sec" id="${s.id}" data-step="${s.id}">
    <p class="label"><span class="cs__num">${String(i + 1).padStart(2, '0')}</span> ${s.step}</p>
    <h2 data-reveal="rise">${s.title}</h2>
    ${blocks(s.blocks)}
  </section>`).join('');
  const more = others.map((o) => `<li style="${tint(o.slug)}">
    <a class="more__link glass" href="/work/${o.slug}/">
      <span class="more__img"><span class="blobs" aria-hidden="true"><b></b><b></b></span>${img(o.cover, { sizes: '(min-width: 900px) 25vw, 80vw', alt: '' })}</span>
      <span class="more__title" style="view-transition-name: t-${o.slug}">${o.title}</span>
      <span class="more__sum">${o.kicker}</span>
    </a>
  </li>`).join('');

  const body = `
<article class="cs" data-slug="${p.slug}" style="${tint(p.slug)}">
  <header class="cs__head">
    <div class="cs__intro">
      <a class="backlink" href="/#work">${icon('back')} All work</a>
      <p class="label" data-hero>Case ${String(idx + 1).padStart(2, '0')} · ${p.kicker}</p>
      <h1 class="cs__title" style="view-transition-name: t-${p.slug}">${p.title}</h1>
      <p class="cs__summary" data-hero>${p.summary}</p>
    </div>
    <div class="cs__art" data-hero-art>${glassFolder(p.slug, { label: p.inProgress ? 'In progress' : p.year, seed: idx + 7 })}</div>
    <dl class="cs__meta" data-hero>
      <div class="glass"><dt>Role</dt><dd>${p.role}</dd></div>
      <div class="glass"><dt>Timeline</dt><dd>${p.timeline}</dd></div>
      <div class="glass"><dt>Team</dt><dd>${p.team}</dd></div>
      <div class="glass"><dt>Tools</dt><dd>${p.tools}</dd></div>
    </dl>
  </header>
  <div class="cs__cover">${figure(p.cover, '', { cls: 'fig--cover' })}</div>

  <div class="cs__body">
    <aside class="tl" aria-label="Case study timeline">
      <div class="tl__inner glass">
        <p class="label">Process</p>
        <div class="tl__track" aria-hidden="true"><span class="tl__fill"></span></div>
        <ol>${steps}</ol>
      </div>
    </aside>
    <div class="cs__content">${secs}</div>
  </div>
</article>

<section class="more" aria-labelledby="more-h">
  <div class="more__head">
    <h2 id="more-h" class="h-section" data-reveal="rise">Read more of my case studies</h2>
  </div>
  <ul class="more__list">${more}</ul>
</section>`;
  return shell({ title: `${p.title} · Rosly Tavarez`, desc: p.summary, body, page: 'case', current: 'work', ogImage: `/assets/img/${meta[p.cover].full}` });
}

/* ───────── about ───────── */
function aboutPage() {
  const body = `
<section class="scrap" aria-labelledby="scrap-h">
  <h1 id="scrap-h" class="sr">About Rosly Tavarez</h1>

  <div class="folder" data-reveal="rise">
    <span class="folder__tab">UX Designer</span>
    <div class="folder__back"></div>
    <div class="folder__sheet">
      <p class="folder__by">Designed by ${person.name}</p>
      <figure class="clip-photo" data-drag>
        <img src="/assets/img/home/badge.webp" alt="Rosly Tavarez" width="640" height="800" draggable="false">
        <img class="clip-photo__clip" src="/assets/deco/paperclip.svg" alt="" aria-hidden="true" draggable="false">
      </figure>
    </div>
    <div class="folder__vellum">
      <canvas class="pixscript" data-pixscript="Portfolio" aria-label="Portfolio" role="img"></canvas>
      <span class="folder__year">2026</span>
      <div class="folder__foot"><a href="${person.linkedin}" target="_blank" rel="noopener">in/roslytavarez</a><a href="mailto:${person.email}">${person.email}</a></div>
    </div>
    <img class="doily doily--a" src="/assets/deco/doily.svg" alt="" aria-hidden="true" data-drag draggable="false">
  </div>

  <div class="spread" data-reveal="rise">
    <div class="loose" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <div class="page page--l">
      <span class="page__script page__script--about" aria-hidden="true">About</span>
      <div class="vellum">
        <div class="vellum__col">
          <h3>work experience</h3>
          ${about.experience.map((x) => `<p><span class="tag">[${x.role.toLowerCase()}]</span><b>${x.org}</b>${x.when}</p>`).join('')}
          <p><span class="tag">[ambassador]</span><b>Adobe</b>Aug 2026 to Present</p>
          <h3>skills</h3>
          <p class="list">ux research<br>interaction design<br>prototyping<br>brand identity<br>visual design<br>usability testing</p>
        </div>
        <div class="vellum__col">
          <h3>language</h3>
          <p class="list">english<br>spanish</p>
          <h3>software</h3>
          <p class="list">${about.toolbox.join('<br>')}</p>
        </div>
      </div>
    </div>
    <div class="rings" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="page page--r">
      <div class="tape-note">
        <img class="tape-note__clip" src="/assets/deco/paperclip.svg" alt="" aria-hidden="true">
        <p>I’m a UX designer and fine artist based in Denton, Texas.</p>
        <p>I don’t wait to be told a problem exists. I notice the things nobody’s looking at, then design my way to a fix that feels simple.</p>
      </div>
      <figure class="polaroid" data-drag>
        ${img('about/street', { sizes: '220px', alt: 'Rosly Tavarez' })}
      </figure>
      <div class="page__info">
        <h3>education</h3>
        <p><span class="tag">[bfa]</span><b>UX Design @ ${about.education.school}</b>Advertising minor · ${about.education.when.replace('Expected ', 'expected ')}</p>
        <h3>awards</h3>
        <p class="list">${about.honors.join('<br>')}</p>
      </div>
      <div class="nametag" data-drag>
        <span class="nametag__hi">Hi, my name is</span>
        <span class="nametag__name">${person.name}</span>
        <span class="nametag__sm">${person.email}<br>Denton, Texas</span>
      </div>
      <span class="page__script page__script--me" aria-hidden="true">Me</span>
    </div>
  </div>
  <p class="scrap__hint" aria-hidden="true">psst: the photos, lace and name tag can be moved around</p>
</section>

<section class="about" style="${tint('home')}">
  <div class="about__text about__text--wide">
    <p class="lead" data-reveal="rise">${about.intro}</p>
    ${about.more.map((t) => `<p data-reveal="rise">${t}</p>`).join('')}
    <div class="about__cta" data-reveal="rise">
      <button type="button" class="btn" ${resumeAttrs}>View résumé</button>
      <a class="btn btn--glass" href="/files/RoslyTavarez_Resume.pdf" download="RoslyTavarez_Resume.pdf">${icon('download')} Download PDF</a>
      <button type="button" class="btn btn--glass" data-contact>Get in touch</button>
    </div>
  </div>

  <div class="about__sec">
    <h2 class="h-section" data-reveal="rise">Experience</h2>
    <ol class="xp">${about.experience.map((x) => `<li class="xp__item glass" data-reveal="rise">
      <p class="xp__when">${x.when}</p>
      <div><h3>${x.role}</h3><p class="xp__org">${x.org}</p><ul>${x.points.map((pt) => `<li>${pt}</li>`).join('')}</ul></div>
    </li>`).join('')}
    <li class="xp__item glass" data-reveal="rise"><p class="xp__when">Also</p><div><h3>${about.roles.join(' · ')}</h3></div></li>
    </ol>
  </div>

  <div class="about__sec about__cols" data-reveal="stagger">
    <div class="glass card"><h2>Education</h2><p><b>${about.education.school}</b><br>${about.education.degree}<br><span class="muted">${about.education.when}</span></p><p class="label">Honors</p><ul>${about.honors.map((h) => `<li>${h}</li>`).join('')}</ul></div>
    <div class="about__stack">
      <div class="glass card"><h2>Toolbox</h2><ul class="chips">${about.toolbox.map((t) => `<li class="chip">${t}</li>`).join('')}</ul></div>
      <div class="glass card"><h2>Languages</h2><ul><li>English</li><li>Spanish (bilingual)</li></ul></div>
    </div>
    <div class="glass card"><h2>Certifications</h2><ul>${about.certifications.map((c) => `<li>${c}</li>`).join('')}</ul></div>
  </div>
</section>`;
  return shell({ title: 'About · Rosly Tavarez', desc: about.intro, body, page: 'about', current: 'about' });
}

/* ───────── play: sidebar index + masonry wall + lightbox ───────── */
function playPage() {
  const d = play.design;
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  let n = 0;
  const total = d.projects.reduce((a, p) => a + p.imgs.length, 0);
  const nav = d.projects.map((p) => `<a href="#${slug(p.title)}" data-spy="${slug(p.title)}"><span>${p.title}</span><small>${String(p.imgs.length).padStart(2, '0')}</small></a>`).join('')
    + `<a href="#side-quests" data-spy="side-quests"><span>More side quests</span><small>${String(play.quests.length).padStart(2, '0')}</small></a>`;
  const sets = d.projects.map((p) => {
    const items = p.imgs.map(([id, cap], k) => {
      const m = meta[id];
      const i = n++;
      return `<button type="button" class="pg__item" data-pg="${i}" data-sfx="none"
        data-full="/assets/img/${m.full}" data-src="/assets/img/${id}.webp" data-w="${m.w}" data-h="${m.h}"
        data-set="${esc(p.title)}" data-kind="${esc(p.kind)}" data-cap="${esc(cap)}" data-k="${k + 1}" data-of="${p.imgs.length}"
        aria-label="Open ${esc(p.title)}, ${esc(cap)}">
        <span class="pg__frame" style="aspect-ratio:${m.w}/${m.h}">${img(id, { sizes: '(min-width: 900px) 34vw, 92vw', alt: cap })}</span>
        <span class="pg__cap"><b>${String(i + 1).padStart(3, '0')}</b><span>${cap}</span></span>
      </button>`;
    }).join('');
    return `<section class="pg__set" id="${slug(p.title)}" data-spy-target="${slug(p.title)}">
      <div class="pg__grid">
        <header class="pg__head"><p class="label">${p.kind}</p><h2>${p.title}</h2><p>${p.text}</p></header>
        ${items}
      </div>
    </section>`;
  }).join('');
  const quests = play.quests.map((q) => `<article class="glass card quest">
      <p class="label">${q.status}</p>
      <h3>${q.title}</h3>
      <p>${q.body}</p>
    </article>`).join('');
  const texts = Object.fromEntries(d.projects.map((p) => [p.title, p.text]));
  const body = `
<section class="pg" style="${tint('play')}">
  <aside class="pg__side">
    <div class="pg__sideIn">
      <p class="label" data-hero>Play · ${total} pieces</p>
      <h1 class="pg__title" data-hero>Side quests.</h1>
      <p class="pg__intro" data-hero>${play.intro}</p>
      <nav class="pg__nav" aria-label="Projects" data-hero>${nav}</nav>
      <p class="pg__hint" data-hero>Click any piece to look closer. Use ← → to browse.</p>
    </div>
  </aside>
  <div class="pg__main">
    ${sets}
    <section class="pg__set pg__quests" id="side-quests" data-spy-target="side-quests">
      <h2 class="h-section">More side quests</h2>
      <div class="quests">${quests}</div>
    </section>
  </div>
</section>
<dialog class="lb" id="lb" aria-label="Artwork viewer">
  <script type="application/json" data-lb-texts>${JSON.stringify(texts).replace(/</g, '\\u003c')}</script>
  <div class="lb__info">
    <div class="lb__bar">
      <button type="button" class="lb__btn" data-lb-close aria-label="Close" data-sfx="close">×</button>
      <span class="lb__count"><b data-lb-n>1</b> / ${total}</span>
      <button type="button" class="lb__btn" data-lb-prev aria-label="Previous" data-sfx="prev">‹</button>
      <button type="button" class="lb__btn" data-lb-next aria-label="Next" data-sfx="next">›</button>
    </div>
    <div class="lb__text" aria-live="polite">
      <p class="label" data-lb-kind></p>
      <h2 class="lb__title" data-lb-set></h2>
      <p class="lb__cap" data-lb-cap></p>
      <p class="lb__desc" data-lb-desc></p>
      <a class="chip" data-lb-dl href="#" download>${icon('download')}<span>Download</span></a>
    </div>
    <p class="lb__keys">← → browse · esc close</p>
  </div>
  <div class="lb__stage" data-lb-stage><img class="lb__img" alt="" data-lb-img></div>
</dialog>`;
  return shell({ title: 'Play · Rosly Tavarez', desc: play.intro, body, page: 'play', current: 'play', ogImage: '/assets/img/play/full/guppy-poster.jpg' });
}

function notFound() {
  return shell({ title: 'Not found · Rosly Tavarez', desc: 'Page not found', body: `<section class="nf"><h1>Page not found.</h1><p>That link may have moved. Try the <a href="/">homepage</a>.</p></section>`, page: 'nf' });
}

function relativize(rel, html) {
  const depth = rel.split('/').length - 1;
  const pre = depth ? '../'.repeat(depth) : './';
  return html.replace(/(href|src|data-pages|data-dl-href|data-full|data-src|content)="\/(?!\/)([^"]*)"/g, (m, a, v) => {
    if (a === 'content' && !v.startsWith('assets/')) return m;
    return `${a}="${v.split(',').map((u, i) => (i ? u.replace(/^\//, pre) : pre + u)).join(',')}"`;
  });
}

function write(rel, html) {
  if (rel !== '404.html') html = relativize(rel, html);
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
}

write('index.html', home());
write('about/index.html', aboutPage());
write('play/index.html', playPage());
write('404.html', notFound());
for (const p of projects) {
  // Hand-built case study pages live in source/pages/<slug>.html and are copied as-is.
  const custom = path.join(path.dirname(new URL(import.meta.url).pathname), 'pages', `${p.slug}.html`);
  if (fs.existsSync(custom)) {
    const f = path.join(OUT, 'work', p.slug, 'index.html');
    fs.mkdirSync(path.dirname(f), { recursive: true });
    // Hand-built pages get the shared sound + visitor dock.
    const html = fs.readFileSync(custom, 'utf8').replace('</body>', `<script defer src="../../assets/js/fx.js?v=${VERSION}"></script>\n</body>`);
    fs.writeFileSync(f, html);
  }
  else write(`work/${p.slug}/index.html`, caseStudy(p));
}
console.log('built', projects.length + 4, 'pages');
