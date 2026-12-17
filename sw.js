/* ホーム: いつもネットから最新を取りに行く（iPhone の古いキャッシュを避けるため URL に毎回ちがう印を付ける）。
   オフラインのときだけ保存しておいたファイルを使う。 */
const C = 'home-v61';
const FILES = ['./', 'index.html', 'app.js', 'data.js', 'words.js', 'code.js', 'toeic.js', 'pref.json', 'icon-180.png', 'icon-512.png', 'manifest.webmanifest'];
const fresh = url => { const u = new URL(url, location.href); u.searchParams.set('_sw', Date.now()); return fetch(u.href, { cache: 'no-store', credentials: 'same-origin' }); };
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => Promise.all(FILES.map(f => fresh(f).then(r => r.ok && c.put(f, r)).catch(() => { })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('home-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('version.txt')) return;
  // 動画は通さない（iPhoneは動画を少しずつ〔Range〕読むので、まとめて返すと再生できないことがある）
  if (/\.(mp4|m4v|mov|webm)$/i.test(u.pathname) || e.request.headers.has('range')) return;
  e.respondWith(fresh(e.request.url).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
