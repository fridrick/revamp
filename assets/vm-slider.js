(function () {
  var root = document.getElementById('vm');
  if (!root) return;
  var tabs = [].slice.call(root.querySelectorAll('[role="tab"]'));
  var panes = [].slice.call(root.querySelectorAll('.vm-pane'));
  var cur = 0, timer = null, paused = false, visible = false;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function go(i, focus) {
    cur = (i + tabs.length) % tabs.length;
    root.setAttribute('data-i', cur);
    tabs.forEach(function (t, k) {
      var on = k === cur;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    panes.forEach(function (p, k) { p.classList.toggle('on', k === cur); });
    if (focus) tabs[cur].focus();
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() {
    stop();
    if (reduce || paused || !visible) return;
    timer = setInterval(function () { go(cur + 1); }, 7000);
  }
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { go(k); start(); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1, true); start(); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1, true); start(); }
    });
  });
  root.addEventListener('mouseenter', function () { paused = true; stop(); root.classList.add('is-paused'); });
  root.addEventListener('mouseleave', function () { paused = false; root.classList.remove('is-paused'); start(); });
  root.addEventListener('focusin', function () { paused = true; stop(); root.classList.add('is-paused'); });
  root.addEventListener('focusout', function () { paused = false; root.classList.remove('is-paused'); start(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; start(); }, { threshold: .35 }).observe(root);
  } else { visible = true; start(); }
  go(0);
})();