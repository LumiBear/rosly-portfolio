// Static site generator for Rosly's portfolio (glass edition). Run: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { person, projects, about, play } from './content.mjs';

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
const RESUME_PAGES = '/assets/img/files/RoslyTavarez_Resume-1.webp?v=2026-12';
const resumeAttrs = `data-view data-title="Résumé" data-pages="${RESUME_PAGES}" data-download="RoslyTavarez_Resume.pdf" data-dl-href="/files/RoslyTavarez_Resume.pdf?v=2026-12"`;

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
<script defer src="/assets/js/site.js?v=${VERSION}"></script>
</head>
<body class="page-${page}">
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
<section class="hero" style="${tint('hero')}">
  <div class="hero__text">
    <p class="label" data-hero>UX designer</p>
    <h1 class="hero__name" data-hero>Rosly<br>Tavarez</h1>
    <p class="hero__tag" data-hero>${person.tagline}</p>
    <div class="hero__cta" data-hero>
      <a class="btn" href="#work">See the work ${icon('arrow')}</a>
      <button class="btn btn--glass" type="button" ${resumeAttrs}>Résumé</button>
    </div>
    <p class="hero__now" data-hero>Currently Union Arts Associate at UNT and an Adobe Student Ambassador. Looking for summer 2027 internships.</p>
  </div>
  <div class="hero__art" data-hero-art>
    ${glassFolder('hero', { label: 'Portfolio', seed: 2 })}
  </div>
</section>

<section class="work" id="work" aria-labelledby="work-h">
  <div class="work__head">
    <h2 id="work-h" class="h-section" data-reveal="rise">Selected work</h2>
    <p class="work__count">${projects.length} case studies</p>
  </div>
  <ol class="posters">${cards}</ol>
</section>

<section class="intro">
  <p class="label">A little about me</p>
  <p class="intro__text" data-reveal="rise">I study UX design and advertising at UNT, and I’m drawn to problems where feelings get in the way: the blank page, the cluttered feed, the chore nobody admits to skipping.</p>
  <a class="btn btn--glass" href="/about/">More about me ${icon('arrow')}</a>
</section>`;
  return shell({ title: 'Rosly Tavarez · UX Designer', desc: person.tagline, body, page: 'home', current: 'work' });
}


/* "More case studies" row injected into hand-built case study pages, above the footer */
function withMore(html, p) {
  if (html.includes('class="pf-more"') || !html.includes('<footer class="pf-foot"')) return html;
  const tc = (html.match(/<meta name="theme-color" content="#([0-9a-fA-F]{6})"/) || [])[1] || 'ffffff';
  const lum = [0, 2, 4].map((i) => parseInt(tc.slice(i, i + 2), 16)).reduce((a, b) => a + b, 0) / 3;
  const dark = lum < 128;
  const others = projects.filter((o) => o.slug !== p.slug);
  const cards = others.map((o) => `<a class="pfm-card" href="../${o.slug}/"><span class="pfm-img"><img src="../../assets/img/${o.cover}.webp" alt="" loading="lazy" width="${meta[o.cover].w}" height="${meta[o.cover].h}"></span><span class="pfm-tx"><b>${o.title}</b><small>${o.kicker}</small></span><span class="pfm-go" aria-hidden="true">→</span></a>`).join('');
  const css = `<style>.pf-more{max-width:1360px;margin:120px auto 0;padding:0 clamp(18px,4vw,56px);font-family:"Schibsted Grotesk","PJS",system-ui,sans-serif;--pfm-ink:${dark ? '#f4f2ee' : '#1d1d22'};--pfm-mute:${dark ? 'rgba(255,255,255,.6)' : 'rgba(20,20,30,.58)'};--pfm-card:${dark ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.72)'};--pfm-line:${dark ? 'rgba(255,255,255,.12)' : 'rgba(20,20,40,.1)'}}
.pf-more h2{font:400 clamp(26px,3vw,40px)/1.1 Unbounded,"Helvetica Neue",Arial,sans-serif;letter-spacing:-.03em;color:var(--pfm-ink);margin:0 0 26px}
.pfm-grid{display:grid;grid-template-columns:repeat(${others.length},1fr);gap:16px}
.pfm-card{display:flex;flex-direction:column;text-decoration:none;color:var(--pfm-ink);background:var(--pfm-card);border:1px solid var(--pfm-line);border-radius:28px;overflow:hidden;position:relative;transition:transform .5s cubic-bezier(.2,.7,.2,1),box-shadow .5s}
.pfm-card:hover{transform:translateY(-6px);box-shadow:0 30px 60px -30px rgba(0,0,0,${dark ? '.8' : '.3'})}
.pfm-img{aspect-ratio:16/10;overflow:hidden;display:block;background:var(--pfm-line)}.pfm-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .8s cubic-bezier(.2,.7,.2,1)}.pfm-card:hover .pfm-img img{transform:scale(1.04)}
.pfm-tx{padding:20px 64px 22px 22px;display:block}.pfm-tx b{display:block;font-size:22px;letter-spacing:-.02em;font-weight:700}.pfm-tx small{display:block;margin-top:6px;font-size:14px;color:var(--pfm-mute);line-height:1.35}
.pfm-go{position:absolute;right:20px;bottom:22px;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--pfm-line);font-size:15px}
@media(max-width:800px){.pfm-grid{grid-template-columns:1fr}.pf-more{margin-top:80px}}</style>`;
  const block = `${css}<section class="pf-more" aria-labelledby="pfm-h"><h2 id="pfm-h">More case studies</h2><div class="pfm-grid">${cards}</div></section>\n`;
  return html.replace('<footer class="pf-foot"', block + '<footer class="pf-foot"');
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
<section class="about" style="${tint('home')}">
  <div class="about__grid">
    <div class="about__text">
      <p class="label" data-hero>About me</p>
      <h1 class="about__title">Hi, I’m Rosly.</h1>
      <p class="lead" data-reveal="rise">${about.intro}</p>
      ${about.more.map((t) => `<p data-reveal="rise">${t}</p>`).join('')}
      <div class="about__cta" data-reveal="rise">
        <button type="button" class="btn" ${resumeAttrs}>View résumé</button>
        <a class="btn btn--glass" href="/files/RoslyTavarez_Resume.pdf?v=2026-12" download="RoslyTavarez_Resume.pdf">${icon('download')} Download PDF</a>
        <button type="button" class="btn btn--glass" data-contact>Get in touch</button>
      </div>
    </div>
    <div class="about__art" data-hero-art>
      <span class="blobs" aria-hidden="true"><b></b><b></b><b></b></span>
      <span class="about__photo">${img('about/street', { eager: true, sizes: '(min-width: 900px) 34vw, 80vw', alt: 'Rosly Tavarez' })}</span>
      <span class="about__caption"><span class="about__caption-name">Rosly Tavarez</span><span class="about__caption-role">UX Designer · UNT ’29</span></span>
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

/* ───────── play / side quests ───────── */
function playPage() {
  const d = play.design;
  const slug = (t) => t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const tile = ([id, cap]) => `<div class="pg-tile">${figure(id, cap, { cls: 'pg-fig' })}</div>`;
  const sec = (id, kind, title, text, imgs) => `<section class="pg-sec" id="${id}" data-pg>
      <header class="pg-sec__head" data-reveal="rise">${kind ? `<p class="label">${kind}</p>` : ''}<h2>${title}</h2>${text ? `<p>${text}</p>` : ''}</header>
      <div class="pg-grid">${imgs.map(tile).join('')}</div>
    </section>`;
  const photo = play.photos.map((p) => sec(slug(p.title), 'Photography', p.title, p.text, p.imgs)).join('');
  const designs = d.projects.map((p) => sec(slug(p.title), p.kind, p.title, p.text, p.imgs)).join('');
  const quests = play.quests.map((q) => `<article class="glass card quest" data-reveal="rise">
      <p class="label">${q.status}</p>
      <h3>${q.title}</h3>
      <p>${q.body}</p>
    </article>`).join('');
  const link = (id, t, cls = '') => `<a class="pg-nav__a ${cls}" href="#${id}" data-nav="${id}">${t}</a>`;
  const nav = `<nav class="pg-nav" aria-label="Play sections">
      <span class="pg-nav__group">Photography</span>
      ${play.photos.map((p) => link(slug(p.title), p.title, 'pg-nav__sub')).join('')}
      <span class="pg-nav__group pg-nav__group--gap">Graphic design</span>
      ${d.projects.map((p) => link(slug(p.title), p.title, 'pg-nav__sub')).join('')}
      <span class="pg-nav__rule" aria-hidden="true"></span>
      ${link('side-quests', 'Side quests')}
    </nav>`;
  const body = `
