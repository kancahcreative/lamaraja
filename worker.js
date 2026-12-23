const SECTIONS = ['/', '/beranda', '/tentang-kami', '/cara-kerja', '/layanan', '/detail-paket', '/paket-harga', '/contoh', '/faq', '/kontak'];
const PAGES = { '/artikel': '/artikel.html', '/cara-buat-cv-ats': '/cara-buat-cv-ats.html', '/admin': '/admin.html' };

async function file(env, url, path) {
  let res = await env.ASSETS.fetch(new URL(path, url));
  // Cloudflare Pages mengalihkan .html ke URL tanpa .html
  if (res.status >= 300 && res.status < 400) res = await env.ASSETS.fetch(new URL(res.headers.get('Location'), url));
  return res;
}

export async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/(.)\/$/, '$1');
  if (SECTIONS.includes(path)) return file(env, url, '/index.html');
  if (PAGES[path]) return file(env, url, PAGES[path]);
  if (/^\/artikel\/[^/.]+$/.test(path)) return file(env, url, '/artikel-detail.html');
  // alamat artikel lama: /slug
  if (/^\/[^/.]+$/.test(path)) return Response.redirect(new URL('/artikel' + path, url), 301);
  return env.ASSETS.fetch(request);
}

export default { fetch: route };
