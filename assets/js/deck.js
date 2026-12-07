/* Immersive deck viewer — reads window.DECKS (assets/decks-data.js), page: deck.html?d=<slug> */
(() => {
  const D = window.DECKS || [], slug = new URLSearchParams(location.search).get('d');
  const deck = D.find(d => d.slug === slug && d.slides > 0);
  if (!deck) { location.replace('decks.html'); return; }
  const $ = s => document.querySelector(s), pad = n => String(n).padStart(2, '0');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const N = deck.slides, srcs = Array.from({ length: N }, (_, i) => `assets/decks/${deck.slug}/${pad(i + 1)}.jpg`);
  const lenis = window.__lenis || null;

  document.title = `${deck.title} — ${deck.tag} · Silfredo Núñez`;
  $('#dtitle').innerHTML = `${deck.title}: <span class="red">${deck.tag}</span>`;
  $('#ddesc').textContent = deck.desc || '';
  const pcard = $('#pcard'), pimg = $('#p0'); pimg.src = srcs[0];

  /* three more decks */
  $('#moregrid').innerHTML = D.filter(d => d.slug !== deck.slug).slice(0, 3).map(d =>
    `<article class="card"${d.slides ? ` data-deck="${d.slug}"` : ''}><a class="stretch" href="${d.slides ? 'deck.html?d=' + d.slug : 'decks.html'}" aria-label="${d.title}"></a>
     <div class="ph"><img src="${d.cover}" alt="${d.title} deck" loading="lazy"></div>
     <div class="meta"><span class="num">${d.num}</span><h3>${d.title} <span>— ${d.tag}</span></h3></div></article>`).join('');
  window.initDeckPreviews && window.initDeckPreviews();

  /* build viewer */
  const imm = $('#imm'), ist = $('#ist'), trk = $('#trk'), zw = $('#zw'), glow = $('#glow'), fin = $('#fin');
  trk.innerHTML = srcs.map((s, i) => `<div class="sl"><img src="${s}" alt="${deck.title}, slide ${i + 1}" draggable="false"${i ? ' loading="lazy"' : ''}></div>`).join('');
  let open = false, idx = 0, finOpen = false, armed = true, S = 1, X = 0, Y = 0;
  const t0 = performance.now();

  const setIdx = (i, instant) => {
    idx = clamp(i, 0, N - 1);
    if (instant) trk.style.transition = 'none';
    trk.style.transform = `translateY(${-idx * 100}%)`; trk.classList.remove('drag');
    glow.src = srcs[idx];
    if (instant) { void trk.offsetWidth; trk.style.transition = ''; }
  };
  const flip = () => {                       // maps the full-screen slide onto the framed card on the page
    const r = pcard.getBoundingClientRect(), W = Math.min(innerWidth, innerHeight * 16 / 9), H = W * 9 / 16;
    const ix = (innerWidth - W) / 2, iy = (innerHeight - H) / 2;
    return { tf: `translate(${r.left + r.width / 2 - innerWidth / 2}px,${r.top + r.height / 2 - innerHeight / 2}px) scale(${r.width / W})`, clip: `inset(${iy}px ${ix}px ${iy}px ${ix}px)` };
  };

  /* UI bar: wakes up on pointer movement */
  let uiT; const showUI = () => {
    imm.classList.add('ui'); imm.classList.remove('idle'); clearTimeout(uiT);
    uiT = setTimeout(() => { if (!imm.querySelector('.ibar:hover') && !finOpen) { imm.classList.remove('ui'); imm.classList.add('idle'); } }, 2300);
  };
  imm.addEventListener('pointermove', showUI); imm.addEventListener('pointerdown', showUI);

  function enter() {
    if (open) return; open = true; armed = false;
    lenis && lenis.stop(); document.documentElement.style.overflow = 'hidden';
    setIdx(idx, true); resetZoom();
    const f = flip(); ist.style.transition = 'none'; ist.style.transform = f.tf; ist.style.clipPath = f.clip;
    pcard.classList.add('gone'); imm.classList.add('on'); void ist.offsetWidth;
    ist.style.transition = ''; ist.style.transform = ''; ist.style.clipPath = 'inset(0px)';
    imm.classList.add('open'); glow.style.opacity = 1; showUI();
    srcs.forEach(s => { new Image().src = s; });
  }
  function exit(toMore) {
    if (!open) return; open = false; hideFin(); resetZoom(); clearTimeout(uiT);
    pimg.src = srcs[idx];
    const f = flip(); ist.style.transform = f.tf; ist.style.clipPath = f.clip;
    imm.classList.remove('open', 'ui', 'idle'); glow.style.opacity = 0;
    setTimeout(() => {
      imm.classList.remove('on'); pcard.classList.remove('gone');
      ist.style.transition = 'none'; ist.style.transform = ''; ist.style.clipPath = 'inset(0px)'; void ist.offsetWidth; ist.style.transition = '';
      document.documentElement.style.overflow = ''; lenis && lenis.start();
      if (toMore) { lenis ? lenis.scrollTo($('#more'), { offset: -90, duration: 1.4 }) : $('#more').scrollIntoView({ behavior: 'smooth' }); }
    }, 1020);
  }
  const showFin = () => { finOpen = true; fin.classList.add('on'); imm.classList.remove('idle'); };
  function hideFin() { finOpen = false; fin.classList.remove('on'); }
  const step = d => {
    if (finOpen || S > 1) return;
    if (d > 0 && idx === N - 1) showFin(); else setIdx(idx + d);
  };
  $('#ix').onclick = () => exit(false); $('#gb').onclick = () => exit(true);
  pcard.addEventListener('click', enter);
  pcard.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(); } });

  /* enter automatically when the framed slide reaches the top while scrolling down */
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const down = scrollY > lastY; lastY = scrollY;
    if (open || performance.now() - t0 < 900) return;
    const r = pcard.getBoundingClientRect(), vh = innerHeight;
    if (r.top > vh * .62) armed = true;
    else if (armed && down && r.top < vh * .2 && r.bottom > vh * .55) enter();
  }, { passive: true });

  /* zoom */
  const bounds = () => { const iw = Math.min(innerWidth, innerHeight * 16 / 9), ih = iw * 9 / 16; return [Math.max(0, (iw * S - innerWidth) / 2), Math.max(0, (ih * S - innerHeight) / 2)]; };
  function applyZ() { const [bx, by] = bounds(); X = clamp(X, -bx, bx); Y = clamp(Y, -by, by); zw.style.transform = `translate(${X}px,${Y}px) scale(${S})`; }
  function zoomAt(f, px, py) { const n = clamp(S * f, 1, 4), k = n / S; X = px - (px - X) * k; Y = py - (py - Y) * k; S = n; if (S === 1) { X = 0; Y = 0; } applyZ(); }
  function resetZoom() { S = 1; X = 0; Y = 0; applyZ(); }
  const rel = (cx, cy) => [cx - innerWidth / 2, cy - innerHeight / 2];
  const live = () => { zw.classList.add('live'); clearTimeout(live.t); live.t = setTimeout(() => zw.classList.remove('live'), 140); };

  /* wheel: one slide per gesture (trackpad inertia ignored) */
  let lock = false, lockUntil = 0, wt;
  imm.addEventListener('wheel', e => {
    if (!open) return; e.preventDefault(); showUI();
    if (e.ctrlKey) { live(); zoomAt(Math.exp(-e.deltaY * .01), ...rel(e.clientX, e.clientY)); return; }
    if (finOpen) { if (e.deltaY < -20) hideFin(); return; }
    if (S > 1) { live(); X -= e.deltaX; Y -= e.deltaY; applyZ(); return; }
    if (!lock && Math.abs(e.deltaY) > 4) { lock = true; lockUntil = performance.now() + 750; step(e.deltaY > 0 ? 1 : -1); }
    clearTimeout(wt); wt = setTimeout(() => { lock = false; }, Math.max(170, lockUntil - performance.now()));
  }, { passive: false });

  /* drag / swipe / double-click or double-tap zoom / pinch */
  const ptrs = new Map(); let drag = null, lastTap = { t: 0, x: 0, y: 0 }, pinch = 0;
  ist.addEventListener('pointerdown', e => {
    if (finOpen) return; ist.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); drag = null; return; }
    drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, moved: false }; ist.classList.add('grab');
  });
  ist.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return;
    const p = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); live(); if (pinch) zoomAt(d / pinch, ...rel((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); pinch = d; return; }
    if (!drag) return;
    drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y;
    if (Math.abs(drag.dx) + Math.abs(drag.dy) > 8) drag.moved = true;
    if (S > 1) { live(); X += e.clientX - p[0]; Y += e.clientY - p[1]; applyZ(); }
    else if (drag.moved) { trk.classList.add('drag'); trk.style.transform = `translateY(calc(${-idx * 100}% + ${drag.dy}px))`; }
  });
  const end = e => {
    if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId); pinch = 0; ist.classList.remove('grab');
    if (!drag) return; const d = drag; drag = null;
    if (!d.moved) {                                           // tap → double-tap detection
      const now = performance.now();
      if (now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) { S > 1.2 ? resetZoom() : zoomAt(2.6, ...rel(e.clientX, e.clientY)); lastTap.t = 0; }
      else lastTap = { t: now, x: e.clientX, y: e.clientY };
      return;
    }
    if (S > 1) return;
    if (Math.abs(d.dy) > 70) step(d.dy < 0 ? 1 : -1); else setIdx(idx);
  };
  ist.addEventListener('pointerup', end); ist.addEventListener('pointercancel', end);

  addEventListener('keydown', e => {
    if (!open) return;
    if (e.key === 'Escape') { S > 1 ? resetZoom() : finOpen ? hideFin() : exit(false); }
    else if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); step(1); }
    else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); finOpen ? hideFin() : step(-1); }
    showUI();
  });
})();
