(function () {
  var g = document.querySelector('.aw-gal');
  if (!g) return;
  var s = [].slice.call(g.querySelectorAll('.aw-ph'));
  if (s.length < 2) return;
  var n = s.length, i = Math.floor(n / 2), tx = null;
  g.classList.add('aw-car');
  g.setAttribute('role', 'region');
  g.setAttribute('aria-roledescription', 'carousel');
  g.setAttribute('aria-label', 'Award ceremony photos');
  function btn(c, l, p) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'aw-nav ' + c; b.setAttribute('aria-label', l);
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>';
    g.appendChild(b); return b;
  }
  var pv = btn('p', 'Previous photo', 'M15 5l-7 7 7 7'), nx = btn('n', 'Next photo', 'M9 5l7 7-7 7');
  var dw = document.createElement('div'); dw.className = 'aw-dots';
  var ds = s.map(function (_, k) {
    var d = document.createElement('button'); d.type = 'button';
    d.setAttribute('aria-label', 'Show photo ' + (k + 1) + ' of ' + n);
    d.addEventListener('click', function () { go(k); }); dw.appendChild(d); return d;
  });
  g.appendChild(dw);
  function go(k) { i = (k + n) % n; draw(); }
  function draw() {
    s.forEach(function (e, k) {
      var d = (k - i + n) % n, c = '';
      if (d === 0) c = 'is-c'; else if (d === 1) c = 'is-n'; else if (d === n - 1) c = 'is-p';
      e.classList.remove('is-c', 'is-n', 'is-p'); if (c) e.classList.add(c);
      e.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
      e.onclick = d === 1 ? function () { go(i + 1); } : d === n - 1 ? function () { go(i - 1); } : null;
    });
    ds.forEach(function (d, k) { d.className = k === i ? 'on' : ''; if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
  }
  pv.addEventListener('click', function () { go(i - 1); });
  nx.addEventListener('click', function () { go(i + 1); });
  g.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1); });
  g.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  g.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); tx = null; });
  draw();
})();
