/* FCT floating dial: a scroll-reactive quick-navigation knob, top-right on every page (bottom-right is kept free for the chatbot).
   The knob rotates and fills a progress ring as the page scrolls; tap, hover or press Enter to fan out
   the main destinations. Pure JS + injected CSS (no build step, CSP-safe: external file, no inline handlers). */
(function () {
  'use strict';
  if (window.__fctDial) return; window.__fctDial = true;
  var me = document.currentScript, base = '';
  try { base = new URL(me.src).href.replace(/assets\/[^\/]*$/, ''); } catch (e) { base = ''; }
  var here = (location.pathname.split('/').pop() || 'index.html');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var ICON = {
    home: '<path d="M4 11l8-7 8 7M6 10v9h12v-9"/>',
    caos: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
    sprint: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    decision: '<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    crq: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2"/>',
    res: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/>',
    contact: '<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    menu: '<path d="M5 8h14M5 12h14M5 16h14"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  var items = [
    ['Home', 'index.html', 'home'],
    ['CAOS Platform', 'caos.html', 'caos'],
    ['Revenue Trust Sprint', 'revenue-trust-sprint.html', 'sprint'],
    ['Decision Defense', 'decision-defense.html', 'decision'],
    ['Risk Quantification', 'crq.html', 'crq'],
    ['Exposure Calculator', 'calculator.html', 'calc'],
    ['Contact', 'contact.html', 'contact']
  ];
  function svg(n, cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; }

  var css = '' +
    '.fd{position:fixed;right:max(14px,env(safe-area-inset-right));top:96px;z-index:290;width:68px;height:68px;font-family:inherit;--fd-p:0;--fd-rot:0deg;--fd-y:0px;translate:0 var(--fd-y);will-change:translate,transform;-webkit-tap-highlight-color:transparent;transition:transform .6s cubic-bezier(.22,.8,.24,1),translate .35s cubic-bezier(.2,.8,.2,1),opacity .4s}' +
    '.fd.is-hidden{transform:translateY(-120px);opacity:0;pointer-events:none}' +
    '.fd-ring{position:absolute;inset:-7px;border-radius:50%;background:conic-gradient(#00D929 calc(var(--fd-p)*1%),rgba(255,255,255,.14) 0);-webkit-mask:radial-gradient(circle,transparent 60%,#000 62%);mask:radial-gradient(circle,transparent 60%,#000 62%);filter:drop-shadow(0 0 6px rgba(0,217,41,.35))}' +
    '.fd-base{position:absolute;inset:-3px;border-radius:50%;background:#171f27;box-shadow:0 18px 40px -10px rgba(0,0,0,.65),inset 0 0 0 1px rgba(255,255,255,.08)}' +
    '.fd-knob{position:absolute;inset:6px;border-radius:50%;border:0;padding:0;cursor:pointer;color:#16202a;background:radial-gradient(circle at 35% 28%,#fff,#dfe5ea 58%,#b9c3cb);box-shadow:inset 0 0 0 3px rgba(0,0,0,.08),inset 0 -6px 10px rgba(0,0,0,.14),0 0 22px rgba(0,217,41,.22);display:flex;align-items:center;justify-content:center;transition:box-shadow .3s,transform .3s}' +
    '.fd-knob::before{content:"";position:absolute;inset:4px;border-radius:50%;border:1px dashed rgba(16,24,32,.28);transform:rotate(var(--fd-rot));transition:transform .25s linear}' +
    '.fd-knob svg{width:22px;height:22px;position:relative;transition:transform .35s cubic-bezier(.22,.8,.24,1)}' +
    '.fd-knob:hover{box-shadow:inset 0 0 0 3px rgba(0,0,0,.08),inset 0 -6px 10px rgba(0,0,0,.14),0 0 30px rgba(0,217,41,.5)}' +
    '.fd-knob:focus-visible{outline:3px solid rgba(0,217,41,.7);outline-offset:4px}' +
    '.fd.is-open .fd-knob svg{transform:rotate(90deg)}' +
    '.fd-knob:active{transform:scale(.93)}' +
    '.fd.is-open::after{content:"";position:absolute;right:30px;top:-14px;width:150px;height:110px}' +
    '.fd-tip{position:absolute;right:86px;top:50%;transform:translate(10px,-50%);max-width:240px;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:rgba(23,31,39,.94);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#dce3e8;font-weight:600;font-size:13px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0;pointer-events:none;transition:opacity .3s,transform .4s cubic-bezier(.22,.8,.24,1)}' +
    '.fd-tip.is-on{opacity:1;transform:translate(0,-50%)}' +
    '.fd.is-open .fd-tip{opacity:0}' +
    /* quick-action ring */
    '.fd-orbit{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none}' +
    '.fd-act{position:absolute;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:#1b252f;color:#dce3e8;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;opacity:0;transform:scale(.4);transition:transform .45s cubic-bezier(.22,.8,.24,1),opacity .3s,background .2s,color .2s;pointer-events:none}' +
    '.fd-act svg{width:18px;height:18px}' +
    '.fd-act:hover,.fd-act:focus-visible{background:#00D929;color:#06210d;outline:none}' +
    '.fd.is-open .fd-act{opacity:1;pointer-events:auto}' +
    '.fd.is-open .fd-act[data-a="top"]{transform:translate(-62px,40px) scale(1)}' +
    '.fd.is-open .fd-act[data-a="prev"]{transform:translate(-28px,72px) scale(1);transition-delay:.04s}' +
    '.fd.is-open .fd-act[data-a="next"]{transform:translate(18px,80px) scale(1);transition-delay:.08s}' +
    /* fanned destinations */
    '.fd-list{position:absolute;right:92px;top:-6px;width:max-content;margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:7px;pointer-events:none}' +
    '.fd.is-open .fd-list{pointer-events:auto}' +
    '.fd-list li{margin:0;opacity:0;transform:translate(60px,-20px) scale(.9) rotate(-4deg);transform-origin:100% 50%;transition:transform .6s cubic-bezier(.34,1.35,.5,1),opacity .3s}' +
    '.fd.is-open .fd-list li{opacity:max(.6,calc(1 - var(--d,0)*.1));transform:translate(calc(var(--d,0)*-7px),0) rotate(calc(var(--r,0)*1.6deg)) scale(1);transition-delay:calc(var(--i)*35ms)}' +
    '.fd-link{display:flex;align-items:center;gap:11px;min-width:212px;padding:11px 16px 11px 13px;border-radius:14px;border:1px solid rgba(255,255,255,.1);background:rgba(23,31,39,.96);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#c9d3da;text-decoration:none;font-weight:600;font-size:14px;line-height:1.2;font-family:inherit;box-shadow:0 14px 30px -14px rgba(0,0,0,.7);white-space:nowrap;transition:background .2s,color .2s,border-color .2s,transform .25s}' +
    '.fd-link svg{width:20px;height:20px;flex:none;color:#8aa0ae;transition:color .2s}' +
    '.fd-list li:hover,.fd-list li:focus-within{opacity:1!important;z-index:2}' +
    '.fd-link:hover,.fd-link:focus-visible{background:#101820;border-color:rgba(0,217,41,.7);color:#fff;transform:translateX(-10px);outline:none}' +
    '.fd-link:hover svg,.fd-link:focus-visible svg,.fd-link[aria-current="page"] svg{color:#00D929}' +
    '.fd-link[aria-current="page"]{border-color:rgba(0,217,41,.45);color:#fff}' +
    '.fd-scrim{position:fixed;inset:0;z-index:-1;background:radial-gradient(circle at 100% 0,rgba(8,12,16,.14),transparent 40%);opacity:0;pointer-events:none;transition:opacity .35s}' +
    '.fd.is-open .fd-scrim{opacity:1}' +
    '@media (max-width:900px){.fd{top:78px;width:58px;height:58px}.fd-list{right:78px}.fd-link{min-width:190px;font-size:13.5px}}' +
    '@media (prefers-reduced-motion:reduce){.fd,.fd *{transition:none!important}}' +
    '@media print{.fd{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var root = document.createElement('div');
  root.className = 'fd is-hidden';
  root.setAttribute('role', 'navigation');
  root.setAttribute('aria-label', 'Quick navigation');
  var lis = items.map(function (it, i) {
    var cur = it[1] === here ? ' aria-current="page"' : '';
    return '<li style="--i:' + (items.length - 1 - i) + '" data-i="' + i + '"><a class="fd-link" href="' + base + (it[1] === 'index.html' ? '' : it[1]) + '"' + cur + '>' + svg(it[2]) + '<span>' + it[0] + '</span></a></li>';
  }).join('');
  root.innerHTML =
    '<div class="fd-scrim" aria-hidden="true"></div><div class="fd-tip" aria-hidden="true"></div>' +
    '<ul class="fd-list" id="fdList">' + lis + '</ul>' +
    '<div class="fd-ring" aria-hidden="true"></div><div class="fd-base" aria-hidden="true"></div>' +
    '<div class="fd-orbit">' +
    '<button type="button" class="fd-act" data-a="top" aria-label="Back to top" tabindex="-1">' + svg('up') + '</button>' +
    '<button type="button" class="fd-act" data-a="prev" aria-label="Previous section" tabindex="-1">' + svg('up') + '</button>' +
    '<button type="button" class="fd-act" data-a="next" aria-label="Next section" tabindex="-1">' + svg('down') + '</button>' +
    '</div>' +
    '<button type="button" class="fd-knob" aria-expanded="false" aria-controls="fdList" aria-label="Open quick navigation">' + svg('menu') + '</button>';
  document.body.appendChild(root);

  var knob = root.querySelector('.fd-knob'), acts = root.querySelectorAll('.fd-act'), lisEls = root.querySelectorAll('.fd-list li');
  // fan geometry: the active (hovered / current) card sits furthest out, neighbours recede
  var focusIdx = Math.max(0, items.findIndex(function (it) { return it[1] === here; }));
  function fan(idx) {
    focusIdx = idx;
    lisEls.forEach(function (li, i) { li.style.setProperty('--d', Math.abs(i - idx)); li.style.setProperty('--r', i - idx); });
  }
  fan(focusIdx);
  lisEls.forEach(function (li, i) { li.addEventListener('mouseenter', function () { fan(i); }); li.addEventListener('focusin', function () { fan(i); }); });

  function setOpen(on) {
    root.classList.toggle('is-open', on);
    knob.setAttribute('aria-expanded', String(on));
    knob.setAttribute('aria-label', on ? 'Close quick navigation' : 'Open quick navigation');
    knob.innerHTML = svg(on ? 'close' : 'menu');
    acts.forEach(function (a) { a.tabIndex = on ? 0 : -1; });
  }
  knob.addEventListener('click', function () { setOpen(!root.classList.contains('is-open')); });
  var hoverT = null;
  if (fine) {
    root.addEventListener('mouseenter', function () { clearTimeout(hoverT); setOpen(true); });
    root.addEventListener('mouseleave', function () { hoverT = setTimeout(function () { setOpen(false); }, 650); });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('is-open')) { setOpen(false); knob.focus(); } });
  /* composedPath is read at dispatch time: setOpen() swaps the knob icon, which detaches the tapped <svg>, so root.contains(e.target) would wrongly be false and the menu would close again instantly. */
  document.addEventListener('click', function (e) { var p = e.composedPath ? e.composedPath() : null; var inside = p && p.length ? p.indexOf(root) > -1 : root.contains(e.target); if (!inside) setOpen(false); });

  function sections() { return Array.prototype.slice.call(document.querySelectorAll('main section, main .fx-sec, main .page-hero')).filter(function (s) { return s.offsetHeight > 120; }); }
  acts.forEach(function (a) {
    a.addEventListener('click', function () {
      var k = a.getAttribute('data-a'), y = window.scrollY, behavior = reduce ? 'auto' : 'smooth';
      if (k === 'top') return window.scrollTo({ top: 0, behavior: behavior });
      var tops = sections().map(function (s) { return s.getBoundingClientRect().top + y; }).sort(function (p, q) { return p - q; });
      var target = k === 'next' ? tops.filter(function (t) { return t > y + 40; })[0] : tops.filter(function (t) { return t < y - 40; }).pop();
      if (target == null) target = k === 'next' ? document.documentElement.scrollHeight : 0;
      window.scrollTo({ top: target - 70, behavior: behavior });
    });
  });

  // current-section tip: names the section you are in while scrolling
  var tip = root.querySelector('.fd-tip'), tipTimer = null, tipTxt = '';
  function tipOff() { clearTimeout(tipTimer); tipTimer = setTimeout(function () { tip.classList.remove('is-on'); }, 900); }
  function tipUpdate() {
    if (root.classList.contains('is-open') || root.classList.contains('is-hidden')) return;
    var mid = innerHeight * 0.4, h = null;
    document.querySelectorAll('main h1, main h2').forEach(function (x) { var r = x.getBoundingClientRect(); if (r.top <= mid && r.height > 0) h = x; });
    var txt = h ? h.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) : '';
    if (!txt) return;
    if (txt !== tipTxt) { tipTxt = txt; tip.textContent = txt; }
    tip.classList.add('is-on'); tipOff();
  }

  // keyboard: arrows / Home / End move through the cards, Enter follows the link
  root.addEventListener('keydown', function (e) {
    if (!root.classList.contains('is-open')) { if (e.target === knob && (e.key === 'ArrowUp' || e.key === 'ArrowLeft')) { e.preventDefault(); setOpen(true); var l0 = root.querySelectorAll('.fd-link'); l0[l0.length - 1].focus(); } return; }
    var links = Array.prototype.slice.call(root.querySelectorAll('.fd-link')), i = links.indexOf(document.activeElement);
    if (['ArrowUp', 'ArrowDown', 'Home', 'End'].indexOf(e.key) < 0) return;
    e.preventDefault();
    if (e.key === 'ArrowUp') i = i <= 0 ? links.length - 1 : i - 1;
    else if (e.key === 'ArrowDown') i = i >= links.length - 1 ? 0 : i + 1;
    else i = e.key === 'Home' ? 0 : links.length - 1;
    links[i].focus();
  });

  // scroll reaction: progress ring + rotating knob + gentle float that follows the scroll direction
  var lastY = window.scrollY, raf = 0, shown = false, floatY = 0;
  function onScroll() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      var y = window.scrollY, max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      root.style.setProperty('--fd-p', Math.min(100, Math.max(0, y / max * 100)).toFixed(2));
      root.style.setProperty('--fd-rot', (y * 0.45).toFixed(1) + 'deg');
      var want = y > 220;
      if (want !== shown) { shown = want; if (!want) root.style.setProperty('--fd-y', '0px'); root.classList.toggle('is-hidden', !want); if (!want) setOpen(false); }
      if (!reduce) {
        var dy = y - lastY; floatY = Math.max(-14, Math.min(14, floatY * .6 + dy * .35));
        if (!root.classList.contains('is-hidden')) root.style.setProperty('--fd-y', (-floatY).toFixed(1) + 'px');
      }
      lastY = y;
      tipUpdate();
    });
  }
  var settle;
  window.addEventListener('scroll', function () { onScroll(); clearTimeout(settle); settle = setTimeout(function () { floatY = 0; root.style.setProperty('--fd-y', '0px'); tipOff(); }, 140); }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
})();

