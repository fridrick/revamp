/* Sound toggle for the muted, looping YouTube preview (uses the iframe postMessage API; no third-party script). */
(function () {
  'use strict';
  var btn = document.querySelector('[data-yt-sound]');
  if (!btn) return;
  var frame = document.querySelector('iframe.cs-iframe');
  if (!frame) return;
  var on = false;
  function send(func, args) {
    if (!frame.contentWindow) return;
    frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), 'https://www.youtube-nocookie.com');
  }
  btn.addEventListener('click', function () {
    on = !on;
    if (on) { send('unMute'); send('setVolume', [100]); send('playVideo'); } else { send('mute'); }
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.querySelector('span').textContent = on ? 'Sound on' : 'Sound off';
    btn.classList.toggle('is-on', on);
  });
})();
