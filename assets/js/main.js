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

  /* ---- Sticky hero image: grows to full-bleed while scrolling ---- */
  const sticky = document.querySelector('[data-sticky]');
  const frame = document.querySelector('[data-frame]');
  if (sticky && frame && !reduceMotion) {
    let ticking = false;
    const update = () => {
      ticking = false;
      if (!isDesktop() && window.innerWidth < 900) { frame.style.setProperty('--p', 1); return; }
      const r = sticky.getBoundingClientRect();
      const travel = Math.max(1, r.height - window.innerHeight * 0.6);
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.35 - r.top) / travel * 1.6));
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
    const srcs = (layer.dataset.images || '').split(',').map(s => s.trim()).filter(Boolean);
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
