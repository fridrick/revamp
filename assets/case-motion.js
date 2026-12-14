/* Case studies motion: steps, scenario panels, metric count-ups, path and related cards enter as they are seen. */
(function () {
  'use strict';
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement;
  root.classList.add('cs-on');

  var watch = function (els, th) {
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('cs-in'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('cs-in'); io.unobserve(e.target); } });
    }, { threshold: th || .3 });
    els.forEach(function (el) { io.observe(el); });
  };
  watch([].slice.call(document.querySelectorAll('.cs2-steps, .rz-paths, .rz-rel, .cs2-tabs')), .3);

  /* Count the metric numbers up once their panel is visible. The final text is always restored. */
  var counted = new WeakSet();
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  function count(ms) {
    if (counted.has(ms)) return;
    counted.add(ms);
    [].forEach.call(ms.querySelectorAll('.cs2-m strong'), function (s) {
      var txt = s.textContent, m = txt.match(/\d+(\.\d+)?/);
      if (!m) return;
      var end = parseFloat(m[0]), dec = (m[1] || '').length, pre = txt.slice(0, m.index), post = txt.slice(m.index + m[0].length), t0 = null;
      (function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / 1100);
        s.textContent = pre + (end * ease(p)).toFixed(dec) + post;
        if (p < 1) requestAnimationFrame(step); else s.textContent = txt;
      })(performance.now());
    });
  }
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) count(e.target); });
    }, { threshold: .5 });
    [].forEach.call(document.querySelectorAll('.cs2-ms'), function (m) { cio.observe(m); });
  }
})();
