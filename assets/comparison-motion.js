/* Comparison page motion: the positioning map resolves when seen, tables fill row by row with the FCT row
   highlighted last, provider panels and the "which fits" answer re-enter when they change. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  root.classList.add('cm-on');

  var watch = function (els, fn, th) {
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(fn); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } });
    }, { threshold: th || .3 });
    els.forEach(function (el) { io.observe(el); });
  };

  /* Positioning map: a soft halo opens around FCT after the other providers have settled. */
  var map = document.querySelector('.cp-map');
  if (map) {
    var fct = map.querySelector('.cp-fct');
    if (fct) {
      var NS = 'http://www.w3.org/2000/svg';
      var halo = document.createElementNS(NS, 'circle');
      halo.setAttribute('class', 'cm-halo');
      halo.setAttribute('cx', fct.getAttribute('cx'));
      halo.setAttribute('cy', fct.getAttribute('cy'));
      halo.setAttribute('r', '64');
      fct.parentNode.parentNode.insertBefore(halo, fct.parentNode);
    }
    watch([map], function (m) { m.classList.add('cm-go'); }, .4);
  }

  /* Tables: rows land one after another. */
  var wraps = [].slice.call(document.querySelectorAll('.cp-tw, .lp-wrap, .gq-wrap'));
  wraps.forEach(function (w) {
    [].forEach.call(w.querySelectorAll('tbody tr'), function (tr, i) { tr.style.setProperty('--r', i); });
  });
  watch(wraps, function (w) { w.classList.add('cm-in'); }, .25);

  /* Method flow. */
  watch([].slice.call(document.querySelectorAll('.cp-flow')), function (f) { f.classList.add('cm-in'); }, .4);

  /* The "which fits" answer re-enters whenever the choice changes. */
  var h = document.getElementById('cpH'), res = document.querySelector('.cp-res');
  if (h && res && 'MutationObserver' in window) {
    new MutationObserver(function () {
      res.classList.remove('cm-pop'); void res.offsetWidth; res.classList.add('cm-pop');
    }).observe(h, { childList: true, characterData: true, subtree: true });
  }
})();