<section class="pg" style="${tint('play')}">
  <aside class="pg-side">
    <p class="label" data-hero>Play</p>
    <h1 class="pg-title">${play.headline}</h1>
    <p class="pg-intro">${play.intro}</p>
    ${nav}
  </aside>
  <div class="pg-main">
    ${photo}
    ${designs}
    <section class="pg-sec" id="side-quests" data-pg>
      <header class="pg-sec__head" data-reveal="rise"><p class="label">Building</p><h2>Side quests</h2></header>
      <div class="quests pg-quests">${quests}</div>
    </section>
  </div>
</section>
<script>(function(){var as=[].slice.call(document.querySelectorAll('.pg-nav__a'));var map={};as.forEach(function(a){map[a.dataset.nav]=a});var on=null;function set(id){if(on===id)return;on=id;as.forEach(function(a){a.classList.toggle('is-on',a.dataset.nav===id)});var a=map[id];if(a&&a.scrollIntoView&&matchMedia('(max-width: 900px)').matches){var n=a.parentNode;n.scrollTo({left:a.offsetLeft-n.clientWidth/2+a.clientWidth/2,behavior:'smooth'})}}var secs=[].slice.call(document.querySelectorAll('[data-pg]'));function tick(){var y=innerHeight*0.35,cur=secs[0].id;secs.forEach(function(s){if(s.getBoundingClientRect().top<y)cur=s.id});set(cur)}addEventListener('scroll',tick,{passive:true});tick();})();</script>`;
  return shell({ title: 'Play · Rosly Tavarez', desc: play.intro, body, page: 'about', current: 'play', ogImage: '/assets/img/play/full/photo-1.jpg' });
}

function notFound() {
  return shell({ title: 'Not found · Rosly Tavarez', desc: 'Page not found', body: `<section class="nf"><h1>Page not found.</h1><p>That link may have moved. Try the <a href="/">homepage</a>.</p></section>`, page: 'nf' });
}

function relativize(rel, html) {
  const depth = rel.split('/').length - 1;
  const pre = depth ? '../'.repeat(depth) : './';
  return html.replace(/(href|src|data-pages|data-dl-href|content)="\/(?!\/)([^"]*)"/g, (m, a, v) => {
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
  if (fs.existsSync(custom)) { const f = path.join(OUT, 'work', p.slug, 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, withMore(fs.readFileSync(custom, 'utf8'), p)); }
  else write(`work/${p.slug}/index.html`, caseStudy(p));
}
console.log('built', projects.length + 4, 'pages');
