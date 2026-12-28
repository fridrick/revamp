(function () {
  var tabs = document.querySelectorAll('#pfTabs .pf-item'), panes = document.querySelectorAll('.pf-panel');
  if (!tabs.length) return;
  function pick(n, focus) {
    tabs.forEach(function (t, i) { var on = i === n; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
    panes.forEach(function (p, i) { p.classList.toggle('is-active', i === n); });
    if (focus) tabs[n].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(i); });
    t.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); pick((i + 1) % tabs.length, true); }
      if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); pick((i - 1 + tabs.length) % tabs.length, true); }
    });
  });
})();