/* Mobile "Back" pill: lets a visitor return to the page they just came from on this site (for example home -> product page -> back to home).
   Shown only on phones and tablets, only when the previous page was on this site, and never on the home page. Same CSP-safe pattern as the dial: external file, injected CSS, no inline handlers. */
(function () {
  'use strict';
  if (window.__fctBack) return; window.__fctBack = true;
  var path = location.pathname.replace(/\/+$/, '');
  if (path === '' || /\/index\.html$/.test(path)) return;
  var ref = document.referrer || '';
  var internal = false;
  try { internal = !!ref && new URL(ref).origin === location.origin && new URL(ref).pathname !== location.pathname; } catch (e) { internal = false; }
  var key = 'fctBack:' + path;
  try { if (internal) sessionStorage.setItem(key, '1'); else if (sessionStorage.getItem(key) === '1') internal = true; } catch (e) { /* storage blocked: rely on referrer only */ }
  if (!internal || history.length < 2) return;

  var css = '.fct-back{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));z-index:280;display:none;align-items:center;gap:6px;height:40px;padding:0 16px 0 11px;border:1px solid rgba(255,255,255,.16);border-radius:999px;background:rgba(23,31,39,.94);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff;font:600 13.5px/1 inherit;font-family:inherit;letter-spacing:.01em;cursor:pointer;box-shadow:0 10px 24px -10px rgba(0,0,0,.6);-webkit-tap-highlight-color:transparent}' +
    '.fct-back svg{width:18px;height:18px;flex:none;color:#00D929}' +
    '.fct-back.fct-back--up{bottom:calc(max(12px,env(safe-area-inset-bottom)) + 68px)}' +
    '.fct-back:hover,.fct-back:focus-visible{border-color:#00D929}' +
    '.fct-back:focus-visible{outline:2px solid #00D929;outline-offset:2px}' +
    '@media (max-width:900px){.fct-back{display:inline-flex}body.menu-open .fct-back{display:none}}' +
    '@media print{.fct-back{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'fct-back'; b.setAttribute('aria-label', 'Go back to the previous page');
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Back';
  b.addEventListener('click', function () {
    if (history.length > 1) history.back(); else location.href = ref;
  });
  if (document.querySelector('.fx-sticky')) b.classList.add('fct-back--up');
  document.body.appendChild(b);
})();
