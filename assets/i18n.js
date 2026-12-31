/* EN / ESP switch. English is the source text in the HTML; Spanish lives in assets/i18n-es.js
   (window.I18N_ES = { "English text": "Texto en español" }). Choice is remembered in localStorage. */
(() => {
  const ES = window.I18N_ES || {};
  const INLINE = new Set(['SPAN', 'STRONG', 'EM', 'B', 'I', 'BR', 'A', 'SMALL']);
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH', 'IMG', 'VIDEO', 'TEXTAREA']);
  const norm = s => s.replace(/\s+/g, ' ').trim();
  let lang = 'en'; try { lang = localStorage.getItem('lang') === 'es' ? 'es' : 'en'; } catch (e) {}
  const keys = new Set();

  const isUnit = el => {
    let text = false;
    for (const n of el.childNodes) {
      if (n.nodeType === 3) { if (n.nodeValue.trim()) text = true; }
      else if (n.nodeType === 1 && !INLINE.has(n.tagName)) return false;
    }
    return text;
  };
  const setHTML = (el, html) => { if (el.__en === undefined) el.__en = el.innerHTML; el.innerHTML = html; };

  function walk(el, toES) {
    if (SKIP.has(el.tagName.toUpperCase())) return;
    if (el.hasAttribute && el.hasAttribute('data-no-i18n')) return;
    if (isUnit(el)) {
      const key = norm(el.__en !== undefined ? el.__en : el.innerHTML);
      keys.add(key);
      if (toES && ES[key]) { setHTML(el, ES[key]); return; }
      if (!toES && el.__en !== undefined) { el.innerHTML = el.__en; el.__en = undefined; return; }
    }
    for (const n of [...el.childNodes]) {
      if (n.nodeType === 1) walk(n, toES);
      else if (n.nodeType === 3 && n.nodeValue.trim() && !isUnit(el)) {
        if (n.__en === undefined && !toES) continue;
        const key = norm(n.__en !== undefined ? n.__en : n.nodeValue); keys.add(key);
        if (toES && ES[key]) { if (n.__en === undefined) n.__en = n.nodeValue; n.nodeValue = ES[key]; }
        else if (!toES && n.__en !== undefined) { n.nodeValue = n.__en; n.__en = undefined; }
      }
    }
  }
  function attrs(toES) {
    document.querySelectorAll('[placeholder],[aria-label]').forEach(el => {
      ['placeholder', 'aria-label'].forEach(a => {
        if (!el.hasAttribute(a)) return;
        const store = 'data-en-' + a, cur = el.getAttribute(a), orig = el.hasAttribute(store) ? el.getAttribute(store) : cur;
        keys.add(norm(orig));
        if (toES && ES[norm(orig)]) { el.setAttribute(store, orig); el.setAttribute(a, ES[norm(orig)]); }
        else if (!toES && el.hasAttribute(store)) { el.setAttribute(a, orig); el.removeAttribute(store); }
      });
    });
  }
  const TITLE = [[/Brand Designer in Bogotá/, 'Brand Designer en Bogotá'], [/ by Silfredo Núñez$/, ' por Silfredo Núñez'], [/ · Campaign /, ' · Campaña '], [/ · Deck by /, ' · Deck por ']];
  let enTitle = document.title;
  function apply(l) {
    lang = l; const toES = l === 'es';
    // <option> keeps its English value so form emails stay consistent
    document.querySelectorAll('option').forEach(o => { if (!o.hasAttribute('value')) o.setAttribute('value', o.__en !== undefined ? o.__en : o.textContent); });
    walk(document.body, toES); attrs(toES);
    document.title = toES ? TITLE.reduce((t, [re, rep]) => t.replace(re, rep), enTitle) : enTitle;
    document.documentElement.lang = toES ? 'es' : 'en';
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    document.documentElement.classList.remove('i18n-wait');
  }
  window.__t = en => (lang === 'es' && ES[norm(en)]) || en;
  window.__lang = () => lang;
  window.__i18nKeys = () => { apply('en'); return [...keys]; };
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.lang === lang) return;
    try { localStorage.setItem('lang', b.dataset.lang); } catch (e) {}
    apply(b.dataset.lang);
  }));
  apply(lang);
})();
