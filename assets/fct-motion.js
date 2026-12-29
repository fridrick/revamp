(() => {
  const root = document.documentElement;
  const header = document.querySelector('#siteHeader');
  const sections = [...document.querySelectorAll('main section')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  root.classList.toggle('fx-lite', navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4);
  const hero = document.querySelector('.fx-hero');
  if (hero) hero.insertAdjacentHTML('afterbegin','<svg class="fx-path" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M12 377 C164 377 150 213 316 213 S462 89 635 89"/></svg>');
  const reveal = 'IntersectionObserver' in window ? new IntersectionObserver((entries, observer) => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.add('is-visible');
      observer.unobserve(target);
    }
  }, {rootMargin:'0px 0px 12px'}) : null;

  // Use the homepage reveal on content groups in page-specific layouts.
  for (const section of sections) {
    if (section.closest('.reveal')) continue;
    const groups = section.querySelectorAll(':scope > :is(.container, .wrap, .ss-wrap) > *');
    for (const group of groups) {
      if (group.matches('script, style, [hidden], .reveal, .section-head, .card') ||
          group.querySelector('.reveal, .section-head, .card, section')) continue;
      group.classList.add('reveal');
    }
  }
  document.querySelectorAll('main section, main .reveal, main .section-head > *, main .card').forEach(el => {
    if (el.matches('.section-head > *, .card') && !el.parentElement.closest('.reveal')) {
      el.classList.add('reveal');
      el.style.setProperty('--delay', Math.min(4,[...el.parentElement.children].indexOf(el))*65+'ms');
    }
    if (reduce.matches || !reveal) el.classList.add('is-visible');
    else reveal.observe(el);
  });
  function showFocused(event) {
    for (let el = event.target.closest('.reveal'); el; el = el.parentElement?.closest('.reveal')) {
      el.classList.add('is-visible');
      reveal?.unobserve(el);
    }
  }
  document.addEventListener('focusin', showFocused);
  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      document.querySelectorAll('main .reveal').forEach(el => el.classList.add('is-visible'));
      reveal?.disconnect();
    }
  });
  let progress=0, lastY=scrollY, velocity=0, frame=0;
  function update() {
    frame=0;
    const y=scrollY, height=innerHeight;
    const target=Math.min(1,Math.max(0,y/Math.max(1,root.scrollHeight-height)));
    progress=reduce.matches || Math.abs(target-progress)<.0005 ? target : progress+(target-progress)*.12;
    velocity=velocity*.8+Math.min(1,Math.max(-1,(y-lastY)/100))*.2;
    lastY=y;
    const positions=sections.map(section=>section.getBoundingClientRect());
    root.style.setProperty('--p',progress.toFixed(5));
    root.style.setProperty('--sy',y);
    root.style.setProperty('--vel',velocity.toFixed(3));
    positions.forEach((r,i)=>{
      if (r.bottom>=-height && r.top<=height*2)
        sections[i].style.setProperty('--sp', Math.max(0,Math.min(1,(height-r.top)/(height+r.height))).toFixed(3));
    });
    header?.classList.toggle('is-scrolled',y>12);
    if(Math.abs(progress-target)>.0001 || Math.abs(velocity)>.003) request();
  }
  function request(){if(!frame && !document.hidden) frame=requestAnimationFrame(update);}
  addEventListener('scroll',request,{passive:true});
  addEventListener('resize',request);
  document.addEventListener('visibilitychange',()=>{root.classList.toggle('fx-paused',document.hidden);request();});
  request();
})();

/* Who we help: expanding panels (hover / keyboard focus / first tap opens a panel) */
(function () {
  var grid = document.querySelector('.wh-grid');
  if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.wh-card'));
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function open(i) {
    cards.forEach(function (c, j) { c.classList.toggle('is-active', i === j); });
    grid.setAttribute('data-active', String(i));
  }
  cards.forEach(function (c, i) {
    if (fine && window.innerWidth > 900) c.addEventListener('mouseenter', function () { open(i); });
    c.addEventListener('focus', function () { open(i); });
    c.addEventListener('click', function (e) {
      if (!c.classList.contains('is-active')) { e.preventDefault(); open(i); }
    });
  });
})();

/* Desktop mega menu: keep each panel on screen while it stays anchored under its own trigger */
(function () {
  'use strict';
  var items = document.querySelectorAll('.site-header .nav-item.has-dropdown');
  if (!items.length || !window.MutationObserver) return;
  function fit(item) {
    var p = item.querySelector('.mega-panel');
    if (!p) return;
    p.style.setProperty('--mm-shift', '0px');
    if (window.innerWidth <= 1100 || !item.classList.contains('is-open')) return;
    var r = p.getBoundingClientRect(), m = 24, shift = 0;
    if (r.right > window.innerWidth - m) shift = window.innerWidth - m - r.right;
    if (r.left + shift < m) shift = m - r.left;
    p.style.setProperty('--mm-shift', Math.round(shift) + 'px');
  }
  var mo = new MutationObserver(function (list) {
    list.forEach(function (x) { fit(x.target); });
  });
  items.forEach(function (it) { mo.observe(it, { attributes: true, attributeFilter: ['class'] }); });
  window.addEventListener('resize', function () {
    items.forEach(function (it) { if (it.classList.contains('is-open')) fit(it); });
  });
})();

/* fct-hash-realign: when a page opens on a #section link, lazy images and reveal effects can change the
   layout after the browser's first jump. Re-align once the page has settled so the section starts where the link points. */
(function () {
  var id = decodeURIComponent((location.hash || '').slice(1));
  if (!id) return;
  var done = false;
  function align() {
    var el = document.getElementById(id);
    if (!el) return;
    var pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 96;
    var top = el.getBoundingClientRect().top;
    if (Math.abs(top - pad) > 12) {
      var prev = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, window.pageYOffset + top - pad);
      document.documentElement.style.scrollBehavior = prev;
    }
  }
  function run() {
    if (done) return; done = true;
    [150, 600, 1400].forEach(function (t) { setTimeout(align, t); });
  }
  if (document.readyState === 'complete') run(); else window.addEventListener('load', run);
  var touched = false;
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (e) {
    window.addEventListener(e, function () { touched = true; }, { once: true, passive: true });
  });
  var orig = align; align = function () { if (!touched) orig(); };
})();
