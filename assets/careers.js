(function () {
  var cards = document.querySelectorAll('.cr-fc[data-cr]');
  cards.forEach(function (c) {
    c.addEventListener('click', function () {
      var t = c.getAttribute('data-cr');
      var b = document.querySelector('.cr-filter button[data-f="' + t + '"]');
      if (b) b.click();
    });
  });
})();
