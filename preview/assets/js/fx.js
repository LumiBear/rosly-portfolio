/* Rosly Tavarez portfolio: sound + visitor dock.
   Every sound is synthesized with the Web Audio API (no audio files to load).
   Runs on every page, including the hand-built case studies. */
(() => {
  if (window.RT) return;
  const root = document.documentElement;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (_) { /* private mode */ } },
  };

  /* ───────── sound engine ───────── */
  let ctx = null, master = null;
  let on = store.get('rt-sound') !== 'off';
  const AC = window.AudioContext || window.webkitAudioContext;

  function ensure() {
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.55;
      const comp = ctx.createDynamicsCompressor();
      master.connect(comp); comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  // Browsers only allow audio after a real gesture, so wake the engine on the first one.
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, () => on && ensure(), { once: true, passive: true }));

  function tone({ f = 880, f2 = null, type = 'sine', t = 0, dur = 0.12, vol = 0.2, attack = 0.004 }) {
    const n = ctx.currentTime + t;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, n);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + dur);
    g.gain.setValueAtTime(0.0001, n);
    g.gain.exponentialRampToValueAtTime(vol, n + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, n + dur);
    o.connect(g); g.connect(master);
    o.start(n); o.stop(n + dur + 0.02);
  }
  let noiseBuf = null;
  function noise({ t = 0, dur = 0.3, vol = 0.2, freq = 1200, freq2 = null, q = 0.8, type = 'bandpass' }) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const n = ctx.currentTime + t;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(freq, n);
    if (freq2) fl.frequency.exponentialRampToValueAtTime(freq2, n + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, n);
    g.gain.exponentialRampToValueAtTime(vol, n + dur * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, n + dur);
    s.connect(fl); fl.connect(g); g.connect(master);
    s.start(n); s.stop(n + dur + 0.02);
  }

  // A pentatonic scale, so anything played in sequence sounds pleasant.
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
  const SOUNDS = {
    hover: () => tone({ f: 2100, type: 'sine', dur: 0.035, vol: 0.035 }),
    click: () => { tone({ f: 720, f2: 360, type: 'triangle', dur: 0.07, vol: 0.16 }); noise({ dur: 0.03, vol: 0.05, freq: 4000 }); },
    pop: () => tone({ f: 420, f2: 980, type: 'sine', dur: 0.09, vol: 0.14 }),
    whoosh: () => noise({ dur: 0.42, vol: 0.16, freq: 300, freq2: 3200, q: 1.2 }),
    swoosh: () => noise({ dur: 0.28, vol: 0.12, freq: 2600, freq2: 500, q: 1 }),
    grab: () => { tone({ f: 260, f2: 200, type: 'triangle', dur: 0.09, vol: 0.18 }); noise({ dur: 0.04, vol: 0.06, freq: 2500 }); },
    clack: () => { tone({ f: 180, f2: 90, type: 'sine', dur: 0.12, vol: 0.22 }); noise({ dur: 0.05, vol: 0.09, freq: 3200, q: 2 }); },
    scan: () => { tone({ f: 1318, type: 'square', dur: 0.08, vol: 0.05 }); tone({ f: 1760, type: 'square', t: 0.1, dur: 0.12, vol: 0.05 }); },
    stamp: () => { tone({ f: 140, f2: 60, type: 'sine', dur: 0.18, vol: 0.3 }); noise({ dur: 0.08, vol: 0.12, freq: 1800, q: 0.6 }); },
    tear: () => noise({ dur: 0.22, vol: 0.14, freq: 5000, freq2: 1500, q: 0.5, type: 'highpass' }),
    granted: () => [659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone({ f, type: 'triangle', t: i * 0.07, dur: 0.35, vol: 0.09 })),
    shutter: () => { noise({ dur: 0.05, vol: 0.18, freq: 3000, q: 0.7 }); noise({ t: 0.07, dur: 0.06, vol: 0.12, freq: 2200, q: 0.7 }); },
    next: () => tone({ f: 990, f2: 1320, type: 'sine', dur: 0.08, vol: 0.08 }),
    prev: () => tone({ f: 1320, f2: 990, type: 'sine', dur: 0.08, vol: 0.08 }),
    close: () => { tone({ f: 600, f2: 300, type: 'sine', dur: 0.12, vol: 0.1 }); noise({ dur: 0.18, vol: 0.06, freq: 1800, freq2: 400 }); },
    on: () => [523.25, 783.99, 1046.5].forEach((f, i) => tone({ f, type: 'triangle', t: i * 0.06, dur: 0.22, vol: 0.1 })),
    copy: () => { tone({ f: 1046.5, type: 'triangle', dur: 0.1, vol: 0.09 }); tone({ f: 1568, type: 'triangle', t: 0.08, dur: 0.18, vol: 0.09 }); },
  };
  let lastHover = 0;
  function play(name, opts) {
    if (!on || !ensure()) return;
    if (name === 'hover') { const now = performance.now(); if (now - lastHover < 70) return; lastHover = now; }
    if (name === 'note') return tone({ f: SCALE[(opts | 0) % SCALE.length], type: 'triangle', dur: 0.4, vol: 0.09 });
    (SOUNDS[name] || SOUNDS.click)();
  }

  /* ───────── visitor ───────── */
  const VISITORS = { recruiter: 'Recruiter', lead: 'Design lead', friend: 'Friend', guest: 'Guest' };
  const visitor = {
    get: () => store.get('rt-visitor'),
    set: (v) => { store.set('rt-visitor', v); root.dataset.visitor = v || ''; renderDock(); document.dispatchEvent(new CustomEvent('rt:visitor', { detail: v })); },
  };
  if (visitor.get()) root.dataset.visitor = visitor.get();

  window.RT = { play, visitor, VISITORS, get soundOn() { return on; } };

  /* ───────── dock (sound toggle + "viewing as") ───────── */
  const homeHref = (() => {
    const s = document.querySelector('script[src*="assets/js/fx.js"]');
    return s ? s.getAttribute('src').replace(/assets\/js\/fx\.js.*$/, '') || './' : '/';
  })();
  let dock;
  function renderDock() {
    if (!dock) return;
    const v = visitor.get();
    const chip = dock.querySelector('.dock__who');
    if (v && VISITORS[v]) {
      chip.hidden = false;
      chip.querySelector('b').textContent = VISITORS[v];
    } else chip.hidden = true;
  }
  function syncSound() {
    const b = dock.querySelector('.dock__sound');
    b.setAttribute('aria-pressed', String(on));
    b.querySelector('span').textContent = on ? 'Sound on' : 'Sound off';
    dock.classList.toggle('is-muted', !on);
  }
  function toggleSound() {
    on = !on;
    store.set('rt-sound', on ? 'on' : 'off');
    syncSound();
    if (on) { ensure(); play('on'); }
  }
  const CSS = `
.dock{position:fixed;left:16px;bottom:16px;z-index:90;display:flex;gap:6px;align-items:center;font:500 12.5px/1 'Schibsted Grotesk','Helvetica Neue',Arial,sans-serif;letter-spacing:.01em}
.dock>*{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;border-radius:999px;color:#33321F;text-decoration:none;
  background:rgba(255,255,255,.62);-webkit-backdrop-filter:blur(14px) saturate(1.6);backdrop-filter:blur(14px) saturate(1.6);
  border:1px solid rgba(255,255,255,.8);box-shadow:0 6px 24px rgba(30,30,40,.10),inset 0 1px 0 rgba(255,255,255,.9);cursor:pointer;transition:transform .3s cubic-bezier(.16,1,.3,1),background .3s}
.dock>*:hover{transform:translateY(-2px);background:rgba(255,255,255,.85)}
.dock>*:active{transform:scale(.96)}
.dock>[hidden]{display:none}
.dock .rt-eq{display:inline-flex;gap:2px;align-items:flex-end;height:12px}
.dock .rt-eq b{width:2.5px;height:100%;border-radius:2px;background:currentColor;transform-origin:bottom;animation:rt-eq 1s ease-in-out infinite}
.dock .rt-eq b:nth-child(2){animation-delay:-.4s}.dock .rt-eq b:nth-child(3){animation-delay:-.7s}.dock .rt-eq b:nth-child(4){animation-delay:-.2s}
.dock.is-muted .rt-eq b{animation:none;transform:scaleY(.2)}
.dock__who b{font-weight:700}
.dock__who em{font-style:normal;padding:4px 8px;margin-right:-8px;border-radius:999px;background:#33321F;color:#fff;font-size:11px}
@keyframes rt-eq{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}
@media (prefers-reduced-motion:reduce){.dock .rt-eq b{animation:none;transform:scaleY(.6)}}
@media (max-width:600px){.dock{left:10px;bottom:10px}.dock>*{height:32px;padding:0 11px;font-size:12px}}
@media print{.dock{display:none}}`;
  function buildDock() {
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    dock = document.createElement('div');
    dock.className = 'dock';
    dock.innerHTML = `<button type="button" class="dock__sound" aria-pressed="true" title="Toggle sound (M)">
        <i class="rt-eq" aria-hidden="true"><b></b><b></b><b></b><b></b></i><span>Sound on</span></button>
      <a class="dock__who" href="${homeHref}#visit" hidden data-sfx="pop">Viewing as <b></b><em>Switch</em></a>`;
    document.body.appendChild(dock);
    dock.querySelector('.dock__sound').addEventListener('click', toggleSound);
    dock.querySelector('.dock__who').addEventListener('click', (e) => {
      // On the home page, switching just reopens the picker in place.
      if (document.querySelector('[data-picker]')) { e.preventDefault(); visitor.set(null); document.dispatchEvent(new Event('rt:switch')); }
    });
    syncSound(); renderDock();
  }
  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'm' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest('input, textarea, [contenteditable]')) return;
    toggleSound();
  });

  /* ───────── wire sounds to the whole page ───────── */
  const INTERACTIVE = 'a[href], button, summary, [role="tab"], [data-sfx], .poster, .ticket, .pg__item';
  document.addEventListener('pointerover', (e) => {
    if (!fine) return;
    const el = e.target.closest(INTERACTIVE);
    if (!el || el.contains(e.relatedTarget)) return;
    if (el.dataset.sfxHover === 'none') return;
    play('hover');
  });
  document.addEventListener('click', (e) => {
    const el = e.target.closest(INTERACTIVE);
    if (!el || el.closest('.dock__sound')) return;
    if (el.dataset.sfx === 'none') return;
    if (el.dataset.sfx) return play(el.dataset.sfx);
    if (el.matches('[data-copy]')) return play('copy');
    if (el.matches('[data-view], .fig__btn, .filecard__open')) return play('shutter');
    if (el.matches('[data-contact]')) return play('whoosh');
    if (el.matches('.btn-close, [data-viewer-close], [data-contact-close]')) return play('close');
    if (el.matches('[data-next]')) return play('next');
    if (el.matches('[data-prev]')) return play('prev');
    if (el.tagName === 'A') {
      const url = new URL(el.href, location.href);
      if (url.origin === location.origin && (url.pathname !== location.pathname)) return play('whoosh');
    }
    play('click');
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildDock); else buildDock();
})();
