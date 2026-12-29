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
