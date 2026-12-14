/* Marks the "Start where you are" cards as in-view so their small animations start when seen. */
(function () {
  'use strict';
  var cards = document.querySelectorAll('.rtp-card, .bnt-tile, .crq-step, .crq-qs, .crq-who, .dd-flow, .dd-rhy, .dd-ind, .dd-facts, .dd-cmp, .dd-kit, .dd-lens, .ind-cards, .ind-split, .ind-faq, .ind-qa');
  if (!cards.length) return;
  if (!('IntersectionObserver' in window)) { cards.forEach(function (c) { c.classList.add('in-view'); }); return; }
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } });
  }, { threshold: .35 });
  cards.forEach(function (c) { io.observe(c); });
})();
