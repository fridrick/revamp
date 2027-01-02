/* FCT transformation section: staged animation that loops while in view; pair highlighting on hover/focus/tap. */
(function () {
  var st = document.querySelector('.tx-stage');
  if (!st) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var timers = [];
  var visible = false;
  function clear() { timers.forEach(clearTimeout); timers = []; }
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function reset() {
    st.classList.remove('tx-run', 's1', 's2', 's3', 's4');
    void st.offsetWidth;
    st.classList.add('tx-run');
    st.setAttribute('data-hl', '');
  }
  function cycle() {
    clear();
    reset();
    at(700, function () { st.classList.add('s1'); });
    at(2100, function () { st.classList.add('s2'); });
    at(3300, function () { st.classList.add('s3'); });
    at(4900, function () { st.classList.add('s4'); });
    at(9500, function () { if (visible) cycle(); });
  }
  var items = st.querySelectorAll('li[data-i]');
  function hl(i) { st.setAttribute('data-hl', i); }
  items.forEach(function (li) {
    var i = li.getAttribute('data-i');
    li.addEventListener('mouseenter', function () { hl(i); });
    li.addEventListener('focus', function () { hl(i); });
    li.addEventListener('mouseleave', function () { hl(''); });
    li.addEventListener('blur', function () { hl(''); });
    li.addEventListener('click', function () { hl(st.getAttribute('data-hl') === i ? '' : i); });
  });
  if (reduce) return; /* static final state */
  st.classList.add('tx-run');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting;
      if (v && !visible) { visible = true; cycle(); }
      else if (!v && visible) { visible = false; clear(); }
    }, { threshold: 0.3 }).observe(st);
  } else { visible = true; cycle(); }
})();

(function () {
  var b = document.querySelector('.mt-tgb'), s = document.getElementById('mtSteps');
  if (!b || !s) return;
  b.addEventListener('click', function () {
    var open = s.classList.toggle('mt-open');
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
    b.querySelector('.mt-tgl').textContent = open ? 'Hide details' : 'Show details';
    b.classList.toggle('is-open', open);
  });
})();

/* FCT transformation: drag-to-compare reveal. Sweeps once on first view, then follows the visitor's drag or arrow keys. */
(function () {
  var box = document.querySelector('[data-cl]');
  if (!box) return;
  var rng = box.querySelector('.cl-rng');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raf = 0, used = false;
  function set(v) {
    v = Math.max(0, Math.min(100, v));
    box.style.setProperty('--p', v + '%');
    rng.value = v;
    rng.setAttribute('aria-valuetext', v < 35 ? 'Mostly before FCT' : v > 65 ? 'Mostly with FCT' : 'Comparing before and with FCT');
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (!used) { used = true; box.classList.add('is-used'); } }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (e) { box.addEventListener(e, stop, { passive: true }); });
  rng.addEventListener('input', function () { stop(); set(+rng.value); });
  set(42);
  if (reduce || !('IntersectionObserver' in window)) return;
  var ran = false;
  new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting || ran) return;
    ran = true;
    var t0 = 0, keys = [[0, 42], [900, 6], [2300, 94], [3900, 42]];
    function step(ts) {
      if (!t0) t0 = ts;
      var t = ts - t0, v = 42;
      for (var i = 1; i < keys.length; i++) {
        if (t <= keys[i][0]) {
          var a = keys[i - 1], b = keys[i], k = (t - a[0]) / (b[0] - a[0]);
          k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          v = a[1] + (b[1] - a[1]) * k; break;
        }
        v = keys[i][1];
      }
      set(v);
      if (t < keys[keys.length - 1][0]) raf = requestAnimationFrame(step); else raf = 0;
    }
    raf = requestAnimationFrame(step);
  }, { threshold: 0.45 }).observe(box);
})();
