/* Silfredo Núñez — portfolio interactions (vanilla JS, no dependencies) */
(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = () => window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)').matches;

  /* ---- Live Bogotá clock ---- */
  const clock = document.querySelector('[data-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Bogota', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const tick = () => { clock.textContent = `Bogotá — ${fmt.format(new Date())}`; };
    tick(); setInterval(tick, 1000);
  }
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  /* ---- Mobile menu ---- */
  const btn = document.querySelector('.menu-btn');
  const links = document.getElementById('nav-links');
  if (btn && links) {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      links.classList.toggle('open', open);
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      btn.setAttribute('aria-expanded', 'false'); links.classList.remove('open');
    }));
  }

  /* ---- Smooth scrolling (Lenis) ---- */
  let lenis = null;
  if (!reduceMotion && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    doc.classList.add('lenis', 'lenis-smooth');
  }
  window.__lenis = lenis;
  const NAV_H = 68;
  const goTo = (hash, immediate) => {
    const el = hash && hash.length > 1 ? document.querySelector(hash) : null;
    if (!el) return false;
    if (lenis) lenis.scrollTo(el, { offset: -NAV_H + 1, immediate: !!immediate, duration: 1.3 });
    else el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
    return true;
  };
  // in-page anchors (#about, #contact, #top...) glide instead of jumping
  document.querySelectorAll('a[href^="#"], a[href^="index.html#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      const hash = href.slice(href.indexOf('#'));
      const onHome = !!document.getElementById('about');
      if (href.startsWith('index.html#') && !onHome) return;   // let the browser change page
      if (hash === '#top') { e.preventDefault(); lenis ? lenis.scrollTo(0, { duration: 1.3 }) : window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (goTo(hash)) e.preventDefault();
    });
  });
  // arriving from another page with a hash (e.g. projects.html → index.html#contact)
  window.addEventListener('load', () => { if (location.hash) setTimeout(() => goTo(location.hash, true), 60); });

  /* ---- Hero image: starts inset, stretches to full width as you scroll ---- */
  const frame = document.querySelector('[data-frame]');
  if (frame) {
    let ticking = false;
    const update = () => {
      ticking = false;
      if (reduceMotion || window.innerWidth < 900) { frame.style.setProperty('--p', 1); return; }
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.5)));
      frame.style.setProperty('--p', p.toFixed(3));
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---- Mouse image trail on the hero (desktop only) ---- */
  const area = document.querySelector('[data-trail-area]');
  const layer = document.querySelector('[data-trail]');
  if (area && layer && !reduceMotion) {
    // newest project first: images come from assets/projects-data.js, sorted by date (descending)
    const srcs = (window.PROJECTS || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).flatMap(p => (p.trail || []).map(t => (document.documentElement.dataset.root || '') + t));
    srcs.forEach(src => { const i = new Image(); i.src = src; });   // preload
    let idx = 0, last = null;
    const GAP = 110;      // px the cursor must travel before the next image appears
    const MAX = 8;        // max images alive at once

    area.addEventListener('mousemove', e => {
      if (!isDesktop() || !srcs.length) return;
      const box = area.getBoundingClientRect();
      const x = e.clientX - box.left, y = e.clientY - box.top;
      if (last && Math.hypot(x - last.x, y - last.y) < GAP) return;
      last = { x, y };

      const img = document.createElement('img');
      img.className = 'trail-img';
      img.src = srcs[idx++ % srcs.length];
      img.alt = '';
      img.style.left = `${x}px`;
      img.style.top = `${y}px`;
      img.style.setProperty('--r', `${(Math.random() * 10 - 5).toFixed(1)}deg`);
      layer.appendChild(img);
      img.addEventListener('animationend', () => img.remove());
      while (layer.children.length > MAX) layer.firstElementChild.remove();
    });
    area.addEventListener('mouseleave', () => { last = null; });
  }

  /* ---- Reveal on scroll ---- */
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add('in'));
  }
})();

/* ---- Deck thumbnails: hover flips quickly through the slides (≈0.5s) ---- */
window.initDeckPreviews = () => {
  const D = window.DECKS || [];
  document.querySelectorAll('.card[data-deck]:not([data-pv])').forEach(card => {
    card.dataset.pv = 1;
    const d = D.find(x => x.slug === card.dataset.deck), img = card.querySelector('.ph img');
    if (!d || !d.preview || !img) return;
    const ROOT = document.documentElement.dataset.root || '', orig = img.getAttribute('src'), frames = d.preview.map(f => ROOT + f); let t = null, loaded = false;
    const load = () => { if (loaded) return; loaded = true; frames.forEach(f => { new Image().src = f; }); };
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { load(); io.disconnect(); } }, { rootMargin: '300px' }); io.observe(card); }
    card.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return; load(); let k = 0; clearInterval(t);
      t = setInterval(() => { img.src = frames[k++]; if (k >= frames.length) clearInterval(t); }, 80);
    });
    card.addEventListener('pointerleave', () => { clearInterval(t); img.src = orig; });
  });
};
window.initDeckPreviews();

/* ---- Contact form: sends without leaving the page and shows a popup ---- */
(() => {
  const form = document.querySelector('.form'), modal = document.getElementById('fm');
  if (!form || !modal) return;
  const T = document.getElementById('fm-t'), P = document.getElementById('fm-p'), btn = form.querySelector('.send');
  const MAIL = 'hello@silfredo.work';
  const tr = s => (window.__t ? window.__t(s) : s);
  let lastFocus = null;
  const open = (title, html) => {
    T.innerHTML = title; P.innerHTML = html; lastFocus = document.activeElement;
    modal.classList.add('open'); document.documentElement.style.overflow = 'hidden'; window.__lenis && window.__lenis.stop();
    modal.querySelector('.fm-btn').focus({ preventScroll: true });
  };
  const close = () => { modal.classList.remove('open'); document.documentElement.style.overflow = ''; window.__lenis && window.__lenis.start(); lastFocus && lastFocus.focus({ preventScroll: true }); };
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.fm-x, .fm-btn')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const label = btn.textContent; btn.disabled = true; btn.textContent = tr('Sending…');
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${MAIL}`, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
      const data = await res.json().catch(() => ({}));
      const ok = res.ok && String(data.success) === 'true';
      if (ok) { form.reset(); open(tr('Message <span class="red">sent.</span>'), tr('Thanks for reaching out. I’ll get back to you within 24–48 hours.')); }
      else if (/activat/i.test(data.message || '')) open(tr('One last <span class="red">step.</span>'), tr('This form needs a one-time activation. Check the inbox of {MAIL} and click “Activate Form”.').replace('{MAIL}', MAIL));
      else throw new Error(data.message || res.status);
    } catch (err) {
      open(tr('Something went <span class="red">wrong.</span>'), tr('Your message didn’t go through. Please write to me directly at {MAIL}.').replace('{MAIL}', `<a href="mailto:${MAIL}">${MAIL}</a>`));
    } finally { btn.disabled = false; btn.textContent = label; }
  });
})();
