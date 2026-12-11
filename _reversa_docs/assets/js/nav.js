(function () {
  var pid = document.body.getAttribute('data-page-id');
  var links = document.querySelectorAll('.reversa-doc-nav a[data-page-id]');
  for (var i = 0; i < links.length; i++) {
    if (links[i].getAttribute('data-page-id') === pid) {
      links[i].setAttribute('aria-current', 'page');
    }
  }
})();
