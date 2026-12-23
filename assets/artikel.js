(function () {
  var $ = function (id) { return document.getElementById(id); };
  var state = $('state');
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function date(d) { return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function cover(a) { return esc(a.cover_image_url || 'assets/cv-ats-fresh-graduate.jpg'); }
  function card(a) {
    return '<a class="card post-card" href="/artikel/' + encodeURIComponent(a.slug) + '"><img src="' + cover(a) + '" alt="' + esc(a.title) + '" loading="lazy">' +
      '<div><span class="meta">' + esc(a.category) + ' · ' + date(a.created_at) + '</span><h3>' + esc(a.title) + '</h3><p>' + esc(a.excerpt) + '</p></div></a>';
  }
  var cfg = window.LAMARAJA_SUPABASE;
  var db = window.supabase.createClient(cfg.url, cfg.key);
  function all() { return db.from('articles').select('slug,title,excerpt,cover_image_url,category,created_at').eq('published', true).order('created_at', { ascending: false }); }
  function fail(e) { state.textContent = 'Gagal memuat artikel: ' + e.message; }

  if (document.body.dataset.page === 'list') {
    all().then(function (r) {
      if (r.error) return fail(r.error);
      state.textContent = r.data.length ? '' : 'Belum ada artikel yang dipublikasikan.';
      $('list').innerHTML = r.data.map(card).join('');
    });
    return;
  }

  var slug = new URLSearchParams(location.search).get('slug') || decodeURIComponent(location.pathname.replace(/\/$/, '').split('/').pop());
  db.from('articles').select('*').eq('slug', slug).eq('published', true).maybeSingle().then(function (r) {
    if (r.error) return fail(r.error);
    var a = r.data;
    if (!a) { state.textContent = 'Artikel tidak ditemukan.'; return; }
    var url = 'https://lamaraja.kancah.com/artikel/' + a.slug;
    document.title = (a.meta_title || a.title + ' | Lamaraja');
    document.querySelector('meta[name="description"]').content = a.excerpt || '';
    document.querySelector('link[rel="canonical"]').href = url;
    state.textContent = '';
    var t = encodeURIComponent(a.title), u = encodeURIComponent(url);
    function icon(label, href, path) {
      return '<a aria-label="' + label + '" title="' + label + '" target="_blank" rel="noopener" href="' + href + '"><svg viewBox="0 0 24 24"><path d="' + path + '"/></svg></a>';
    }
    var share = '<div class="share"><span>Bagikan</span>' +
      icon('WhatsApp', 'https://wa.me/?text=' + t + '%20' + u, 'M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3zM8.8 8c.3 3.5 3.700 6.900 7.200 7.200l1-1.600-2.300-1.200-1 1c-1.500-.6-2.500-1.700-3.100-3.100l1-1-1.200-2.300z') +
      icon('Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + u, 'M14 21v-8h3l.5-3.500H14V7.500c0-1 .5-1.700 2-1.700h1.700V2.800L15 2.500c-2.800 0-4.500 1.700-4.500 4.600v2.400h-3V13h3v8z') +
      icon('X', 'https://twitter.com/intent/tweet?text=' + t + '&url=' + u, 'M3 3h5l4.500 6.200L18 3h2.500l-6.800 7.700L21 21h-5l-4.800-6.600L5.500 21H3l7-8z') +
      '<button type="button" class="copy">Salin tautan</button></div>';
    $('post').innerHTML = '<span class="kicker">' + esc(a.category) + '</span><h1>' + esc(a.title) + '</h1><p class="meta">' + esc(a.author) + ' · ' + date(a.created_at) + ' · ' + (a.read_minutes || 4) + ' menit baca</p>' +
      share + '<img class="cover" src="' + cover(a) + '" alt="' + esc(a.title) + '"><div class="body">' + (a.content || '') + '</div>' + share;
    document.querySelectorAll('.copy').forEach(function (btn) {
      btn.onclick = function () { navigator.clipboard.writeText(url).then(function () { btn.textContent = 'Tersalin ✓'; }); };
    });
  });
  all().limit(5).then(function (r) {
    if (!r.data || !r.data.length) return;
    $('list').innerHTML = r.data.map(function (a, i) {
      return '<a class="side" href="/artikel/' + encodeURIComponent(a.slug) + '"><b>#' + (i + 1) + '</b><span>' + esc(a.title) + '</span><img src="' + cover(a) + '" alt="" loading="lazy"></a>';
    }).join('');
    $('more').hidden = false;
  });
})();
