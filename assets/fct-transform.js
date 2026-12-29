/* FCT transformation section: staged, scroll-triggered animation with replay and pair highlighting. */
(function () {
  var st = document.querySelector('.tx-stage');
  if (!st) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var timers = [];
  function clear() { timers.forEach(clearTimeout); timers = []; }
  function reset() { clear(); st.classList.remove('s1', 's2', 's3', 's4'); st.classList.add('tx-run'); st.setAttribute('data-hl', ''); }
  function play() {
    reset();
    void st.offsetWidth;
    [[700, 's1'], [2100, 's2'], [3300, 's3'], [4900, 's4']].forEach(function (s) {
      timers.push(setTimeout(function () { st.classList.add(s[1]); }, s[0]));
    });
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
  var btn = document.querySelector('.tx-replay');
  if (btn) btn.addEventListener('click', function () { if (!reduce) play(); });
  if (reduce) return; /* static final state */
  st.classList.add('tx-run');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); play(); }
    }, { threshold: 0.3 });
    io.observe(st);
  } else { play(); }
})();
