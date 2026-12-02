/* Rosly Tavarez portfolio: interaction layer.
   One signature motion per surface: masked line rises for type, vertical wipes for media,
   a red progress thread for the case-study timeline, and zoom-from-origin for the viewer. */
(() => {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';
  const crossDocVT = 'onpagereveal' in window;

  if (!hasGsap) { root.classList.add('reveal-ready'); return; }
  const { gsap } = window;
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
  gsap.config({ nullTargetWarn: false });
  const EXPO = 'expo.out';

  /* ───────── smooth scroll ───────── */
  let lenis = null;
  if (!reduced && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target, offset = 0) => {
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
    else {
      const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  /* ───────── header: solid after hero, hides on scroll down ───────── */
  const head = document.querySelector('.site-head');
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    head.classList.toggle('is-solid', y > 40);
    const hide = y > lastY && y > 400 && !document.querySelector('dialog[open]');
    head.classList.toggle('is-hidden', hide);
    document.body.classList.toggle('head-hidden', hide);
    lastY = y;
  };
  if (lenis) lenis.on('scroll', onScroll); else window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ───────── page intro ───────── */
  function intro() {
    const tl = gsap.timeline({ defaults: { ease: EXPO } });
    const bits = document.querySelectorAll('[data-hero]');
    if (bits.length) tl.from(bits, { y: 26, opacity: 0, filter: 'blur(12px)', duration: 1.2, stagger: 0.08, clearProps: 'filter' }, 0.1);
    const art = document.querySelector('[data-hero-art]');
    if (art) {
      tl.fromTo(art.querySelectorAll('.gfolder__back, .gfolder__tab'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, clearProps: 'transform,opacity' }, 0.2)
        .from(art.querySelectorAll('.blobs b'), { scale: 0.2, opacity: 0, duration: 1.8, stagger: 0.1, ease: 'expo.out' }, 0.3)
        .fromTo(art.querySelector('.gfolder__front'), { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, clearProps: 'transform,opacity' }, 0.45)
        .from(art.querySelectorAll('.sparkles i'), { scale: 0, duration: 0.9, stagger: 0.06, ease: 'back.out(3)' }, 1.0);
      const orb = art.querySelector('.hero__orb, .about__photo');
      if (orb) tl.from(orb, { y: -50, scale: 0.85, opacity: 0, filter: 'blur(16px)', duration: 1.4, clearProps: 'filter' }, 0.6);
    }
    const title = document.querySelector('.cs__title, .about__title');
    if (title && !reduced) {
      const split = SplitText.create(title, { type: 'words,chars' });
      tl.from(split.chars, { yPercent: 30, opacity: 0, filter: 'blur(8px)', duration: 1.1, stagger: 0.02, onComplete: () => split.revert() }, crossDocVT ? 0.25 : 0.1);
    }
    const cover = document.querySelector('.fig--cover .fig__btn');
    if (cover) tl.from(cover, { y: 60, opacity: 0, filter: 'blur(14px)', duration: 1.4, clearProps: 'filter' }, 0.5);
    return tl;
  }

  /* ───────── scroll reveals ───────── */
  function reveals() {
    // Everything comes into focus: a short rise out of a blur
    gsap.utils.toArray('[data-reveal="rise"]').forEach((el) => {
      gsap.fromTo(el, { y: 28, opacity: 0, filter: 'blur(10px)' }, {
        y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: EXPO, clearProps: 'filter',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });
    gsap.utils.toArray('[data-reveal="stagger"]').forEach((el) => {
      gsap.fromTo(el.children, { y: 34, opacity: 0, filter: 'blur(8px)' }, {
        y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: EXPO, stagger: 0.08, clearProps: 'filter',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    });
    // Images de-frost as they arrive
    gsap.utils.toArray('[data-reveal="fig"]').forEach((fig) => {
      if (fig.classList.contains('fig--cover')) return;
      const im = fig.querySelector('img');
      const tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 88%', once: true } });
      tl.fromTo(fig, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: EXPO })
        .fromTo(im, { filter: 'blur(18px)', scale: 1.08 }, { filter: 'blur(0px)', scale: 1, duration: 1.4, ease: EXPO, clearProps: 'filter,transform' }, 0);
    });
    const foot = document.querySelector('.site-foot__nav');
    if (foot) gsap.from(foot.children, { y: 20, opacity: 0, stagger: 0.05, duration: 0.9, ease: EXPO, scrollTrigger: { trigger: foot, start: 'top 96%', once: true } });
  }

  /* ───────── case-study timeline ───────── */
  function timeline() {
    const tl = document.querySelector('.tl');
    if (!tl) return;
    const links = [...tl.querySelectorAll('[data-step-link]')];
    const fill = tl.querySelector('.tl__fill');
    const content = document.querySelector('.cs__content');
    const mobile = window.matchMedia('(max-width: 1000px)');

    gsap.to(fill, {
      scaleY: () => (mobile.matches ? 1 : 1), ease: 'none',
      scrollTrigger: {
        trigger: content, start: 'top 55%', end: 'bottom 60%', scrub: 0.4,
        onUpdate: (st) => gsap.set(fill, { scaleX: st.progress, scaleY: 1 }),
      },
    });

    const setActive = (id) => {
      let passed = true;
      links.forEach((a) => {
        const on = a.dataset.stepLink === id;
        if (on) passed = false;
        a.classList.toggle('is-active', on);
        a.classList.toggle('is-done', passed && !on);
        if (on) {
          a.setAttribute('aria-current', 'step');
          if (mobile.matches) {
            const ol = a.closest('ol');
            ol.scrollTo({ left: a.offsetLeft - 20, behavior: reduced ? 'auto' : 'smooth' });
          }
        } else a.removeAttribute('aria-current');
      });
    };
    document.querySelectorAll('.cs__sec').forEach((sec) => {
      ScrollTrigger.create({
        trigger: sec, start: 'top 55%', end: 'bottom 55%',
        onToggle: (st) => st.isActive && setActive(sec.id),
      });
    });
    setActive(links[0]?.dataset.stepLink);

    links.forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById(a.dataset.stepLink);
      const offset = -(parseInt(getComputedStyle(root).getPropertyValue('--head-h')) + (mobile.matches ? 90 : 24));
      scrollTo(target, offset);
      history.replaceState(null, '', '#' + a.dataset.stepLink);
    }));
  }

  /* ───────── home: folders slide onto the desk ───────── */
  function workPreview() {
    const posters = gsap.utils.toArray('.poster');
    if (!posters.length) return;
    if (!reduced) posters.forEach((p, i) => gsap.from(p, { y: 70, opacity: 0, filter: 'blur(12px)', duration: 1.2, ease: EXPO, delay: (i % 2) * 0.1, clearProps: 'filter',
      scrollTrigger: { trigger: p, start: 'top 92%', once: true } }));
    // Touch screens can't hover: the folder opens as it passes the middle of the screen
    if (!fine) posters.forEach((p) => ScrollTrigger.create({ trigger: p, start: 'top 55%', end: 'bottom 45%', toggleClass: 'is-peek' }));
    // Glass follows the pointer a little, like light moving across it
    if (fine && !reduced) posters.forEach((p) => {
      const front = p.querySelector('.gfolder__front');
      const blobs = p.querySelector('.gfolder .blobs');
      p.addEventListener('pointermove', (e) => {
        const r = p.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(blobs, { x: x * 30, y: y * 24, duration: 1, ease: 'power3' });
        gsap.to(front, { '--gx': `${(x + 0.5) * 100}%`, '--gy': `${(y + 0.5) * 100}%`, duration: 0.6 });
      });
      p.addEventListener('pointerleave', () => gsap.to(blobs, { x: 0, y: 0, duration: 1.2, ease: 'power3' }));
    });
  }

  function polaroid() {}

  /* ───────── clock ───────── */
  function clock() {
    const el = document.querySelector('[data-clock]');
    if (!el) return;
    const fmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' });
    const tick = () => { el.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 15000);
  }

  /* ───────── dialogs ───────── */
  const viewer = document.getElementById('viewer');
  const vPanel = viewer.querySelector('.viewer__panel');
  const vBody = viewer.querySelector('.viewer__body');
  const vTitle = viewer.querySelector('.viewer__title');
  const vDl = viewer.querySelector('[data-viewer-dl]');
  const vFs = viewer.querySelector('[data-viewer-fs]');
  let origin = null;

  function lockScroll(on) { if (lenis) on ? lenis.stop() : lenis.start(); }

  function openViewer(btn) {
    const pages = btn.dataset.pages.split(',');
    vTitle.textContent = btn.dataset.title || '';
    vDl.href = btn.dataset.dlHref || pages[0];
    vDl.setAttribute('download', btn.dataset.download || '');
    vBody.innerHTML = '';
    vBody.classList.toggle('is-single', pages.length === 1 && !btn.dataset.dlHref?.endsWith('.pdf'));
    vBody.classList.toggle('is-doc', !!btn.dataset.dlHref?.endsWith('.pdf'));
    pages.forEach((src, i) => {
      const im = new Image();
      im.src = src; im.alt = `${btn.dataset.title || 'Page'}${pages.length > 1 ? `, page ${i + 1}` : ''}`;
      im.decoding = 'async';
      vBody.appendChild(im);
    });
    viewer.classList.remove('is-fs'); vFs.setAttribute('aria-pressed', 'false');
    vFs.querySelector('span').textContent = 'Fullscreen';
    origin = btn;
    viewer.showModal();
    lockScroll(true);
    requestAnimationFrame(() => viewer.classList.add('is-open'));
    vBody.scrollTop = 0;

    // zoom from the element that opened it
    const from = (btn.querySelector('.fig__frame, .filecard__thumb') || btn).getBoundingClientRect();
    const to = vPanel.getBoundingClientRect();
    if (reduced) { gsap.fromTo(vPanel, { opacity: 0 }, { opacity: 1, duration: 0.2 }); return; }
    gsap.fromTo(vPanel, {
      x: from.left + from.width / 2 - (to.left + to.width / 2),
      y: from.top + from.height / 2 - (to.top + to.height / 2),
      scaleX: Math.max(from.width / to.width, 0.08), scaleY: Math.max(from.height / to.height, 0.08),
      opacity: 0.4, borderRadius: 2,
    }, { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, duration: 0.75, ease: 'expo.out', clearProps: 'transform,opacity' });
    gsap.from(vBody.children, { y: 30, opacity: 0, duration: 0.8, ease: EXPO, stagger: 0.06, delay: 0.2 });
  }

  function closeViewer() {
    if (!viewer.open) return;
    viewer.classList.remove('is-open');
    const done = () => { viewer.close(); viewer.classList.remove('is-fs'); lockScroll(false); origin?.focus({ preventScroll: true }); };
    if (reduced) return done();
    const src = origin && (origin.querySelector('.fig__frame, .filecard__thumb') || origin).getBoundingClientRect();
    const to = vPanel.getBoundingClientRect();
    const onScreen = src && src.bottom > 0 && src.top < window.innerHeight;
    gsap.to(vPanel, onScreen ? {
      x: src.left + src.width / 2 - (to.left + to.width / 2), y: src.top + src.height / 2 - (to.top + to.height / 2),
      scaleX: Math.max(src.width / to.width, 0.08), scaleY: Math.max(src.height / to.height, 0.08), opacity: 0,
      duration: 0.5, ease: 'expo.in', onComplete: () => { gsap.set(vPanel, { clearProps: 'all' }); done(); },
    } : { y: 40, opacity: 0, duration: 0.35, ease: 'power3.in', onComplete: () => { gsap.set(vPanel, { clearProps: 'all' }); done(); } });
  }

  function toggleFs() {
    const state = Flip.getState(vPanel);
    const on = !viewer.classList.contains('is-fs');
    viewer.classList.toggle('is-fs', on);
    vFs.setAttribute('aria-pressed', String(on));
    vFs.querySelector('span').textContent = on ? 'Exit fullscreen' : 'Fullscreen';
    if (reduced) return;
    Flip.from(state, { duration: 0.7, ease: 'expo.inOut', absolute: false, props: 'borderRadius' });
    gsap.fromTo(vBody.children, { scale: on ? 0.96 : 1.03 }, { scale: 1, duration: 0.8, ease: EXPO, clearProps: 'transform' });
  }

  viewer.addEventListener('cancel', (e) => { e.preventDefault(); closeViewer(); });
  viewer.addEventListener('click', (e) => { if (e.target === viewer) closeViewer(); });
  viewer.querySelector('[data-viewer-close]').addEventListener('click', closeViewer);
  vFs.addEventListener('click', toggleFs);
  viewer.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'f' && !e.metaKey && !e.ctrlKey) toggleFs(); });
  vBody.addEventListener('dblclick', toggleFs);

  // contact
  const contact = document.getElementById('contact');
  const cPanel = contact.querySelector('.contact__panel');
  let cOrigin = null;
  function openContact(btn) {
    cOrigin = btn;
    contact.showModal(); lockScroll(true);
    requestAnimationFrame(() => contact.classList.add('is-open'));
    if (reduced) return;
    gsap.fromTo(cPanel, { y: 60, clipPath: 'inset(100% 0% 0% 0%)' }, { y: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.out', clearProps: 'clipPath,transform' });
    gsap.from(cPanel.querySelectorAll('h2, .contact__lede, .contact__list li'), { y: 24, opacity: 0, duration: 0.9, ease: EXPO, stagger: 0.05, delay: 0.15 });
  }
  function closeContact(then) {
    if (!contact.open) return then?.();
    contact.classList.remove('is-open');
    const done = () => { contact.close(); lockScroll(false); gsap.set(cPanel, { clearProps: 'all' }); if (then) then(); else cOrigin?.focus({ preventScroll: true }); };
    if (reduced) return done();
    gsap.to(cPanel, { y: 40, opacity: 0, duration: 0.35, ease: 'power3.in', onComplete: done });
  }
  contact.addEventListener('cancel', (e) => { e.preventDefault(); closeContact(); });
  contact.addEventListener('click', (e) => { if (e.target === contact) closeContact(); });
  contact.querySelector('[data-contact-close]').addEventListener('click', () => closeContact());

  document.addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]');
    if (v) {
      e.preventDefault();
      if (contact.open) closeContact(() => openViewer(v)); else openViewer(v);
      return;
    }
    const c = e.target.closest('[data-contact]');
    if (c) { e.preventDefault(); openContact(c); return; }
    const cp = e.target.closest('[data-copy]');
    if (cp) {
      navigator.clipboard?.writeText(cp.dataset.copy).then(() => {
        cp.classList.add('is-done'); cp.querySelector('span').textContent = 'Copied';
        setTimeout(() => { cp.classList.remove('is-done'); cp.querySelector('span').textContent = 'Copy'; }, 1800);
      });
      return;
    }
    if (e.target.closest('[data-top]')) { scrollTo(0); return; }
    const m = e.target.closest('[data-more]');
    if (m) {
      const list = document.querySelector('.more__list');
      list.scrollBy({ left: Number(m.dataset.more) * list.firstElementChild.offsetWidth * 1.05, behavior: reduced ? 'auto' : 'smooth' });
    }
  });

  /* ───────── page transition fallback (browsers without cross-document view transitions) ───────── */
  const curtain = document.querySelector('.curtain');
  if (!crossDocVT && !reduced) {
    if (root.classList.contains('is-entering')) {
      root.classList.remove('is-entering');
      gsap.fromTo(curtain, { opacity: 1, visibility: 'visible' }, { opacity: 0, duration: 0.8, ease: 'power2.out', delay: 0.05, onComplete: () => gsap.set(curtain, { visibility: 'hidden' }) });
      try { sessionStorage.removeItem('pt'); } catch (_) { /* ignore */ }
    }
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.includes('/files/') || url.pathname.includes('/choretap-app')) return;
      if (url.pathname === location.pathname && url.hash) return;
      e.preventDefault();
      try { sessionStorage.setItem('pt', '1'); } catch (_) { /* ignore */ }
      gsap.fromTo(curtain, { opacity: 0, visibility: 'visible' }, { opacity: 1, duration: 0.45, ease: 'expo.inOut', onComplete: () => { location.href = url.href; } });
    });
    window.addEventListener('pageshow', (e) => { if (e.persisted) gsap.set(curtain, { opacity: 0, visibility: 'hidden' }); });
  }

  // When arriving at /#work from another page, land on the section smoothly.
  if (location.hash === '#work') {
    const w = document.getElementById('work');
    if (w) setTimeout(() => scrollTo(w, -40), 350);
  }


  /* ───────── glass cursor + sparkle trail ───────── */
  function cursorGlass() {
    if (!fine || reduced) return;
    const mk = (cls) => {
      const d = document.createElement('div');
      d.className = cls; d.setAttribute('aria-hidden', 'true');
      document.body.appendChild(d); return d;
    };
    const lens = mk('lens');
    const layer = mk('trail');
    // modal dialogs live in the top layer, so carry the effect inside whichever one is open
    const home = (el) => { if (el.parentNode !== document.body) document.body.appendChild(el); };
    document.querySelectorAll('dialog').forEach((d) => new MutationObserver(() => {
      if (d.open) { d.appendChild(layer); d.appendChild(lens); } else { home(layer); home(lens); }
    }).observe(d, { attributes: true, attributeFilter: ['open'] }));

    const pos = { x: -200, y: -200 };
    const setX = gsap.quickTo(lens, 'x', { duration: 0.2, ease: 'power3' });
    const setY = gsap.quickTo(lens, 'y', { duration: 0.2, ease: 'power3' });
    let seen = false, lx = 0, ly = 0, acc = 0;
    const star = (x, y, big) => {
      const i = document.createElement('i');
      const sz = (big ? 11 : 7) + Math.random() * 9;
      i.style.cssText = `left:${x}px;top:${y}px;width:${sz}px`;
      layer.appendChild(i);
      gsap.fromTo(i, { scale: 0, rotate: Math.random() * 60, opacity: 1 },
        { scale: 1, duration: 0.25, ease: 'back.out(3)' });
      gsap.to(i, { x: (Math.random() - .5) * 46, y: 22 + Math.random() * 38, rotate: '+=90', opacity: 0, scale: 0.2,
        duration: 0.9 + Math.random() * 0.5, delay: 0.15, ease: 'power2.in', onComplete: () => i.remove() });
    };
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      pos.x = e.clientX; pos.y = e.clientY;
      if (!seen) { seen = true; gsap.set(lens, { x: pos.x, y: pos.y }); lx = pos.x; ly = pos.y; lens.classList.add('on'); root.classList.add('lens-on'); }
      setX(pos.x); setY(pos.y);
      acc += Math.hypot(pos.x - lx, pos.y - ly); lx = pos.x; ly = pos.y;
      if (acc > 26) { acc = 0; star(pos.x, pos.y, false); }
    }, { passive: true });
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      for (let k = 0; k < 7; k++) star(e.clientX, e.clientY, true);
      lens.classList.add('press');
    });
    window.addEventListener('pointerup', () => lens.classList.remove('press'));
    document.addEventListener('pointerleave', () => lens.classList.remove('on'));
    document.addEventListener('pointerenter', () => seen && lens.classList.add('on'));
    document.addEventListener('pointerover', (e) => {
      lens.classList.toggle('hot', !!e.target.closest('a, button, summary, [role="button"], .gfolder, .poster'));
    });
  }

  /* ───────── folders (project tabs) + carousels ───────── */
  function folders() {
    document.querySelectorAll('[data-folders]').forEach((root) => {
      const tabs = [...root.querySelectorAll('[role="tab"]')];
      const panels = [...root.querySelectorAll('[role="tabpanel"]')];
      const show = (slug, focus) => {
        tabs.forEach((t) => { const on = t.dataset.tab === slug; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
        panels.forEach((p) => { const on = p.id === 'panel-' + slug; p.classList.toggle('is-on', on); if (on) p.querySelector('[data-car]')?.dispatchEvent(new Event('car:show')); });
        if (history.replaceState) history.replaceState(null, '', '#' + slug);
      };
      tabs.forEach((t, i) => {
        t.addEventListener('click', () => show(t.dataset.tab));
        t.addEventListener('keydown', (e) => {
          const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (k) { e.preventDefault(); show(tabs[(i + k + tabs.length) % tabs.length].dataset.tab, true); }
        });
      });
      const want = location.hash.slice(1);
      if (want && tabs.some((t) => t.dataset.tab === want)) show(want);
    });
    document.querySelectorAll('[data-car]').forEach((car) => {
      const track = car.querySelector('.car__track');
      const slides = [...car.querySelectorAll('.car__slide')];
      const thumbs = [...car.querySelectorAll('.car__thumb')];
      const prev = car.querySelector('[data-prev]'), next = car.querySelector('[data-next]');
      const cur = car.querySelector('[data-cur]');
      let idx = 0, raf = 0;
      const smooth = reduced ? 'auto' : 'smooth';
      const fit = () => { const s = slides[idx]; if (s && track.clientWidth) track.style.height = s.offsetHeight + 'px'; };
      const sync = (i) => {
        idx = i;
        fit();
        if (cur) cur.textContent = i + 1;
        if (prev) prev.disabled = i === 0;
        if (next) next.disabled = i === slides.length - 1;
        thumbs.forEach((t, n) => { if (n === i) { t.setAttribute('aria-current', 'true'); t.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); } else t.removeAttribute('aria-current'); });
      };
      const go = (i) => { const n = Math.max(0, Math.min(slides.length - 1, i)); track.scrollTo({ left: n * track.clientWidth, behavior: smooth }); sync(n); };
      track.addEventListener('scroll', () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => { const w = track.clientWidth; if (w) { const i = Math.round(track.scrollLeft / w); if (i !== idx) sync(i); } });
      }, { passive: true });
      prev?.addEventListener('click', () => go(idx - 1));
      next?.addEventListener('click', () => go(idx + 1));
      thumbs.forEach((t, n) => t.addEventListener('click', () => go(n)));
      track.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
      });
      car.addEventListener('car:show', () => { track.scrollLeft = 0; sync(0); requestAnimationFrame(fit); });
      window.addEventListener('resize', fit);
      car.querySelectorAll('img').forEach((im) => { if (!im.complete) im.addEventListener('load', fit, { once: true }); });
      sync(0);
      requestAnimationFrame(fit);
    });
  }

  const sfx = (name, o) => window.RT && window.RT.play(name, o);

  /* ───────── home: lanyard badge physics ───────── */
  function lanyard() {
    const wrap = document.querySelector('[data-lanyard]');
    if (!wrap) return null;
    const rig = wrap.querySelector('[data-rig]');
    const badge = wrap.querySelector('[data-badge]');
    const card = badge.querySelector('.badge__card');
    const strap = wrap.querySelector('.lanyard__strap');
    // pendulum: angle (deg) + strap stretch (px), each a damped spring
    let a = reduced ? 0 : -24, va = 0, st = 0, vs = 0, tilt = 0, vt = 0;
    let drag = null, idle = 0, running = false;
    const anchor = () => { const r = wrap.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; };
    const restLen = () => strap.offsetHeight;

    function frame(t) {
      if (!drag) {
        idle += 0.016;
        const sway = reduced ? 0 : Math.sin(idle * 1.1) * 1.4;
        va += (-(a - sway) * 0.018) - va * 0.022;
        vs += (-st * 0.12) - vs * 0.2;
        a += va; st += vs;
      }
      vt += ((-va * 2.2) - tilt) * 0.08 - vt * 0.18;
      tilt += vt;
      rig.style.transform = `rotate(${a.toFixed(3)}deg)`;
      strap.style.transform = `scaleY(${(1 + st / restLen()).toFixed(4)})`;
      badge.style.transform = `translateY(${st.toFixed(2)}px) rotate(${tilt.toFixed(3)}deg)`;
      card.style.setProperty('--shine', `${50 + a * 2.2}%`);
      requestAnimationFrame(frame);
    }
    if (!running) { running = true; requestAnimationFrame(frame); }

    badge.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      badge.setPointerCapture(e.pointerId);
      const an = anchor();
      drag = { id: e.pointerId, lastA: a, lastT: performance.now(), off: Math.atan2(e.clientX - an.x, e.clientY - an.y) * 180 / Math.PI - a };
      wrap.classList.add('is-drag');
      document.querySelector('.visit__drag')?.classList.add('is-gone');
      sfx('grab');
    });
    badge.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const an = anchor();
      const dx = e.clientX - an.x, dy = Math.max(30, e.clientY - an.y);
      const target = Math.max(-75, Math.min(75, Math.atan2(dx, dy) * 180 / Math.PI - drag.off));
      const now = performance.now();
      va = (target - drag.lastA) / Math.max(1, (now - drag.lastT) / 16);
      drag.lastA = target; drag.lastT = now;
      a = target;
      const len = Math.hypot(dx, dy);
      const base = restLen() + badge.offsetHeight * 0.45;
      st = Math.max(-20, Math.min(70, (len - base) * 0.35));
    });
    const release = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      wrap.classList.remove('is-drag');
      va = Math.max(-6, Math.min(6, va));
      sfx(Math.abs(va) > 1.5 ? 'swoosh' : 'clack');
    };
    badge.addEventListener('pointerup', release);
    badge.addEventListener('pointercancel', release);
    // a nudge from the side when the cursor brushes past
    if (fine && !reduced) badge.addEventListener('pointerenter', (e) => {
      if (drag) return;
      const r = badge.getBoundingClientRect();
      va += (e.clientX < r.left + r.width / 2 ? 1 : -1) * 0.9;
    });
    return { kick: (v) => { va += v; } };
  }

  /* ───────── home: "who's visiting?" picker ───────── */
  function picker() {
    const sec = document.querySelector('[data-picker]');
    if (!sec || !window.RT) return;
    const RT = window.RT;
    const swing = lanyard();
    const access = sec.querySelector('[data-access] span');
    const scan = sec.querySelector('[data-scan]');
    const stamp = sec.querySelector('[data-stamp]');
    const tickets = [...sec.querySelectorAll('[data-pick]')];
    const tracks = [...document.querySelectorAll('[data-track]')];

    function show(v, { animate = true } = {}) {
      tickets.forEach((t) => t.classList.toggle('is-picked', t.dataset.pick === v));
      sec.classList.toggle('is-granted', !!v);
      access.textContent = v ? `${RT.VISITORS[v]} · granted` : 'Awaiting scan';
      let shown = null;
      tracks.forEach((t) => {
        const on = t.dataset.track === v;
        if (on) shown = t;
        if (on && t.hidden) {
          t.hidden = false;
          if (animate && !reduced) gsap.fromTo(t, { y: 40, opacity: 0, filter: 'blur(12px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: EXPO, clearProps: 'filter' });
        } else if (!on) t.hidden = true;
      });
      ScrollTrigger.refresh();
      return shown;
    }

    function pick(v, btn) {
      if (!v) return;
      const ticket = btn && btn.classList.contains('ticket') ? btn : null;
      sfx('tear');
      if (ticket && !reduced) {
        const stub = ticket.querySelector('.ticket__stub');
        gsap.timeline()
          .to(stub, { x: 14, rotate: 8, duration: 0.18, ease: 'power2.out' })
          .to(stub, { x: 0, rotate: 0, duration: 0.6, ease: 'elastic.out(1, .4)' });
      }
      swing?.kick(4.5);
      sec.classList.remove('is-granted');
      if (!reduced) {
        gsap.fromTo(scan, { yPercent: -100, opacity: 1 }, { yPercent: 100, duration: 0.7, ease: 'power1.inOut', onStart: () => sfx('scan'), onComplete: () => gsap.set(scan, { opacity: 0 }) });
        gsap.fromTo(stamp, { scale: 2.4, opacity: 0, rotate: -30 }, { scale: 1, opacity: 1, rotate: -12, duration: 0.45, delay: 0.75, ease: 'back.out(2.2)', onStart: () => { sfx('stamp'); setTimeout(() => sfx('granted'), 140); } });
      } else sfx('granted');
      setTimeout(() => {
        RT.visitor.set(v);
        const t = show(v);
        const target = t || document.getElementById('work');
        if (v === 'lead') setTimeout(() => scrollTo(document.getElementById('tracks'), -110), 250);
        else if (target) setTimeout(() => scrollTo(target, -110), 250);
      }, reduced ? 50 : 1150);
    }
    tickets.forEach((b) => b.addEventListener('click', () => pick(b.dataset.pick, b)));

    // tickets lean toward the pointer
    if (fine && !reduced) sec.querySelectorAll('.ticket').forEach((t) => {
      t.addEventListener('pointermove', (e) => {
        const r = t.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(t, { rotateY: x * 8, rotateX: -y * 10, duration: 0.5, ease: 'power3' });
      });
      t.addEventListener('pointerleave', () => gsap.to(t, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'elastic.out(1,.5)' }));
    });

    document.addEventListener('rt:switch', () => {
      show(null);
      scrollTo(0);
      sfx('swoosh');
    });
    document.querySelectorAll('[data-jump]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); scrollTo(document.querySelector(a.getAttribute('href')), -40); }));

    const v = RT.visitor.get();
    if (v) show(v, { animate: false });
    if (location.hash === '#visit') setTimeout(() => scrollTo(0), 300);
  }

  /* ───────── musical letters: each letter plays a note when you touch it ───────── */
  function notes() {
    document.querySelectorAll('[data-notes]').forEach((el) => {
      const split = SplitText.create(el, { type: 'words,chars', charsClass: 'nt' });
      let k = 0;
      split.chars.forEach((c, i) => {
        if (!c.textContent.trim()) return;
        const idx = k++;
        const hit = () => {
          sfx('note', idx);
          if (!reduced) gsap.fromTo(c, { y: 0 }, { y: -14, duration: 0.18, ease: 'power2.out', yoyo: true, repeat: 1 });
        };
        c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hit(); });
        c.addEventListener('pointerdown', hit);
      });
    });
  }

  /* ───────── magnetic buttons + 3D tilt on the case-study folders ───────── */
  function magnets() {
    if (!fine || reduced) return;
    document.querySelectorAll('.btn, .site-nav > *, .visit__guest').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: 'power3' });
      });
      b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1,.4)' }));
    });
    document.querySelectorAll('.poster').forEach((p) => {
      const f = p.querySelector('.gfolder');
      if (!f) return;
      p.addEventListener('pointermove', (e) => {
        const r = p.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(f, { rotateY: x * 12, rotateX: -y * 10, duration: 0.6, ease: 'power3', transformPerspective: 900 });
      });
      p.addEventListener('pointerleave', () => gsap.to(f, { rotateY: 0, rotateX: 0, duration: 0.9, ease: 'elastic.out(1,.5)' }));
      p.addEventListener('pointerenter', () => sfx('pop'));
    });
  }

  /* ───────── play: scroll-spy index + lightbox ───────── */
  function playWall() {
    const nav = document.querySelector('.pg__nav');
    if (!nav) return;
    const links = [...nav.querySelectorAll('[data-spy]')];
    const setOn = (id) => links.forEach((a) => {
      const on = a.dataset.spy === id;
      a.classList.toggle('is-on', on);
      if (on) { a.setAttribute('aria-current', 'true'); a.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } else a.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-spy-target]').forEach((sec) => ScrollTrigger.create({
      trigger: sec, start: 'top 45%', end: 'bottom 45%', onToggle: (st) => st.isActive && setOn(sec.dataset.spyTarget),
    }));
    setOn(links[0].dataset.spy);
    links.forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      scrollTo(document.getElementById(a.dataset.spy), -(window.innerWidth < 900 ? 130 : 90));
      history.replaceState(null, '', '#' + a.dataset.spy);
    }));
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => scrollTo(t, -(window.innerWidth < 900 ? 130 : 90)), 350); }

    // pieces fall into place as you scroll
    if (!reduced) gsap.utils.toArray('.pg__item, .pg__head').forEach((el) => gsap.from(el, {
      y: 60, opacity: 0, rotate: (Math.random() - 0.5) * 4, duration: 1.1, ease: EXPO,
      scrollTrigger: { trigger: el, start: 'top 94%', once: true },
    }));

    const lb = document.getElementById('lb');
    const items = [...document.querySelectorAll('.pg__item')];
    const texts = JSON.parse(lb.querySelector('[data-lb-texts]').textContent);
    const $ = (s) => lb.querySelector(s);
    const im = $('[data-lb-img]'), stage = $('[data-lb-stage]');
    let cur = 0, from = null;

    function fill(i) {
      const it = items[i];
      cur = i;
      $('[data-lb-n]').textContent = String(i + 1);
      $('[data-lb-kind]').textContent = it.dataset.kind;
      $('[data-lb-set]').textContent = it.dataset.set;
      $('[data-lb-cap]').textContent = `${it.dataset.k} of ${it.dataset.of} · ${it.dataset.cap}`;
      $('[data-lb-desc]').textContent = texts[it.dataset.set] || '';
      const dl = $('[data-lb-dl]');
      dl.href = it.dataset.full;
      dl.setAttribute('download', 'RoslyTavarez_' + it.dataset.full.split('/').pop());
      im.src = it.dataset.src;
      im.alt = `${it.dataset.set}: ${it.dataset.cap}`;
      const hi = new Image(); hi.src = it.dataset.full;
      hi.onload = () => { if (cur === i) im.src = it.dataset.full; };
      [i - 1, i + 1].forEach((j) => { const n = items[(j + items.length) % items.length]; if (n) new Image().src = n.dataset.src; });
    }
    function go(dir) {
      const next = (cur + dir + items.length) % items.length;
      sfx(dir > 0 ? 'next' : 'prev');
      if (reduced) return fill(next);
      gsap.to(im, { x: -dir * 60, opacity: 0, duration: 0.18, ease: 'power2.in', onComplete: () => {
        fill(next);
        gsap.fromTo(im, { x: dir * 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: EXPO });
      } });
      gsap.fromTo(lb.querySelectorAll('.lb__text > *'), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: EXPO, delay: 0.15 });
    }
    function open(i) {
      from = items[i];
      fill(i);
      lb.showModal();
      if (lenis) lenis.stop();
      sfx('shutter');
      if (reduced) return;
      const a = from.querySelector('img').getBoundingClientRect();
      gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' });
      requestAnimationFrame(() => {
        const b = im.getBoundingClientRect();
        if (!b.width) return;
        gsap.fromTo(im, {
          x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2),
          scale: a.width / b.width,
        }, { x: 0, y: 0, scale: 1, duration: 0.8, ease: 'expo.out', clearProps: 'transform' });
      });
      gsap.from(lb.querySelectorAll('.lb__bar > *, .lb__text > *'), { y: 14, opacity: 0, duration: 0.6, stagger: 0.04, ease: EXPO, delay: 0.15 });
    }
    function close() {
      if (!lb.open) return;
      const done = () => { lb.close(); gsap.set([lb, im], { clearProps: 'all' }); if (lenis) lenis.start(); items[cur].focus({ preventScroll: true }); };
      if (reduced) return done();
      const src = items[cur].querySelector('img').getBoundingClientRect();
      const b = im.getBoundingClientRect();
      const onScreen = src.bottom > 0 && src.top < innerHeight;
      if (onScreen && b.width) gsap.to(im, { x: src.left + src.width / 2 - (b.left + b.width / 2), y: src.top + src.height / 2 - (b.top + b.height / 2), scale: src.width / b.width, duration: 0.5, ease: 'expo.inOut' });
      gsap.to(lb, { opacity: 0, duration: 0.45, delay: 0.1, ease: 'power2.in', onComplete: done });
    }
    items.forEach((it, i) => it.addEventListener('click', () => open(i)));
    $('[data-lb-close]').addEventListener('click', close);
    $('[data-lb-prev]').addEventListener('click', () => go(-1));
    $('[data-lb-next]').addEventListener('click', () => go(1));
    lb.addEventListener('cancel', (e) => { e.preventDefault(); sfx('close'); close(); });
    stage.addEventListener('click', (e) => { if (e.target === stage) { sfx('close'); close(); } });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    let sx = null;
    stage.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', (e) => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) go(d < 0 ? 1 : -1); sx = null; });
  }

  /* ───────── home: the colour field drifts a little toward the cursor ───────── */
  function aura() {
    const a = document.querySelector('.aura');
    if (!a || !fine || reduced) return;
    window.addEventListener('pointermove', (e) => {
      a.style.setProperty('--ax', `${(e.clientX / innerWidth - 0.5) * 60}px`);
      a.style.setProperty('--ay', `${(e.clientY / innerHeight - 0.5) * 40}px`);
    }, { passive: true });
  }

  /* ───────── about: pixel-script title + movable scrapbook pieces ───────── */
  function scrapbook() {
    document.querySelectorAll('[data-pixscript]').forEach((cv) => {
      const draw = () => {
        const txt = cv.dataset.pixscript;
        const fs = 19, ctx = cv.getContext('2d');
        ctx.font = `${fs}px "Pinyon Script"`;
        const w = Math.ceil(ctx.measureText(txt).width) + 8;
        cv.width = w; cv.height = Math.ceil(fs * 1.25);
        ctx.font = `${fs}px "Pinyon Script"`;
        ctx.fillStyle = '#8f8a83'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, 3, cv.height / 2 + 1);
      };
      (document.fonts ? document.fonts.load('19px "Pinyon Script"') : Promise.resolve()).then(draw, draw);
    });
    document.querySelectorAll('[data-drag]').forEach((el) => {
      let sx, sy, ox = 0, oy = 0, id = null;
      const set = () => { el.style.translate = `${ox}px ${oy}px`; };
      el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault(); id = e.pointerId; el.setPointerCapture(id);
        sx = e.clientX - ox; sy = e.clientY - oy;
        el.classList.add('is-dragging'); sfx('grab');
      });
      el.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; ox = e.clientX - sx; oy = e.clientY - sy; set(); });
      const up = (e) => { if (e.pointerId !== id) return; id = null; el.classList.remove('is-dragging'); sfx('clack'); };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      el.addEventListener('dblclick', () => { ox = 0; oy = 0; if (!reduced) gsap.fromTo(el, { scale: 1.05 }, { scale: 1, duration: 0.4 }); set(); sfx('swoosh'); });
    });
  }

  /* ───────── boot ───────── */
  const start = () => {
    if (!reduced) { intro(); reveals(); }
    root.classList.add('reveal-ready');
    timeline(); workPreview(); polaroid(); clock(); cursorGlass(); folders();
    picker(); notes(); magnets(); playWall(); aura(); scrapbook();
    ScrollTrigger.refresh();
  };
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]).then(start);
  } else start();
})();
