(function () {
  var ID = { '/': '', '/beranda': '', '/tentang-kami': 'tentang', '/cara-kerja': 'proses', '/layanan': 'layanan', '/detail-paket': 'layanan', '/paket-harga': 'harga', '/contoh': 'contoh', '/faq': 'faq', '/kontak': 'kontak' };

  // menu aktif jadi biru
  function mark() {
    var path = location.pathname;
    if (/artikel/.test(path)) path = '/artikel';
    var roots = [document].concat([].map.call(document.querySelectorAll('site-header'), function (h) { return h.shadowRoot; }));
    roots.forEach(function (r) {
      r.querySelectorAll('.links a').forEach(function (a) {
        var h = a.getAttribute('href');
        a.classList.toggle('on', h === path || (/artikel/.test(path) && /artikel/.test(h) && !/cara/.test(h)));
      });
    });
  }
  if (!document.getElementById('harga')) mark();

  // Beranda: menu biru mengikuti section yang sedang dilihat (jalan juga di file://)
  if (document.getElementById('harga')) {
    var links = document.querySelectorAll('header .links a');
    var idOf = function (a) { var h = a.getAttribute('href'); return h.charAt(0) === '#' ? h.slice(1) : ID[h]; };
    var spy = function () {
      var current = '';
      links.forEach(function (a) {
        var el = document.getElementById(idOf(a) || '');
        if (el && el.getBoundingClientRect().top <= 140) {
          var best = document.getElementById(current);
          if (!best || el.offsetTop > best.offsetTop) current = el.id;
        }
      });
      links.forEach(function (a) { a.classList.toggle('on', !!current && idOf(a) === current); });
    };
    window.addEventListener('scroll', spy, { passive: true });
    window.addEventListener('load', spy);
  }

  // Dibuka langsung dari laptop (file://): arahkan ke nama file
  if (location.protocol === 'file:') {
    document.addEventListener('click', function (e) {
      var a = e.composedPath()[0].closest('a[href^="/"]');
      if (!a) return;
      e.preventDefault();
      var h = a.getAttribute('href'), m = h.match(/^\/artikel\/(.+)/);
      if (m) location.href = 'artikel-detail.html?slug=' + m[1];
      else if (h.indexOf('/artikel') === 0) location.href = 'artikel.html';
      else if (h === '/cara-buat-cv-ats') location.href = 'cara-buat-cv-ats.html';
      else location.href = 'index.html' + (ID[h] ? '#' + ID[h] : '');
    });
    return;
  }

  var home = !!document.getElementById('harga');
  function scroll(path) {
    var el = ID[path] && document.getElementById(ID[path]);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  if (!home) return;
  document.addEventListener('click', function (e) {
    var a = e.composedPath()[0].closest('a[href^="/"]');
    if (!a) return;
    var p = a.getAttribute('href');
    if (!(p in ID)) return;
    e.preventDefault();
    history.pushState(null, '', p);
    scroll(p);
  });
  window.addEventListener('popstate', function () { scroll(location.pathname); });
  window.addEventListener('load', function () { if (ID[location.pathname]) scroll(location.pathname); });
})();
