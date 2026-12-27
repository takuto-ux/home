/* ホーム: いつもネットから最新を取りに行く（iPhone の古いキャッシュを避けるため URL に毎回ちがう印を付ける）。
   オフラインのとき・3秒たっても返らないときは保存しておいたファイルを使う。 */
const C = 'home-v174';
const BL = 'bloom-1';
const FILES = ['./', 'index.html', 'app.js', 'aictl.js', 'aictl.css', 'aiwf.js', 'aiwf.css', 'music.js', 'music.css', 'anime.js', 'anime.css', 'bloom.js', 'bloom-meta.js', 'bloom.css', 'appfx.js', 'appfx.css', 'data.js', 'words.js', 'code.js', 'toeic.js', 'kanken.js', 'pref.json', 'icon-180.png', 'icon-512.png', 'manifest.webmanifest', 'img/wx/sun.webp', 'img/wx/partly.webp', 'img/wx/cloud.webp', 'img/wx/rain.webp', 'img/wx/moon.webp'];
const fresh = url => { const u = new URL(url, location.href); u.searchParams.set('_sw', Date.now()); return fetch(u.href, { cache: 'no-store', credentials: 'same-origin' }); };
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => Promise.all(FILES.map(f => fresh(f).then(r => r.ok && c.put(f, r)).catch(() => { })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('home-') && k !== C || k.startsWith('bloom-') && k !== BL).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('version.txt')) return;
  // 動画は通さない（iPhoneは動画を少しずつ〔Range〕読むので、まとめて返すと再生できないことがある）
  if (/\.(mp4|m4v|mov|webm)$/i.test(u.pathname) || e.request.headers.has('range')) return;
  // 光の花の絵は変わらないので、1度読んだら端末に置いて使い回す（通信量のため）。絵を変えたときは BL の数字を上げる
  if (u.pathname.includes('/img/bloom/')) { e.respondWith(caches.open(BL).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()).catch(() => { }); return n; }))).catch(() => fetch(e.request))); return; }   // 端末の保存場所が使えないときは、そのままネットから
  // ネットが3秒たっても返らないときは保存してある分を先に出し、裏で最新を取って保存しなおす（電波が弱いときに真っ白で待たせない）
  const net = fresh(e.request.url).then(r => { if (r.ok) { const cp = r.clone(); return caches.open(C).then(c => c.put(e.request, cp)).then(() => r, () => r); } return r; });
  const old = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
  e.waitUntil(net.catch(() => { }));
  e.respondWith(new Promise(ok => {
    let done = false; const fin = r => { if (!done && r) { done = true; ok(r); } };
    const tm = setTimeout(() => old().then(fin), 3000);
    net.then(r => { clearTimeout(tm); fin(r); }, () => { clearTimeout(tm); old().then(r => { fin(r); if (!done) { done = true; ok(Response.error()); } }); });
  }));
});
