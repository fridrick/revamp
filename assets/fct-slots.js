/* Image slots: shows a natural photo inside a .px frame once the file exists.
   To add a photo: save it as assets/img/slots/<name>.jpg (about 1200x960) and add <name> to READY below. */
(function () {
  'use strict';
  var READY = ['calculator','caos','careers','case-studies','comparison','contact','crq','decision-defense','enterprise-deal-readiness','ind-ai','ind-fintech','ind-healthcare','ind-manufacturing','ind-saas','investor-board-diligence','news-insights','partners','podcast','proof','revenue-trust-sprint','smb','startups','trust-center','webinars'];
  var base = (function () {
    var s = document.currentScript || document.querySelector('script[src*="fct-slots.js"]');
    var src = s ? s.getAttribute('src') : 'assets/fct-slots.js';
    return src.replace(/fct-slots\.js.*$/, '') + 'img/slots/';
  })();
  function fill() {
    document.querySelectorAll('.px[data-slot]').forEach(function (fig) {
      var name = fig.getAttribute('data-slot');
      if (READY.indexOf(name) === -1 || fig.querySelector('img')) return;
      var img = new Image();
      img.alt = fig.getAttribute('data-alt') || '';
      img.decoding = 'async';
      img.loading = 'lazy';
      img.width = 1200; img.height = 960;
      img.onload = function () { fig.classList.add('has-img'); };
      img.onerror = function () { img.remove(); };
      img.src = base + name + '.jpg';
      fig.querySelector('.px-card').appendChild(img);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
})();
