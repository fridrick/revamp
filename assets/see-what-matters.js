/* "See what matters" (caos.html): a peel reveal.
   A dark layer of raw findings covers the six clear questions. A glowing line sweeps across; behind it the dark layer is gone
   and a trail of pixels streams off the line. The dark layer moves with GPU transforms only (no layout, no repaint of text),
   so the sweep stays smooth. Plays when the section scrolls into view; hover to scrub. Reduced motion: clear view only. */
(function () {
  'use strict';
  var box = document.getElementById('swm');
  if (!box) return;
  var legend = document.querySelector('.swm-legend');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { box.classList.add('swm-static'); if (legend) legend.classList.add('swm-off'); return; }

  var line = box.querySelector('.swm-line'), pill = box.querySelector('.swm-pill');
  box.appendChild(pill); // the pill positions itself; it must not inherit the line's transform
  var cv = box.querySelector('.swm-fx'), ctx = cv.getContext('2d');
  var cards = Array.prototype.slice.call(box.querySelectorAll('.rz-del article'));

  /* raw scanner-style output (illustrative, generic wording; identifiers are placeholders) */
  var SEV = [['CRIT', 'c', 1], ['HIGH', 'h', 3], ['MED', 'm', 4], ['LOW', 'l', 3], ['INFO', 'i', 5]], SEVW = 16;
  var MSG = [
    function (r) { return 'host-' + r(99, 3) + ' port ' + [3389, 22, 445, 8080, 5900][r(5)] + '/tcp open, not in baseline'; },
    function (r) { return 'svc-acct-' + r(99, 2) + ' mfa=off last_login=' + r(400) + 'd'; },
    function (r) { return 'bucket bkt-' + r(99, 2) + ' acl=public-read'; },
    function (r) { return 'cert app-' + r(40, 2) + ' expires_in=' + r(30) + 'd'; },
    function (r) { return 'CVE-2xxx-xxxx cvss=' + (5 + r(5)) + '.' + r(10) + ' unpatched app-' + r(60, 2); },
    function (r) { return 'log source src-' + r(30, 2) + ' silent ' + (r(70) + 2) + 'h'; },
    function (r) { return 'vendor-' + r(60, 2) + ' access review overdue ' + r(300) + 'd'; },
    function (r) { return 'policy POL-' + r(90, 3) + ' owner=null'; },
    function (r) { return 'control CC-' + r(9) + '.' + r(9) + ' evidence=missing'; },
    function (r) { return 'backup job-' + r(40, 2) + ' restore_test=never'; },
    function (r) { return 'group admins +' + r(9) + ' members since last review'; },
    function (r) { return 'questionnaire Q-' + r(900, 3) + ' status=unanswered'; },
    function (r) { return 'fw rule-' + r(400, 3) + ' any->any allow'; },
    function (r) { return 'asset a-' + r(9000, 4) + ' unscanned ' + r(90) + 'd'; },
    function (r) { return 'ticket T-' + r(9000, 4) + ' open ' + r(200) + 'd, no owner'; },
    function (r) { return 'exception EX-' + r(300, 3) + ' expired, still active'; }
  ];
  var seed = 5; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function R(n, pad) { var v = (rnd() * n) | 0; if (pad) { v = String(v); while (v.length < pad) v = '0' + v; } return v; }
  function pick() { var t = 0, i; for (i = 0; i < SEV.length; i++) t += SEV[i][2]; var x = rnd() * t; for (i = 0; i < SEV.length; i++) { x -= SEV[i][2]; if (x < 0) return SEV[i]; } return SEV[4]; }
  function logLine() {
    var s = pick(), hh = R(24, 2), mm = R(60, 2), ss = R(60, 2);
    return '<i class="t">' + hh + ':' + mm + ':' + ss + '</i> <b class="' + s[1] + '">' + s[0] + '</b> ' + MSG[(rnd() * MSG.length) | 0](R);
  }

  /* build the dark layer */
  var raw = document.createElement('div'); raw.className = 'swm-raw'; raw.setAttribute('aria-hidden', 'true');
  var rawIn = document.createElement('div'); rawIn.className = 'swm-raw-in'; raw.appendChild(rawIn);
  box.insertBefore(raw, cv);
  var cells = cards.map(function (c) {
    var cell = document.createElement('div'); cell.className = 'swm-cell'; rawIn.appendChild(cell);
    var log = document.createElement('div'); log.className = 'swm-log'; cell.appendChild(log);
    return { card: c, cell: cell, log: log, count: 0 };
  });

  pill.innerHTML = '<span class="a"><b>0</b> findings</span><span class="c">6 decisions</span>';
  var pillN = pill.querySelector('b');

  var W = 0, H = 0, dpr = 1, pillW = 220, TOTAL = 0;
  function measure() {
    var r = box.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed = 5; TOTAL = 0;
    cells.forEach(function (it) {
      var c = it.card, s = it.cell.style;
      s.left = c.offsetLeft + 'px'; s.top = c.offsetTop + 'px'; s.width = c.offsetWidth + 'px'; s.height = c.offsetHeight + 'px';
      var lh = parseFloat(getComputedStyle(it.log).lineHeight) || 17, n = Math.max(4, Math.ceil((c.offsetHeight - 24) / lh)), html = "";
      for (var k = 0; k < n; k++) html += '<div>' + logLine() + '</div>';
      it.log.innerHTML = html; it.count = n; TOTAL += n;
    });
    lastN = -1;
    pillW = pill.offsetWidth || 220;
  }
  if (window.ResizeObserver) new ResizeObserver(function () { pillW = pill.offsetWidth || pillW; }).observe(pill);

  var pos = 0, user = false, uTarget = 0, last = 0, visible = false, playAt = -1, DUR = 2600, parts = [], lastN = -1;
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  box.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    var r = box.getBoundingClientRect(); user = true; uTarget = clamp01((e.clientX - r.left) / r.width);
  });
  box.addEventListener('pointerleave', function () { user = false; });

  new IntersectionObserver(function (en) {
    var e = en[0], was = visible; visible = e.isIntersecting;
    if (visible && !was) { last = performance.now(); requestAnimationFrame(frame); }
    if (!visible) { playAt = -1; pos = 0; }
    else if (e.intersectionRatio > .3 && playAt < 0 && pos < .001) playAt = performance.now() + 200;
  }, { threshold: [0, .3, .6] }).observe(box);
  addEventListener('resize', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();

  var COLS = ['#00D929', '#7dffa0', '#ffffff', '#bfffd0'];
  function frame(now) {
    if (!visible) return;
    var dt = Math.min(48, now - last); last = now;
    var prev = pos;
    if (user) pos += (uTarget - pos) * (1 - Math.exp(-dt / 75));
    else if (playAt >= 0 && now < playAt + DUR) pos = ease(clamp01((now - playAt) / DUR));
    else if (playAt >= 0) { pos += (1 - pos) * (1 - Math.exp(-dt / 120)); if (1 - pos < .0005) pos = 1; }
    var x = pos * W;

    // GPU-only updates
    raw.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
    rawIn.style.transform = 'translate3d(' + (-x).toFixed(2) + 'px,0,0)';
    line.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
    var off = Math.max(pillW / 2 + 4, Math.min(W - pillW / 2 - 4, x)) - pillW / 2;
    pill.style.transform = 'translate3d(' + off.toFixed(1) + 'px,0,0)';

    // remaining findings: counted down smoothly as the line crosses each cell
    var remaining = 0;
    for (var i = 0; i < cells.length; i++) {
      var it = cells[i], l = it.card.offsetLeft, w = it.card.offsetWidth;
      remaining += clamp01(1 - (x - l) / w) * it.count;
    }
    var n = Math.round(remaining);
    if (n !== lastN) { lastN = n; pillN.textContent = n; }

    // pixel trail
    var speed = Math.abs(pos - prev) * W / Math.max(dt, 1);        // px per ms
    if (pos > .003 && pos < .997 && (speed > .01 || user)) {
      var spawn = Math.min(34, 6 + Math.round(speed * 40));
      for (var s = 0; s < spawn && parts.length < 700; s++) {
        var big = Math.random() < .12;
        parts.push({ x: x + Math.random() * 3, y: Math.random() * H, vx: 30 + Math.random() * 190, vy: (Math.random() - .5) * 24,
          life: 1, d: .7 + Math.random() * .9, z: big ? 2.6 : 1.4 + Math.random() * 1.1, c: (Math.random() * COLS.length) | 0 });
      }
    }
    ctx.clearRect(0, 0, W, H);
    var buckets = [[], [], [], []];
    for (var m = parts.length - 1; m >= 0; m--) {
      var p = parts[m]; p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; p.vx *= (1 - dt / 1400); p.life -= dt / 1000 / p.d;
      if (p.life <= 0) { parts[m] = parts[parts.length - 1]; parts.pop(); continue; }
      buckets[Math.min(3, (p.life * 4) | 0)].push(p);
    }
    for (var b = 0; b < 4; b++) {
      ctx.globalAlpha = (b + 1) / 4 * .95;
      var arr = buckets[b];
      for (var c = 0; c < COLS.length; c++) {
        ctx.fillStyle = COLS[c]; ctx.beginPath();
        for (var q = 0; q < arr.length; q++) { var pt = arr[q]; if (pt.c === c) ctx.rect(pt.x, pt.y, pt.z, pt.z); }
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
})();
